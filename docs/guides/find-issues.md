# Find an issue

Discovery helps you evaluate open-source opportunities systematically before investing time in a repository. Rather than shuffling random issues or trapping every user behind `good first issue`, GitPick combines a **Dynamic GitHub Query Engine** with a deterministic **100-Point Mathematical Relevance Scorer**.

## How the Dynamic Query Engine works

When you click **Scan Now** in **Discovery** (`/app/discovery`), GitPick translates your profile into syntactically valid GitHub Search API queries:

1. **Skill Taxonomy Classification:**
   - **Programming Languages** are validated against the GitHub Linguist registry (`linguistLanguages.ts`) and emitted as `language:XXX` qualifiers (capped at top 3, max 5, to prevent GitHub HTTP `422` errors).
   - **Frameworks & Libraries** are excluded from `language:` (which only accepts true languages) and matched via the topic synonym dictionary (`topicSynonyms.ts`) during relevance scoring.
2. **Push-Down Filters & Experience Calibration:**
   - Default filters enforce `is:open is:issue no:assignee` and a contestation filter (`comments:0` for fresh uncontested issues, `comments:<=2` for low competition, or unconstrained), sorted by `sort:updated-desc`.
   - Experience tier adds `label:"good first issue"` (Beginner), `label:"help wanted"` (Intermediate), or no label restriction (Senior).
3. **API Safety & Query Sanitization:**
   - Queries are validated by `sanitizeGitHubQuery` to stay within GitHub's **256-character ceiling** and **5-qualifier ceiling**.
   - Eligible results are capped at **two issues per repository** so one large repository never dominates your feed.
4. **Automated Query Relaxation:**
   - If a strict query returns too few candidates (or 0 issues), GitPick automatically runs a broadened fallback query (`buildRelaxedGitHubSearchQuery`) that relaxes strict label constraints and focuses on your primary language so you are not left with an empty screen.

## Compare the card signals

| Signal                      | How to evaluate it                                                                                  |
| --------------------------- | --------------------------------------------------------------------------------------------------- |
| **Title & Labels**          | Identify whether the task is a bug, documentation update, enhancement, or architectural change.     |
| **Repository & Language**   | Confirm you can build, run, and test the project in your local environment.                         |
| **Stars**                   | Indicates project adoption, not maintainer availability or review speed.                            |
| **Comments & Assignment**   | Zero comments and no assignee suggest an uncontested opening; check live GitHub before requesting.  |
| **Relevance Score (0–100)** | Explains why the issue fits your profile; click or inspect the score badge for the point breakdown. |

## 100-Point Mathematical Relevance Scoring Engine

Every discovered issue `T` is scored deterministically out of **100 points** against your profile `P` using the formula in `apps/web/src/utils/relevanceScorer.ts`:

```text
Total Relevance = Clamp(0, 100, S_lang + S_tech + S_recency + S_competition + S_difficulty - P_penalties)
```

### 1. Language alignment (`S_lang`, 0–35 points)

Matches the repository's primary language and issue metadata against your configured programming languages:

- **35 pts (100%):** Exact match between your language and the repository/issue primary language (e.g., `TypeScript` ↔ `TypeScript`).
- **30 pts (85%):** Your language appears in the issue's labels (e.g., `label: python`).
- **21 pts (60%):** Your language appears as a word match in the issue title or first 500 characters of the body.
- **0 pts:** No language correlation detected.

### 2. Frameworks & topics (`S_tech`, 0–25 points)

Cross-references your frameworks, libraries, and tools against repository topics, issue labels, and issue text using topic synonyms (e.g., `React` → `react`, `FastAPI` → `fastapi`):

- **25 pts (100%):** **2 or more** framework/tool matches.
- **19 pts (75%):** **1** framework/tool match.
- **0 pts:** No framework or topic overlap.

### 3. Recency & fresh activity (`S_recency`, 0–15 points)

Rewards actively maintained issues using `updated_at` (or `created_at` fallback):

