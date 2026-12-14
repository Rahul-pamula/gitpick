# Privacy and GitHub permissions

GitPick is built to keep your shortlist private, avoid silent telemetry, and prevent unreviewed public writes on your GitHub account.

## Sign-in and database access

GitPick authenticates via **GitHub OAuth through Supabase Auth** using PKCE flow so access and provider tokens are never placed in URL fragments.

- **Row Level Security (RLS):** Your profile (`users`), contribution pipeline (`tasks`), and contribution history (`reconciliation_events`, `contribution_milestones`) are strictly isolated by `user_id = auth.uid()`. Other users cannot read or edit your saved issues or notes.
- **Private operational records:** Server-side operational tables (`audit_events`, `sync_health`, `ai_usage`) and the legacy archive schema (`gitpick_archive`) have browser access revoked.

## Why GitPick requests `public_repo`

During sign-in, GitPick requests the `public_repo`, `read:user`, and `user:email` OAuth scopes.

- `read:user` and `user:email` identify your verified GitHub account handle (`@username`) and numeric GitHub user ID.
- `public_repo` enables GitPick to post issue comments you review and submit on public repositories and to verify your contributions accurately with your own rate-limit quota.
- **Read the consent screen carefully:** GitHub's `public_repo` scope permits broader public-repository actions than commenting alone. GitPick uses your token only for searching, verifying issue/PR facts, and posting comments you explicitly submit, and never accesses private repositories (`repo` scope is not requested). Grant access only if you are comfortable with GitHub's `public_repo` scope.

## What stays private vs what posts publicly

| Action                                                         | Visible on GitHub? | What happens                                                                                                                   |
| -------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Scanning **Discovery**                                         | No                 | Searches public issues using your token; caches results locally in browser storage for 15 minutes                              |
| Clicking **Save** or **Add issue**                             | No                 | Saves a private row in your Supabase `tasks` table                                                                             |
| Opening **Claim This Issue** or editing a draft                | No                 | Loads issue details and lets you edit locally without posting                                                                  |
| Clicking **Check GitHub** or **Sync GitHub**                   | No                 | Read-only check of comments, assignees, and linked PRs                                                                         |
| Changing stages, dropping, restoring, or preparing notes       | No                 | Updates only your private `tasks` row                                                                                          |
| Clicking **Post comment on GitHub** (single or **Auto-claim**) | **Yes (Public)**   | Posts a public comment on the GitHub issue under your account, including an invisible request marker for safe timeout recovery |

## Token storage and account safety

- **No shared fallback token:** User-facing GitHub searches, writes, and verification require your own GitHub token. There is no shared operator token fallback.
- **Browser persistence for your GitHub connection:** Your GitHub connection token is stored alongside your Supabase session in browser storage, scoped to your **user ID** and **Supabase project URL**, so refreshing sessions or reopening mobile browser tabs preserves your connection. Signing out clears the active connection; switching GitHub accounts never reuses another account's token.
- **Server-only secrets:** Supabase service-role keys and optional AI provider keys (`GROQ_API_KEY`) stay exclusively on the backend and are never sent to the browser.
- **Revoking access:** You can revoke GitPick's OAuth token anytime from **GitHub Settings → Applications → Authorized OAuth Apps**. Revoking access immediately prevents further GitHub API calls from GitPick, though it does not erase comments you already posted publicly on GitHub or delete your saved records in Supabase.
- **Reporting vulnerabilities:** Never open a public issue with credentials or exploit details. Follow the repository's private security reporting policy.

## Stored data, zero telemetry, and archives

- **Stored data:** GitPick stores your profile (`bio`, `skills`, `experience_level`, optional custom comment draft), contribution records (`tasks`, stage, PR link, HTTP(S) notes link), and duplicate-prevention request evidence (`engagement_log`).
- **No silent maintainer telemetry:** In both the hosted app and self-hosted BYOB deployments, GitPick sends zero hidden telemetry back to the project maintainer about your GitHub username, searches, or repositories.
- **Legacy archive:** Retired `tracked_issues` and legacy workspace records from earlier versions are preserved in `gitpick_archive` (inaccessible to browser roles). A self-service data export and account deletion workflow is tracked on the [Roadmap](../project/roadmap.md).
- **Local MCP companion:** The optional `packages/scout-mcp` companion runs 100% offline on your machine with zero Supabase imports and zero cloud telemetry, storing local execution state in `.scout-tmp/state.json`.

See the [Security model](../reference/security.md) for technical trust boundaries and idempotency guarantees.
