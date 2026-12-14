# Manage your contributions

Your contribution pipeline in **Mission Control** (`/app`) is a focused work list designed to track an issue from initial shortlist to merged pull request and technical interview notes. Keep rows collapsed to scan title, repository, stage, and last update; expand a row to inspect evidence, links, and stage actions.

## Understand each stage

| Stage        | Route             | Meaning                                                     | Typical next step                                                                 |
| ------------ | ----------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------- |
| **Saved**    | `/app/saved`      | Private shortlist, including requests awaiting confirmation | Review the issue, submit a request, or run **Check GitHub** on an uncertain write |
| **Claimed**  | `/app/automation` | A request comment was posted, or you marked it claimed      | Wait for the maintainer; click **Check GitHub** to verify assignment              |
| **Assigned** | `/app/assigned`   | Assignment verified on GitHub or marked manually            | Implement your fix, open a PR, and link the PR URL                                |
| **Review**   | `/app/review`     | Pull request opened and awaiting maintainer review          | Address review feedback and verify PR state                                       |
| **Merged**   | `/app/merged`     | Linked PR verified as merged or marked completed manually   | Prepare and attach contribution / interview notes                                 |
| **Dropped**  | `/app/dropped`    | Work you decided to set aside                               | Click **Restore to saved** if you return to it later                              |

> **Important:** Saving an issue in Discovery or via **Add issue** is strictly private. Maintainers only know you are interested after you post a comment or open a pull request on GitHub.

## Organize and navigate the pipeline

- **Search:** Filter rows by issue title or `owner/repo` name.
- **Group by repository:** Toggle repository grouping when juggling multiple issues across projects; groups collapse and expand independently.
- **Sort:** Order by most recently updated or alphabetically by title.
- **Keyboard accessibility:** Row headers and expand toggles are keyboard-navigable (`Enter` / `Space`). Display filters change your local view without modifying database records.

## Add an issue directly from GitHub

If you found an issue outside GitPick's Discovery feed:

1. Click **Add issue** in the Mission Control header from any pipeline stage.
2. Paste the full GitHub issue URL (`https://github.com/owner/repo/issues/123`). Pull request URLs are rejected here—link PRs inside an existing contribution instead.
3. Click **Save issue**. GitPick fetches the issue title and adds it privately to **Saved** without posting any comment.

## Auto-claim up to three uncontested matches

When you want to request multiple uncontested issues at once:

1. Run a scan in **Discovery** first.
2. Click **Auto-claim** in the Mission Control header. GitPick selects up to **3** open, unassigned issues with **0 comments** (at most **1 per repository**), excluding issues already in your pipeline.
3. Uncheck any issue you do not want to request, review and customize the shared request message, and click **Post requests on GitHub**.
4. GitPick checks each issue live before posting and sends requests **sequentially** using your GitHub token (no AI calls are used).
5. Use **Stop after current request** to halt the remaining queue; requests already sent cannot be recalled. If a request fails or times out with an uncertain outcome, Auto-claim stops immediately so you can check GitHub first. Per-user and per-repo anti-spam limits still apply.

## Recover an uncertain request

Network timeouts or dropped connections can leave a comment request in an uncertain state—the comment may already exist on GitHub even if your browser never received the HTTP response.

1. Open **Saved** (`/app/saved`) and expand the issue.
2. Click **Check GitHub**. This performs a **read-only** scan of the issue conversation (up to 500 comments) for your authenticated GitHub login and GitPick's request evidence without posting again.
3. If your comment is confirmed, GitPick completes the tracking update and moves the issue to **Claimed**.
4. If confirmation is not found, the server keeps the reservation locked (`uncertain`) so a duplicate comment cannot be posted accidentally. Inspect the GitHub thread manually; editing your draft text will not bypass an unresolved reservation.

## Link and verify a pull request

Once you open a pull request on GitHub:

1. Open **Assigned** (`/app/assigned`) or **Review** (`/app/review`) and expand the contribution row.
2. Paste the full URL of the pull request you authored in the **same repository** (for example, `https://github.com/owner/repo/pull/456`) and submit.
3. GitPick verifies that the PR belongs to the same repository and was authored by your verified GitHub account, then tracks whether it is open, closed, or merged.
4. Use **Check GitHub** inside a row to refresh one contribution on demand, or click **Sync GitHub** in the Mission Control header to check up to **5** saved/active issues per batch (prioritizing the oldest updates).

## Distinguish manual and verified progress

You can always use manual stage controls (for example, marking an issue Assigned, Review, or Merged) to keep personal notes tidy when a project uses external trackers or unconventional workflows.

- GitPick labels each row's evidence source: **GitHub-verified** (`github`) when confirmed via GitHub API facts, versus **User-tracked** (`user`) when moved manually.
- **Closing an issue never implies your PR merged.** Maintainers often close issues as duplicates or out of scope; GitPick requires evidence of your merged PR (or an explicit manual mark) to treat a contribution as Merged.

## Drop, restore, and prepare interview notes

- **Drop & Restore:** Click **Drop issue** on any active or saved item to move it to **Dropped** (`/app/dropped`). Click **Restore to saved** anytime to bring it back to your shortlist without posting another comment.
- **Interview Defense & Contribution Notes:** When an issue reaches **Merged** (`/app/merged`), expand the row to build a durable technical summary before context fades:
  1. Click **Prepare interview notes** to open a structured outline covering the **Problem**, **Changes**, **Trade-offs**, **Tests**, and **Actual results** (including the **STAR** framework: Situation, Task, Action, Result).
  2. Click **Copy notes template** to copy the pre-populated outline—complete with issue and PR links—into Google Docs, Notion, or Markdown. No AI request or token usage occurs.
  3. Paste your external HTTP(S) document URL into the **Notes URL** field and save. Check that your document's sharing permissions match your privacy preference.

For the exact mapping between visible stages, database states, and verification rules, see [Contribution lifecycle](../reference/contribution-lifecycle.md).