- **15 pts (100%):** Updated within **7 days**.
- **12 pts (80%):** Updated within **8 – 30 days**.
- **8 pts (50%):** Updated within **31 – 90 days**.
- **4 pts (25%):** Updated within **91 – 180 days**.
- **0 pts:** Inactive for over **180 days**.

### 4. Opportunity & competition (`S_competition`, 0–15 points)

Evaluates how contested an issue is based on its comment count:

- **15 pts (100%):** **0 comments** (fresh, uncontested opportunity).
- **13 pts (85%):** **1 comment** (initial triage).
- **10 pts (65%):** **2 comments**.
- **6 pts (40%):** **3 – 5 comments**.
- **2 pts (15%):** **More than 5 comments** (higher competition).
- _(Fallback: ~11 pts if comment count is unavailable.)_

### 5. Experience level alignment (`S_difficulty`, 0–10 points)

Matches issue difficulty markers against your profile's `experience_level`:

- **Beginner:** `10 pts` for `good first issue`, `starter`, `beginner`, `easy`, `first-timers-only`, `up-for-grabs`; `7 pts` for `help wanted`, `enhancement`, `feature`, `bug`; `2 pts` for `architecture`, `rfc`, `security`, `performance`; `5 pts` neutral.
- **Intermediate:** `10 pts` for `help wanted`, `bug`, `enhancement`, `feature` (non-entry); `6 pts` for entry-level labels; `7 pts` for advanced labels; `8 pts` neutral.
- **Senior:** `10 pts` for `architecture`, `rfc`, `security`, `performance`, `hard`, `expert`, `complex`, `breaking change`; `3 pts` for entry-level labels; `8.5 pts` neutral.

### 6. Penalty deductions (`P_penalties`, ≥ 0 points)

GitPick automatically deducts points for anti-patterns before clamping the total to `[0, 100]`:

- **−50 points:** Issue labels or title contain `wontfix`, `won't fix`, `invalid`, `duplicate`, or `stale`.
- **−25 points:** Repository has had no activity for **over 365 days**.
- **−10 points:** Extreme discussion clutter (**more than 25 comments** on an open issue).

> **Note:** The relevance score is a deterministic ranking heuristic—not a probability of acceptance or a maintainer endorsement.

## Filter, sort, and paginate results

Above the issue grid in **Discovery**, use the controls to refine your shortlist:

- **Min Score:** Filter to `All`, `≥ 50% Match`, `≥ 70% Match`, or `≥ 85% High Match`.
- **Sort:** Order deterministically by **Highest Relevance**, **Most Recent**, or **Lowest Competition** (6 cards per page, no random shuffling).

## Pre-request verification checklist

Before requesting an issue:

1. Click **View Issue** to open the live thread on GitHub and confirm nobody is assigned.
2. Check for open pull requests referencing the issue (someone may already have a draft PR).
3. Read `CONTRIBUTING.md`, local build steps, and test commands.
4. Confirm you understand the expected behavior and can verify a fix locally.
5. If a requirement is ambiguous, ask a concise clarification question rather than guessing.

## Save privately or request the issue

- **Save:** Adds the issue to your private **Saved** list without touching GitHub.
- **Claim This Issue:** Opens the request drawer with a link back to the GitHub discussion and one editable **Your message** field (1–10,000 characters). Opening the drawer or editing text never posts to GitHub and does not trigger automatic AI evaluations or consume AI tokens.
- Click **Post comment on GitHub** only when you are ready to submit publicly under your GitHub account.

A strong request introduces your understanding in 2–3 sentences, outlines the small first step or file area you checked, and asks whether the issue is open for a PR.

## Improve an empty or slow search

- Wait for an in-flight scan to finish before clicking **Scan Now** again (overlapping scans are prevented and results are cached per account/environment for 15 minutes).
- Check [Set up your profile](../getting-started/profile.md) to broaden your repository focus mode, lower the minimum star threshold, or select a primary language with active open-source ecosystems.

Next, learn how to track your work through to merge in [Manage your contributions](manage-contributions.md).
