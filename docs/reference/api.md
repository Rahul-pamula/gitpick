# API reference

Base URL: `https://<PROJECT_REF>.supabase.co/functions/v1`. All browser requests call Supabase Edge Functions with JSON payloads, a valid Supabase Auth session, and the public anon key. Endpoints that search, post, or verify GitHub state also require the caller's GitHub OAuth token in `x-github-token`. Never send a service-role key from the browser.

## Authentication

Every request uses `POST` with `Content-Type: application/json` and these headers:

```http
Content-Type: application/json
apikey: <public-anon-key>
Authorization: Bearer <supabase-access-token>
x-github-token: <github-provider-token>
```

Keep `Authorization` and `x-github-token` headers out of logs, bug reports, and screenshots. The browser service modules (`apps/web/src/services/`) are the canonical client implementation.

## Tracking (`tracking`)

`POST /functions/v1/tracking` dispatches on `action`:

| Action             | Required / Optional Fields                                                   | Behavior & Result                                                                                                 |
| ------------------ | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `list`             | Optional `state`, `limit` (1–1000, default 1000)                             | Returns `{ data: Task[] }` ordered newest first                                                                   |
| `save`             | `issueData` (`external_url`, `title`, optional `match_score`, `claimed_via`) | Saves a private shortlist record in `Saved` without posting to GitHub                                             |
| `fetch_and_save`   | `github_url` (GitHub issue URL; PR URLs rejected with `400`)                 | Fetches live issue metadata and saves privately to `Saved`                                                        |
| `update_state`     | `id`, `state`                                                                | Atomically updates stage and assignment/review markers via `set_pipeline_state`                                   |
| `update_notes_url` | `id`, `notes_url`                                                            | Validates and stores an HTTP(S) notes URL (`""` clears it)                                                        |
| `update_checklist` | `id`, `checklist`                                                            | Updates supported checklist progress fields                                                                       |
| `reconcile`        | `id`                                                                         | Read-only GitHub check of comments/assignees/linked PR; never posts a comment                                     |
| `link_pr`          | `id`, `pr_url`                                                               | Verifies PR author matches caller's GitHub login and repository matches task, then stores PR link and merge state |

Supported `state` values for `update_state`: `DISCOVERED`, `EVALUATED`, `DRAFTED`, `ENGAGED`, `ASSIGNED`, `REVIEW`, `COMPLETED`, `REJECTED`.

### Save, transition, and PR-link examples

```json
{
  "action": "save",
  "issueData": {
    "external_url": "https://github.com/owner/repository/issues/123",
    "title": "Explain the expected behavior"
  }
}
```

Use the returned task UUID in subsequent updates:

```json
{
  "action": "update_state",
  "id": "<task-uuid>",
  "state": "REVIEW"
}
```

Verify and attach a pull request you authored in the same repository:

```json
{
  "action": "link_pr",
  "id": "<task-uuid>",
  "pr_url": "https://github.com/owner/repository/pull/456"
}
```

See [Contribution lifecycle](contribution-lifecycle.md) for how pipeline stages map to database states.

## Comment submission (`engage`)

`POST /functions/v1/engage` submits a reviewed comment to a GitHub issue:

```json
{
  "owner": "owner",
  "repo": "repository",
  "number": 123,
  "draft": "Hi, I reproduced this in local tests and would like to submit a fix.",
  "intent": "REQUEST_ASSIGNMENT",
  "require_uncontested": true
}
```

- **Validation:** `draft` must be 1–10,000 characters. `intent` must be one of `REQUEST_ASSIGNMENT`, `PROPOSE_SOLUTION`, `ASK_CLARIFICATION`, or `EXPRESS_INTEREST`.
- **Execution order:** Verifies caller GitHub identity → checks live issue state (and uncontested check if requested) → saves task → calls `reserve_engagement` → posts comment on GitHub with request marker → calls `confirm_engagement`.
- **Response:** `{ data: { commentId, url, trackingPending } }`. If `trackingPending` is `true`, the GitHub comment succeeded while the final DB confirmation failed—**do not retry the POST**; call `tracking` with `action: "reconcile"`.
- **Anti-spam & idempotency limits:** Duplicate or unresolved requests return `409`. Atomic limits default to **5 requests per user per 24h**, **2 per repository per 24h**, a **30-minute repository cooldown**, and **50 system-wide** (configurable by operators). Unresolved reservations count against quotas to prevent burst retries.

