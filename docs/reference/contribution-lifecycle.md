# Contribution lifecycle

GitPick tracks each contribution through a canonical state machine in `public.tasks` while keeping browser Discovery separate from your saved pipeline and keeping the local MCP execution state machine completely independent.

## Hierarchy of truth

1. **GitHub Facts (Ground Truth):** Live issue open/closed state, official assignees, comment threads, and linked PR merge status on GitHub.
2. **Supabase `public.tasks` (Application Canonical State):** Authoritative store for pipeline stage, `comment_status`, `contribution_checklist`, linked PR URL, and `interview_notes_url`.
3. **Optimistic Local React State:** Immediate UI updates guarded by `pendingIssues` locks, rolled back automatically if a backend request fails.

## Browser pipeline stages vs persisted state

```text
  [Discovery] ──(Save / Add issue)──▶ Saved (QUEUED)
                                          │
                 ┌────────────────────────┴────────────────────────┐
                 ▼                                                 ▼
      Claimed (ACTIVE, unassigned)                       Dropped (CANCELLED)
                 │                                                 ▲
                 ▼                                                 │ (Restore)
      Assigned (ACTIVE, maintainer_assigned=true) ─────────────────┤
                 │                                                 │
                 ▼                                                 │
      Review (ACTIVE, maintainer_assigned=true, under_review=true) ┤
                 │                                                 │
                 ▼                                                 │
      Merged (COMPLETED) ──────────────────────────────────────────┘
```

`apps/web/src/utils/pipelineStage.ts` maps every `tasks` row to one visible stage:

| UI Stage     | Persisted `tasks.state` | Checklist / Metadata Condition                              | Meaning                                                                |
| ------------ | ----------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------- |
| **Saved**    | `QUEUED`                | Default shortlist (may have `comment_status = 'uncertain'`) | Saved privately or awaiting comment confirmation                       |
| **Claimed**  | `ACTIVE`                | `maintainer_assigned` false, `under_review` false           | Request comment posted or marked claimed manually                      |
| **Assigned** | `ACTIVE`                | `maintainer_assigned = true`, `under_review = false`        | Assignment confirmed on GitHub or marked by user                       |
| **Review**   | `ACTIVE`                | `maintainer_assigned = true`, `under_review = true`         | Pull request linked/opened and under review                            |
| **Merged**   | `COMPLETED`             | Verified via linked PR or marked completed manually         | Contribution completed and ready for interview notes                   |
| **Dropped**  | `CANCELLED`             | Retained in `tasks`                                         | Set aside; **Restore to saved** returns to `QUEUED` without commenting |

`set_pipeline_state` updates `tasks.state` and `contribution_checklist` atomically under caller ownership rules. Moving back from **Review** to **Assigned** clears `under_review`; restoring a dropped issue sets `state = 'QUEUED'` and clears assignment/review markers.

## Request confirmation (`comment_status`)

`comment_status` tracks the public GitHub comment lifecycle independently of pipeline stage:

- **`saved`:** Shortlisted privately; no GitHub comment attempted.
- **`pending`:** Reservation created (`reserve_engagement`), awaiting GitHub API response.
- **`uncertain`:** Request timed out or failed before confirmation; duplicate submissions remain locked until read-only recovery (`reconcile`) checks up to 500 comments on GitHub.
- **`confirmed`:** GitHub comment ID recorded in `engagement_log` and confirmed via `confirm_engagement` or `reconcile`.

Existing historical tasks preserved during the December 2026 consolidation retain their stages without being falsely marked as GitHub-verified.

## Verified vs manual progress (`state_source`)

- **`github` (GitHub-verified):** Set when `reconcile`, `sync`, or `link_pr` confirms an official GitHub assignee or an authored, merged PR in the same repository.
- **`user` (User-tracked):** Set when you manually advance or revert a stage via `set_pipeline_state`.

GitPick enforces two strict verification rules:

1. **Comments do not imply assignment:** A maintainer replying _"looks good"_ or another commenter replying never marks an issue Assigned automatically unless GitHub records your login as an assignee (or you mark it manually).
2. **Closed issues do not imply merged PRs:** An issue closed on GitHub does not move to **Merged** unless a pull request you authored in that repository is verified as merged (or you mark it Merged manually).

## Database state machine (`validate_state_transition`)

PostgreSQL trigger `validate_state_transition()` permits controlled transitions and reversions across `QUEUED`, `ACTIVE`, `PAUSED`, `CANCEL_REQUESTED`, `STOPPING`, `BLOCKED`, `CANCELLED`, `FAILED`, `COMPLETED`, and `SUBMITTED`, rejecting invalid jumps (such as `QUEUED` directly to `BLOCKED`).

## Independent local MCP execution lifecycle

The optional local companion (`packages/scout-mcp`) tracks coding worktrees locally in `.scout-tmp/state.json`—completely separate from Supabase `tasks`:

- **`ACTIVE`:** Worktree session (`scout/session-<id>`) is running and receiving heartbeats.
- **`BLOCKED`:** Agent paused and recorded missing instructions or credentials (`mark_blocked`).
- **`STALE`:** No heartbeat received within the inactivity window (default 30 minutes); uncommitted `git diff HEAD` can be returned for crash recovery.
- **`SUBMITTED`:** Validation ran and work is ready for human review.
- **`CANCELLED`:** Session terminated and changes rolled back.
