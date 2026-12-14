# Troubleshooting

Common issues and step-by-step recovery procedures for the hosted GitPick app, Bring Your Own Backend (BYOB), and the optional local MCP companion.

## Sign-in returns to the wrong page or environment

- **Check the environment URL:** Production runs at `https://rahul-pamula.github.io/gitpick/` and Development runs at `https://rahul-pamula.github.io/gitpick/dev/`. Each environment points to its own Supabase project and has its own allowed OAuth redirect list. Start sign-in from the exact URL you intend to use.
- **Cancelled GitHub consent:** If you cancelled on GitHub's authorization screen, click **Back to sign in** and start again.
- **Profile fetch failure after sign-in:** If a transient network error interrupts profile loading, click **Try again**. Never clear storage or repeat onboarding to work around a temporary fetch error.
- **Unexpected onboarding screen:** Initial setup (`/signin/onboard`) appears **only** when your account has no saved row in `public.users`. Clearing your bio in **Profile & Settings** does not restart onboarding. If you already saved a profile and still see onboarding, confirm you signed into the same GitHub account and the same environment (Prod vs Dev vs BYOB), then reload the page.
- **Settings won't save ("at least one skill"):** **Profile & Settings** requires at least one skill (preset or custom) before saving. Removing every skill displays an inline validation error and keeps your existing saved profile unchanged.

## GitHub asks me to reconnect

Your Supabase login session and your GitHub OAuth `provider_token` have independent lifetimes.

- GitPick persists the GitHub connection alongside your session (scoped to your user ID and Supabase project) so normal session refreshes and reopening mobile browser tabs do not drop your connection.
- If the GitHub token is missing, expired, or revoked in GitHub Settings, click **Reconnect GitHub** in Discovery using the **same** GitHub account. Your saved profile, pipeline rows, and notes remain intact.
- Using private/incognito browsing or clearing browser site data clears the local token and requires reconnecting.
- If you see an identity mismatch error, confirm you re-authorized with the same GitHub account tied to your Supabase user.

## A comment request failed or timed out

If a comment submission in **Claim This Issue** or **Auto-claim** times out or loses network connectivity:

1. **Do not resubmit the comment.** The comment may already have been posted to GitHub even if your browser never received the confirmation response.
2. Open **Saved** (`/app/saved`), expand the issue, and click **Check GitHub**.
3. GitPick performs a read-only check of up to 500 comments on the issue to match your GitHub account and request marker, updating tracking if found.
4. While a reservation is `uncertain`, the server blocks duplicate submissions for that issue—even if you edit the draft text. If automated recovery cannot confirm it (for example, on threads with >500 comments), inspect the GitHub issue directly.

## Discovery is slow or returns no issues

- **Wait for the active request:** GitPick prevents overlapping scans and caches discovery results per account/environment for 15 minutes. Let an in-flight scan finish before retrying.
- **Cold starts & GitHub rate limits:** The first Edge Function invocation after an idle period can take a few extra seconds. If GitHub returns a secondary rate limit or auth error, wait briefly or reconnect GitHub.
- **Zero matches:** Check [Set up your profile](../getting-started/profile.md), lower your minimum star threshold, switch to **Broad Fresh Search**, or add a broader primary language. Empty results never erase your saved profile or pipeline.

## My issue does not move to Merged

- Closing an issue on GitHub does **not** prove your pull request was merged.
- Open the issue in **Assigned** or **Review**, paste the full URL of the PR you authored in that repository, and click **Check GitHub**.
- If a maintainer merged your work via cherry-pick or another branch and GitHub does not reflect your PR, you can mark the stage manually; GitPick labels it as user-tracked progress.

## Bring Your Own Backend (BYOB) & CLI setup errors

### `npx open-source-scout setup` times out on Postgres (port 5432)

If a corporate firewall or VPN blocks outbound Postgres connections on port `5432`, `supabase db push` can time out. Switch to an unrestricted network, use the manual Supabase CLI flow in [Connect your own backend](../advanced/own-backend.md), or apply migrations in timestamp order via the Supabase Dashboard SQL Editor.

### Partial migration / `42710` (`already exists`) error

If a prior setup attempt stopped midway, your database may already contain some schema objects. Do not run migrations out of order or edit already-applied migration files. On a fresh personal BYOB project with no data to keep, reset the database from **Supabase Dashboard → Project Settings → Database** and re-run `supabase db push --linked`.

### OAuth redirects back to localhost or 404s on GitHub Pages

GitHub Pages does not natively serve client-side SPA callback routes. Make sure your Supabase Auth **Site URL** is set to your frontend's directory URL (e.g., `https://rahul-pamula.github.io/gitpick/`) and your **Redirect URLs** include both that URL and `?auth_callback=1`. Your GitHub OAuth App callback must point to `https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback`.

## Local MCP companion troubleshooting

- **`git worktree` failed on shallow clone:** Check `git rev-parse --is-shallow-repository`. If `true`, run `git fetch --unshallow` and verify `git --version` is `2.20.0` or newer.
- **Exit code 127 / `npx` or `node` not found in Claude Desktop (macOS):** GUI apps on macOS inherit a minimal `PATH`. Use the full path to your Node binary (such as `/opt/homebrew/bin/node` or `/usr/local/bin/node`) or run the local build directly as shown in [Optional local MCP companion](../advanced/local-mcp.md).
- **`Author identity unknown` in CI tests:** CI runners lack global git identity settings. Configure `git config user.name` and `git config user.email` in the job setup step before running MCP tests.
- **Does the local MCP send code to the cloud?** No. `packages/scout-mcp` is 100% offline with zero Supabase imports and zero telemetry; session state lives locally in `.scout-tmp/state.json`.
- **Verify environment:** Run `npx open-source-scout-mcp doctor` to diagnose Node, Git, and worktree readiness.

## Documentation looks out of date

- The canonical production documentation URL is `https://rahul-pamula.github.io/gitpick/docs`. Legacy `Open_Source_Scout` URLs are deprecated. Development docs live at `https://rahul-pamula.github.io/gitpick/dev/docs`.
- Already-open browser tabs continue running previously loaded JavaScript until reloaded. Refresh the tab—or compare in a fresh private window—before reporting stale content. Note that a release tag workflow finishes slightly before the separate GitHub Pages publication job completes.

## Reporting a bug

When opening an issue on [GitHub](https://github.com/Rahul-pamula/gitpick/issues/new/choose), include:

1. Environment (Production, Dev, Local, or BYOB) and exact URL.
2. Page/stage and step-by-step reproduction steps.
3. Expected vs actual behavior and exact error messages.

Before posting, scrub email addresses, tokens, `Authorization` / `x-github-token` headers, Supabase service keys, and private repository names from logs and screenshots.