## Search

`POST /functions/v1/search` runs profile-calibrated GitHub discovery using the caller's `x-github-token`. Accepts `repoQuery`, optional `fallbackRepoQuery`, direct issue `query`, `issueFilters`, `minStars`, and `limit` (default 10). At least `repoQuery` or `query` is required.

```json
{
  "repoQuery": "language:TypeScript stars:>=100 archived:false",
  "query": "is:issue is:open language:TypeScript no:assignee",
  "issueFilters": "is:open is:issue no:assignee comments:0",
  "minStars": 100,
  "limit": 10
}
```

Returns `{ data: NormalizedIssue[], meta: { total_fetched, total_eligible, filtered_out, stage } }`. Eligible results are capped at **2 issues per repository**. The authenticated path prefers GitHub GraphQL search and halts cleanly on auth, permission, or rate-limit errors instead of bursting REST fallbacks.

## Issue details and AI (`dossier` & `evaluate`)

`POST /functions/v1/dossier` handles issue inspection and optional draft generation via `action`:

| Action           | Payload Fields                             | Purpose                                                     |
| ---------------- | ------------------------------------------ | ----------------------------------------------------------- |
| `get_issue`      | `owner`, `repo`, `number`                  | Fetches normalized issue details and live status            |
| `get_comments`   | `owner`, `repo`, `number`, optional `page` | Fetches paginated GitHub comments                           |
| `generate_draft` | `issue`, `comments`, `profile`, `intent`   | Optional AI-assisted draft generation (subject to AI quota) |
| `claim_status`   | `issue`, `comments`                        | Assesses whether an issue is already claimed or contested   |

`POST /functions/v1/evaluate` accepts a single `issue` or an `issues` array (1–5 items) plus `profile` (and optional `relevanceBreakdown`). Batch responses return per-item success or error entries—always inspect each entry even on HTTP `200`.

AI endpoints enforce rolling per-user quotas in `public.ai_usage`: **30 units per 24 hours** and **5 per minute** by default (configurable via `GITPICK_AI_DAILY_LIMIT` and `GITPICK_AI_MINUTE_LIMIT`), consuming 1 unit per issue. Quota exhaustion never blocks normal issue browsing or manual commenting.

## Other endpoints

- **`sync`:** `POST /functions/v1/sync` verifies up to **5** saved/active issues per batch using the caller's GitHub token, returning checked counts and per-issue errors.
- **`worker`:** Compatibility endpoint for explicitly configured autonomy policies (`autonomy_policy`); not exposed as bulk posting in the browser UI.
- **`global-sync`:** Retired; authenticated service callers receive `410 Gone`.

## Errors and recovery

Error responses follow `{ "error": "<message>" }`:

| Status | Meaning                                              | Recommended Client Action                                       |
| ------ | ---------------------------------------------------- | --------------------------------------------------------------- |
| `400`  | Invalid URL, payload, or state                       | Fix input before retrying                                       |
| `401`  | Expired Supabase session or GitHub identity mismatch | Refresh session or reconnect the matching GitHub account        |
| `409`  | Duplicate or unresolved request reservation          | Run `tracking` (`reconcile`) or inspect GitHub; do not repost   |
| `410`  | Retired endpoint (`global-sync`)                     | Use user-scoped `sync` instead                                  |
| `429`  | Rate limit or AI quota reached                       | Wait for cooldown/window reset; normal browsing stays available |

Read-only recovery (`tracking` `reconcile`) inspects up to **500 comments** matching the authenticated GitHub user and either the recorded `github_comment_id` or GitPick's invisible request marker. If no matching evidence is found, the reservation remains unresolved (`uncertain`) to prevent duplicate comments.
