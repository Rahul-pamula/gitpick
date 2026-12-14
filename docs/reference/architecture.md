# GitPick architecture

GitPick combines a static React web application hosted on GitHub Pages with a Supabase backend (Auth, PostgreSQL, and Deno Edge Functions), plus an optional 100% offline local MCP companion for IDE coding agents.

## System overview

```text
+-----------------------------------------------------------------------------+
|  Browser: GitPick Web App (React + TypeScript + Vite on GitHub Pages)       |
|  - Dynamic GitHub Query Builder & 100-pt Relevance Scorer                   |
|  - Optimistic UI + Account-Scoped Discovery Cache + PKCE Auth Session       |
+--------------------------------------+--------------------------------------+
                                       | HTTPS (Supabase JWT + x-github-token)
                                       v
+-----------------------------------------------------------------------------+
|  Supabase Backend (Hosted GitPick or User's BYOB Supabase Project)          |
|  +------------------------+   +------------------------------------------+  |
|  | Supabase Auth          |   | Deno Edge Functions (Security Boundary)  |  |
|  | - GitHub OAuth (PKCE)  |   | - search, dossier, engage, tracking,     |  |
|  +------------------------+   |   sync, evaluate, worker                 |  |
|                               +----+--------------------+----------------+  |
|                                    |                    |                   |
|                                    v                    v                   |
|                       +-------------------+   +--------------------------+  |
|                       | PostgreSQL + RLS  |   | External APIs            |  |
|                       | - users, tasks,   |   | - GitHub GraphQL & REST  |  |
|                       |   engagement_log  |   | - Groq LLM (optional)    |  |
|                       +-------------------+   +--------------------------+  |
+-----------------------------------------------------------------------------+

+-----------------------------------------------------------------------------+
|  Optional Local Companion: packages/scout-mcp (100% Offline, stdio MCP)     |
|  - Isolated Git worktrees (.scout-tmp/worktrees/session-<id>)               |
|  - CommandBoundaryGuard, tree-kill timeouts, local .scout-tmp/state.json    |
+-----------------------------------------------------------------------------+
```

| Layer                                          | Owns                                                                                                     | Calls                                              |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| **React application (`apps/web`)**             | Navigation, profile preferences, query synthesis, 100-pt relevance scoring, contribution UI              | Supabase Auth and authenticated Edge Functions     |
| **Supabase Auth**                              | Sessions, PKCE OAuth exchange, and verified GitHub identity metadata                                     | GitHub OAuth (`/auth/v1/callback`)                 |
| **Edge Functions (`supabase/functions`)**      | Input validation, GitHub identity checks, rate-limited external writes, recovery                         | PostgreSQL, GitHub GraphQL/REST, optional Groq LLM |
| **PostgreSQL (`supabase/migrations`)**         | Owned records (`tasks`, `users`), atomic reservations (`engagement_log`), state machine triggers, quotas | Never stores browser-exposed service secrets       |
| **Local MCP companion (`packages/scout-mcp`)** | Isolated Git worktree sessions, guarded command execution, repository validation                         | Local filesystem/Git and MCP IDE clients           |

## Frontend (`apps/web`)

`apps/web` is built with React 19, TypeScript, Vite, and Tailwind CSS:

- **Code splitting & routing:** Pages (`MissionControl`, `DiscoveryPage`, `SavedPage`, `AutomationPage`, `AssignedPage`, `ReviewPage`, `MergedPage`, `DroppedPage`, `Identity`, `Onboarding`, `Docs`, `McpSetup`) are lazy-loaded. `pipelineStage.ts` supplies a single canonical stage classifier shared across counts, tabs, and rows.
- **Auth & profile state synchronization:**
  - `supabase.ts` initializes a singleton PKCE client (`flowType: 'pkce'`, `detectSessionInUrl: true`, `persistSession: true`).
  - `AuthContext.tsx` subscribes synchronously via `onAuthStateChange` (without awaiting DB calls inside the callback), fetches `public.users` separately with request deduplication, stale-response version guards, and a retry state (`profileError`) so transient network failures never reset onboarding.
  - OAuth redirects to `${origin}${BASE_URL}?auth_callback=1` (the real Pages directory entry), avoiding static callback 404s. `404.html` restores direct `/app` and `/docs` routes on GitHub Pages.
