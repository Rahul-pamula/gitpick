# Start contributing with GitPick

Find an issue that fits your skills, send a considered request, and follow your work through to a merged pull request. GitPick runs in your browser on GitHub Pages—no installation or personal backend is required.

## How GitPick fits together

GitPick separates **finding and tracking contributions** (in the browser) from **optional local AI coding execution** (on your machine):

```text
You ──▶ GitPick Web App (https://rahul-pamula.github.io/gitpick/)
          ├─ Hosted Supabase (default) or your own Supabase backend (BYOB)
          └─ GitHub Search, Issue Dossier, Contribution Pipeline, PR Verification

You ──▶ Optional Local MCP Companion (packages/scout-mcp, 100% offline)
          └─ Isolated Git worktrees + guarded test execution for IDE assistants
```

- **Browser workspace (standard path):** Sign in with GitHub, scan for issues scored against your skills, save a private shortlist, review and post a request comment, and track assignments and merged PRs.
- **Bring Your Own Backend (optional):** Point the static frontend at your own Supabase project if you want full infrastructure control. See [Connect your own backend](../advanced/own-backend.md).
- **Local MCP companion (optional):** Connect an IDE assistant such as Cursor, Claude Desktop, Cline, or Windsurf to work in isolated local Git worktrees. See [Optional local MCP companion](../advanced/local-mcp.md).

## 1. Sign in and complete onboarding

1. Open [GitPick](https://rahul-pamula.github.io/gitpick/) and choose **Sign in with GitHub** (or visit `/signin`).
2. Review the **Privacy & GitHub Permissions** notice. GitPick requests `public_repo`, `read:user`, and `user:email` scopes so it can read your identity and post comments you explicitly submit on public issues. Check the consent box and click **Sign in with GitHub**.
3. Complete GitHub's OAuth consent screen using the GitHub account you intend to contribute from. GitHub redirects back to GitPick's directory entry point (`?auth_callback=1`) using PKCE so tokens stay out of URL fragments.
4. Complete the two-step onboarding flow (`/signin/onboard`):
   - **Step 1 — Your profile:** Verify your GitHub handle (populated from OAuth) and write a concise **Developer bio** describing what you build and can help with.
   - **Step 2 — Skills & interests:** Pick your primary programming languages, select an **Experience Level** (`Beginner`, `Intermediate`, or `Senior`), and add frameworks, tools, or domain tags. Choose **Finish Setup** to save your profile and enter Mission Control.

> **Note:** Your GitHub handle is locked to your OAuth identity because GitPick uses it to verify assignments and pull requests on your behalf. You can update your bio, skills, experience tier, and discovery filters anytime in **Profile & Settings** (`/app/identity`). See [Set up your profile](profile.md).

## 2. Find one issue worth exploring

1. Open **Discovery** (`/app/discovery`) and click **Scan Now**.
2. GitPick builds a profile-calibrated GitHub search query and scores each candidate out of **100 points** across language match, frameworks/topics, recency, competition, difficulty alignment, and penalties.
3. Compare each card's repository, primary language, star count, labels, comment count, and **Relevance Score** breakdown. Results are capped at **two issues per repository** so no single project crowds out the list.
4. Click **View Issue** (or **Read the discussion on GitHub**) to inspect the full thread directly on GitHub:
   - Read the repository's `CONTRIBUTING.md`, setup steps, and test instructions.
   - Confirm nobody has already been assigned or linked an active pull request.
   - Make sure you can explain the expected behavior and reproduce or verify a fix locally.

> **Important:** A zero-comment badge reflects the last fetched snapshot. Always check the live GitHub thread before sending a request. See [Find an issue](../guides/find-issues.md) for the full 100-point scoring formula.

## 3. Save a shortlist or send a request

When you find a promising issue, you have two ways to act:

- **Save (private):** Click **Save** on the issue card to add it to **Saved** (`/app/saved`). Saving is completely private—it never posts to GitHub or notifies maintainers. You can also import an external GitHub issue URL anytime via **Add issue** in the Mission Control header.
- **Claim This Issue (public comment):** Click **Claim This Issue** to open the request panel:
  1. Review the live issue status and link back to GitHub.
  2. Write or customize your message in **Your message** (if you enabled a default draft in Settings, it pre-fills here for editing; no comment is sent while editing).
  3. Explain your understanding of the issue, propose a small first step, and ask whether you may take it on.
  4. Click **Post comment on GitHub** to submit.

> **A request is not an assignment.** Wait for a maintainer's reply and follow that repository's contribution process before expecting assignment.

If you want to send assignment requests to up to three uncontested matches at once, use **Auto-claim** in the Mission Control header after scanning Discovery. GitPick verifies each issue live and sends requests sequentially with anti-spam safeguards. See [the contribution management guide](../guides/manage-contributions.md).

## 4. Work, link your PR, and verify progress

Once you submit a request, your issue moves to **Claimed** (`/app/automation`). Expand any row in your pipeline to inspect links, evidence, and actions:

1. **Verify assignment:** Click **Check GitHub** inside the expanded row (or **Sync GitHub** in the header to check up to 5 active/saved issues). When GitHub shows you are assigned, GitPick moves the issue to **Assigned** (`/app/assigned`) and marks the source as GitHub-verified.
2. **Implement and open your PR:** Fork/clone the repository, follow its contribution guide, run its test suite, and open your pull request on GitHub.
3. **Link your pull request:** In **Assigned** or **Review**, paste the full URL of the pull request you authored in the same repository. GitPick verifies the repository, PR author, and merge state.
4. **Manual stage controls:** You can also advance or revert stages manually when needed; GitPick clearly labels manual updates as user-tracked rather than GitHub-verified. A closed issue alone never marks a contribution as merged without evidence of your merged PR.

## 5. Keep a useful contribution record

After your PR merges and the contribution reaches **Merged** (`/app/merged`):

1. Expand the contribution row and choose **Prepare interview notes** for a structured outline covering the problem, your changes, trade-offs, tests, and measurable results.
2. Use **Copy notes template** to copy the outline with the issue and PR links into Google Docs, Notion, or Markdown (no AI request or token usage is involved).
3. Paste your document's HTTP(S) link into the row's notes field to keep a lasting technical record for future reviews and interviews.
4. If you step away from an issue, click **Drop issue** to move it to **Dropped** (`/app/dropped`). You can click **Restore to saved** later without posting another comment.

## Where to go next

| Goal                                                                | Read next                                                       |
| ------------------------------------------------------------------- | --------------------------------------------------------------- |
| Tune languages, skills, experience tier, and star filters           | [Set up your profile](profile.md)                               |
| Understand the 100-point scoring formula and query engine           | [Find an issue](../guides/find-issues.md)                       |
| Master pipeline stages, Auto-claim, PR linking, and interview notes | [Manage contributions](../guides/manage-contributions.md)       |
| Recover from OAuth, timeout, or empty scan errors                   | [Troubleshooting](../guides/troubleshooting.md)                 |
| Understand permissions, RLS, and stored data                        | [Privacy and permissions](../guides/privacy-and-permissions.md) |
| Deploy your own Supabase backend                                    | [Connect your own backend](../advanced/own-backend.md)          |
| Configure local IDE execution with MCP                              | [Optional local MCP companion](../advanced/local-mcp.md)        |
