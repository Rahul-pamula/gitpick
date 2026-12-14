# Security model

GitPick is architected so the browser never handles third-party server secrets and never performs unguarded duplicate external writes.

## Trust boundary & credential isolation

```text
+--------------------+   HTTPS (Supabase JWT + x-github-token)   +---------------------------+
| Browser (React)    | ----------------------------------------▶ | Supabase Edge Functions   |
| - Public anon key  |                                           | - Auth JWT verification   |
| - User OAuth token |                                           | - GitHub identity match   |
+--------------------+                                           | - Input & URL validation  |
                                                                 +-------------+-------------+
                                                                               |
                                                    +--------------------------+--------------------------+
                                                    ▼                                                     ▼
                                     +------------------------------+                      +------------------------------+
                                     | PostgreSQL (RLS + Advisory)  |                      | Server Secrets (Deno Env)    |
                                     | - users, tasks, ai_usage     |                      | - Service Role Key           |
                                     | - engagement_log             |                      | - GROQ_API_KEY (optional)    |
                                     +------------------------------+                      +------------------------------+
```

- **Authentication & RLS:** Every user-facing Edge Function validates the caller's Supabase JWT via `requireAuth(req)`. PostgreSQL Row Level Security restricts `users`, `tasks`, `reconciliation_events`, and `contribution_milestones` to `auth.uid()`. Browser roles have zero read/write access to `audit_events`, `sync_health`, `gitpick_archive`, or `confirm_engagement`.
- **Per-user GitHub token enforcement:** Searches, comment posts, `reconcile`, `sync`, and `link_pr` require the caller's own `x-github-token`. There is **no shared operator GitHub token fallback**. For writes and verification, `verifyGitHubIdentity` confirms the token's GitHub user ID/login matches the authenticated Supabase identity.
- **No build-time secret embedding:** `scripts/security-audit.js` scans the repository and `.gitignore` to ensure service-role keys, GitHub PATs, and AI provider keys never appear in tracked files or `VITE_*` browser variables. Public anon keys identify the project and cannot bypass RLS.

## External-write safety & idempotency

Because GitHub and PostgreSQL cannot participate in a single distributed transaction, `engage` enforces an atomic reservation gate before any public GitHub `POST`:

1. **Pre-flight checks:** Validates `owner`, `repo`, `number`, draft length (1–10,000 chars), live issue open/unassigned state, and optional uncontested status.
2. **SHA-256 reservation (`reserve_engagement`):** Acquires a PostgreSQL transaction advisory lock (`pg_advisory_xact_lock`) and checks a deterministic SHA-256 `idempotency_key` plus active/unresolved reservations on `(user_id, repo_name, issue_number)`. Changing the comment draft text does **not** bypass an unresolved lock for the same issue.
3. **Single write, no blind retry:** GitPick posts the comment once with an embedded invisible request marker, then calls `confirm_engagement`. If the HTTP response times out or `trackingPending` is returned, GitPick **never** retries the `POST` automatically—instead, read-only `tracking` (`reconcile`) inspects up to 500 comments to confirm or leave the reservation locked.

## Input validation, sanitization, and AI bounds

- **Target & URL validation:** `parseGitHubTarget` and `parseIssueUrl` validate GitHub owner/repository/number components before building API URLs. Notes URLs restrict to `http:` / `https:` schemes.
- **Markdown sanitization:** Rendered documentation and issue markdown pass through `react-markdown` with `skipHtml` enabled so raw HTML tags cannot execute in the browser.
- **AI quotas:** `evaluate` and `dossier` (`generate_draft`) enforce payload size limits, timeouts, and atomic rolling quotas in `public.ai_usage` (30 units / 24h and 5 / min per user by default).

## GitHub quotas & anti-spam controls

- **Per-user quota isolation:** Using each user's OAuth token isolates primary GitHub API rate limits per account (though GitHub secondary limits can still apply to shared egress). Discovery caches results for 15 minutes per user/environment, prevents overlapping scans, prefers GraphQL search, and stops immediately on rate-limit or auth responses instead of bursting REST fallbacks.
- **Anti-spam limits:** Manual comment requests enforce **5 requests per user per 24 hours**, **2 per repository per 24 hours**, a **30-minute repository cooldown**, and a default **50 system-wide** cap (`GITPICK_MANUAL_SYSTEM_DAILY_LIMIT` if explicitly configured by operators). Manual requests do not share the legacy worker automation budget.

## Operational boundaries & local MCP

- **Environment separation:** Dev (`mckgfmdikscqzylqgxwv`) and Production (`sskncjaaiuexwsdkmjpf`) maintain separate Supabase projects, GitHub OAuth apps, and encrypted CI secrets.
- **Archive & history hygiene:** `gitpick_archive` is unreachable by browser roles. Note that removing a credential from `HEAD` does not rotate an exposed key—credential rotation must be performed directly with the provider.
- **Local MCP execution boundaries:** `packages/scout-mcp` isolates sessions in `.scout-tmp/worktrees/session-<id>`, resolves all file paths inside the worktree root (`toWorkspacePath`), blocks path-escape shell patterns via `CommandBoundaryGuard`, redacts sensitive env patterns from `evidence.json`, and terminates runaway process trees with `tree-kill`. **Worktree isolation is not a full OS sandbox:** untrusted repository tests can still execute code as your OS user, so run untrusted repositories inside a container or disposable VM.

Report security issues privately via the repository's security reporting policy rather than a public GitHub issue.
