# Database reference

GitPick uses Supabase PostgreSQL as the canonical store for profiles, contribution records, and server-owned request reservations. The December 2026 workspace consolidation unified the browser pipeline into `public.tasks`, remapped history foreign keys, and moved legacy tables into a private archive schema (`gitpick_archive`).

> **Forward-only migrations:** Schema changes live in timestamped files under `supabase/migrations/`. Never edit already-applied migrations or alter shared tables directly in the Supabase Dashboard.

## Active relations

| Relation                                           | Owner / Access                         | Purpose                                                                                                                                           |
| -------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public.users`                                     | Authenticated owner (RLS)              | Developer profile (`bio`, `skills`, `experience_level`, `github_handle`), custom draft settings, daily counters                                   |
| `public.tasks`                                     | Authenticated owner (RLS)              | Canonical contribution pipeline record (`state`, `comment_status`, `match_score`, `claimed_via`, `contribution_checklist`, `interview_notes_url`) |
| `public.engagement_log`                            | Service-owned writes; owner read       | Atomic comment reservations, SHA-256 `idempotency_key`, `github_comment_id`, and anti-spam rate-limit checks                                      |
| `public.reconciliation_events`                     | Scoped through owning `tasks.id` (RLS) | Audit trail of GitHub sync and reconciliation checks                                                                                              |
| `public.contribution_milestones`                   | Scoped through owning `tasks.id` (RLS) | Recorded lifecycle milestones for a contribution                                                                                                  |
| `public.autonomy_policy`, `public.execution_locks` | Service / compatibility                | Distributed lock keys (`lock_key`, `expires_at`) and worker autonomy configuration                                                                |
| `public.audit_events`, `public.sync_health`        | Backend-only (browser access revoked)  | Private operational telemetry and sync diagnostics                                                                                                |
| `public.ai_usage`                                  | Server-owned (browser writes blocked)  | Rolling per-user AI quota accounting (24h and 1-minute windows)                                                                                   |

`public.tracked_issues` is a `security_invoker = true` compatibility view over `public.tasks` (read-only `SELECT` granted to `authenticated`), keeping already-open browser tabs functional during rolling deployments. All current application writes target `public.tasks` directly.

## Key table contracts

### `public.users`

- `id` (`uuid`, PK): Matches `auth.users.id`.
- `github_handle` (`text`), `bio` (`text`), `skills` (`text[]`), `experience_level` (`text` constrained to `'Beginner' | 'Intermediate' | 'Senior'`).
- `custom_comment_enabled` (`boolean`), `custom_comment_text` (`text`).
- `automation_count_today` (`int`), `last_automation_date` (`date`).

### `public.tasks`

- `id` (`uuid`, PK), `user_id` (`uuid`, FK → `users.id`).
- `platform` (`text`), `external_id` (`text`), `external_url` (`text`, normalized lowercase for GitHub).
- **Unique index:** `(user_id, platform, external_url)` (`tasks_user_platform_url`). Issue numbers alone are not unique across repositories.
- `title` (`text`), `repo_name` (`text`), `match_score` (`int`), `claimed_via` (`text`).
- `state` (`public.execution_state`), `comment_status` (`'saved' | 'pending' | 'uncertain' | 'confirmed'`).
- `contribution_checklist` (`jsonb`): Stores `{ maintainer_assigned, under_review, state_source, pr_url, pr_state, ... }`.
- `interview_notes_url` (`text`), `needs_attention` (`boolean`), `created_at`, `updated_at` (`timestamptz`).

### `public.engagement_log`

- Stores `user_id`, `repo_name` (lowercase `owner/repo`), `issue_number`, `intent`, `idempotency_key` (64-char SHA-256 hex), `github_comment_id`, and `created_at`.
- Used by `reserve_engagement` to enforce duplicate locks and per-user/per-repo cooldowns.

## Row Level Security & transactional RPCs

Every user-facing table enforces strict RLS (`user_id = (SELECT auth.uid())`, or `EXISTS` join against `public.tasks` for child history tables). Edge Functions use the service role only for system-enforced invariants:

- **`public.set_pipeline_state(p_id uuid, p_state text)`** (`SECURITY INVOKER`): Validates caller ownership, translates UI/pipeline states (`DISCOVERED`..`COMPLETED`/`REJECTED`) into `execution_state`, sets `state_source = 'user'`, and updates `maintainer_assigned` and `under_review` flags in `contribution_checklist` atomically.
- **`public.reserve_engagement(...)`** (`SECURITY DEFINER`, `pg_advisory_xact_lock`): Checks for existing `idempotency_key` or active/unresolved reservation on the same `(user_id, repo_name, issue_number)` and enforces daily/cooldown limits before inserting the reservation row.
- **`public.confirm_engagement(p_user uuid, p_task uuid, p_key text, p_comment text)`** (`SECURITY DEFINER`, `service_role` only): Records `github_comment_id`, sets `comment_status = 'confirmed'`, and activates `QUEUED` tasks to `ACTIVE` in one transaction.
- **`validate_state_transition()`** trigger: Enforces allowed transitions on `public.tasks.state`.

## Archived relations (`gitpick_archive`)

During consolidation, legacy `tracked_issues`, `workspaces`, `workspace_links`, `workspace_credentials`, and `task_sessions` were moved out of `public` into `gitpick_archive` (`REVOKE ALL` from `PUBLIC`, `anon`, and `authenticated`). Empty retired tables (`workspace_credentials`, cloud `task_sessions`, `integrations`) are only dropped after a migration explicitly verifies each is empty (never using `CASCADE`).

Do not purge `gitpick_archive` before establishing a formal retention policy and user export path. Never delete `engagement_log` rows indiscriminately—doing so removes duplicate-comment protection.

## Verification

Database regression suites in `supabase/tests/database/*.sql` run inside transactions and roll back all test fixtures, verifying:

- Owner reads and cross-user RLS denial.
- Service-only permissions on `confirm_engagement` and private tables.
- Duplicate reservation rejection and identical issue numbers across different repositories.
- Atomic state and checklist transitions via `set_pipeline_state`.

Always rehearse a candidate migration inside a rollback transaction and verify the linked project ref before running `supabase db push`.

## Capacity planning

On Supabase's free tier, a **500 MB** database limit covers PostgreSQL system catalogs, Auth users, table rows, B-tree/GIN indexes, retained history, and dead tuples (egress and function invocations have separate quotas):

- **Illustrative estimate:** 500 users × 100 saved contributions = 50,000 rows in `tasks`. At ~2–4 KB per row including indexes and child events, that is roughly 100–200 MB before `users`, `auth`, and `engagement_log` overhead.
- **Design mitigations:** Discovery search results stay in browser `sessionStorage` rather than writing every scanned issue to PostgreSQL; interview notes store lightweight external HTTP(S) URLs instead of full document blobs.
- **Monitoring:** Periodically inspect `pg_database_size(current_database())` and `pg_total_relation_size('public.tasks')`, and set storage alerts well below the plan ceiling.