- **Query synthesis & client-side scoring:**
  - `linguistLanguages.ts`, `skillClassifier.ts`, `topicSynonyms.ts`, and `queryBuilder.ts` transform profile skills and experience tiers into validated GitHub queries within GitHub's 256-character and 5-qualifier limits, with automated fallback relaxation (`buildRelaxedGitHubSearchQuery`).
  - `relevanceScorer.ts` executes the 100-point scoring formula in O(N × M) time (< 1.5 ms for 100 candidates against a multi-skill profile).
- **Optimistic UI & caching:**
  - Discovery results are cached per `${supabaseUrl}:${userId}` scope for 15 minutes with expiry and corrupt-storage handling.
  - Pipeline updates apply optimistically with `pendingIssues` locks and roll back on backend errors so stale background fetches cannot overwrite user actions.

## Backend (`supabase/functions` & PostgreSQL)

Every user-facing Edge Function verifies the caller's Supabase JWT via `requireAuth(req)`. Functions that post comments or verify GitHub state (`engage`, `tracking` reconcile/link_pr, `sync`) also require `x-github-token` and verify via `verifyGitHubIdentity` that the token's GitHub user matches the authenticated Supabase account.

- **`search`:** Queries GitHub (preferring GraphQL with REST fallback where appropriate), filters results, and caps eligible issues at 2 per repository.
- **`engage`:** Saves the task in `public.tasks`, acquires an atomic PostgreSQL advisory-locked reservation in `public.engagement_log` via `reserve_engagement`, posts the comment to GitHub with an embedded request marker, and confirms both the comment ID and `ACTIVE` task state atomically via `confirm_engagement`.
- **`tracking`:** Owns canonical `tasks` reads, private saves (`save`, `fetch_and_save`), stage transitions (`set_pipeline_state`), notes URL updates, PR verification (`link_pr`), and read-only uncertain-write recovery (`reconcile`).
- **`sync`:** Performs bounded batch checks (up to 5 active/saved issues per call) using the caller's GitHub token. Never infers assignment from arbitrary commenter replies or treats a closed issue as proof of a merged PR.
- **`dossier` & `evaluate`:** Fetch live issue facts/comments and optionally invoke Groq LLM with strict input bounds and per-user rolling quotas (`ai_usage`).
- **`global-sync`:** Retired; returns `410 Gone` so no background worker scans user issues with a shared operator token.

## Deployment & environments

| Environment    | Frontend URL                                  | Supabase Project Ref   | Release Tags               |
| -------------- | --------------------------------------------- | ---------------------- | -------------------------- |
| **Dev**        | `https://rahul-pamula.github.io/gitpick/dev/` | `mckgfmdikscqzylqgxwv` | `dev-fe-v*`, `dev-be-v*`   |
| **Production** | `https://rahul-pamula.github.io/gitpick/`     | `sskncjaaiuexwsdkmjpf` | `prod-fe-v*`, `prod-be-v*` |

Frontend and backend releases use separate Git tags (`release-tags.yml`). Changes are verified on Dev via PR before merging to `main`, and Production tags must originate from `main`.

## Failure boundaries

1. **Session vs GitHub token lifetime:** A Supabase session can outlive the GitHub OAuth `provider_token`. Reconnecting GitHub refreshes `x-github-token` without losing saved profile or pipeline data.
2. **Distributed GitHub + PostgreSQL writes:** GitHub and PostgreSQL cannot share an ACID transaction. GitPick bridges that boundary with `reserve_engagement` before the GitHub `POST` and read-only `reconcile` recovery afterward—never automatic blind retries.
3. **Rolling frontend deployments:** GitHub Pages replaces `index.html` and serves content-hashed JS bundles; already-open browser tabs keep running previously loaded assets until reloaded.

See [API reference](api.md), [Database reference](database.md), and [Contribution lifecycle](contribution-lifecycle.md) for the exact contracts.
