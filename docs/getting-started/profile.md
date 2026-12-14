# Set up your profile

Your developer profile controls how GitPick synthesizes GitHub search queries and scores candidate issues. Accurate languages, specific tools, and an honest experience tier produce relevant recommendations instead of generic search noise.

Open **Profile & Settings** (`/app/identity`) anytime after onboarding to adjust your settings, then click **Save Changes**. Saving clears stale Discovery session results so your next scan immediately uses your updated profile.

## Verified identity and bio

- **GitHub Handle (read-only):** Populated automatically from your GitHub OAuth sign-in (`user_metadata.user_name` or `preferred_username`). It is locked because GitPick checks assignment and pull request authorship against this verified account.
- **Developer Bio:** Write 1–2 concrete sentences describing your stack and focus area—for example: _"I build React applications with TypeScript and can help with accessible components, state management, and unit tests."_ Never put tokens, passwords, or private repository details in your bio.

## Choose your skills and languages

GitPick classifies every skill on your profile into three categories so each tag feeds the right part of discovery and scoring:

1. **Programming Languages** (preset chips or custom): Validated against the canonical GitHub Linguist registry (`TypeScript`, `JavaScript`, `Python`, `Go`, `Rust`, `Java`, `C++`, `Ruby`, `PHP`, `Swift`, `Kotlin`, and more). Only verified Linguist languages are injected into `language:XXX` GitHub search qualifiers, preventing HTTP `422` syntax errors.
   - GitPick includes up to **3** (and at most **5**) primary language qualifiers in a strict search query.
   - If you select only frameworks and no languages, GitPick falls back to `language:TypeScript` during search synthesis until you add a primary language.
2. **Frameworks, Libraries & Tools** (via **Add custom skill…**): Enter technologies such as `React`, `Next.js`, `FastAPI`, `Django`, `Tailwind`, `Docker`, or `PostgreSQL`. GitPick maps these against its topic synonym dictionary to match repository topics, issue labels, and issue text during relevance scoring (`S_tech`, up to 25 points).
3. **Domains** (preset chips or custom): `AI/ML`, `DevTools`, `CLI`, `Web3`, `Databases`, `Security`, `Cloud`. These help organize your profile and inform topic matching.

> **Minimum skill requirement:** **Profile & Settings** requires at least **one** skill (either a preset chip or a custom skill) before saving. Attempting to save with zero skills highlights the skills section and leaves your previously saved profile intact.

**Practical tip:** For a React contributor, `TypeScript` is a strong primary language, while `React`, `Tailwind`, and `Playwright` work well as custom skills. Adding 20 unrelated tags dilutes your profile intent without improving query precision.

## Select an experience level

Your **Experience Level** (`Beginner`, `Intermediate`, or `Senior`) controls both the labels GitPick queries on GitHub and how difficulty alignment (`S_difficulty`) is scored:

| Experience Tier  | GitHub Search Label Qualifier              | Typical Tasks                                              | Scoring Alignment (`S_difficulty`, 0–10 pts)                                                                                                                         |
| ---------------- | ------------------------------------------ | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Beginner**     | `label:"good first issue"`                 | Small fixes, documentation, tests, onboarding issues       | 10 pts for entry-level labels (`good first issue`, `starter`, `beginner`, `easy`); 7 pts for `help wanted` / `bug` / `enhancement`; 2 pts for `architecture` / `rfc` |
| **Intermediate** | `label:"help wanted"`                      | Feature additions, bug investigations, integrations        | 10 pts for `help wanted`, `bug`, `enhancement`, `feature` (non-entry); 6 pts for entry-level labels; 7 pts for advanced labels                                       |
| **Senior**       | Unrestricted (no entry-level label filter) | Architecture, performance tuning, security, core refactors | 10 pts for `architecture`, `rfc`, `security`, `performance`, `complex`, `breaking change`; 3 pts for beginner-only typos; 8.5 pts neutral                            |

Labels are maintainer hints, not guarantees. Always read the issue description and repository `CONTRIBUTING.md` before judging scope.

## Configure repository discovery preferences

In **Profile & Settings**, you can tune which repositories Discovery targets alongside your skills:

| Focus Mode             | Minimum Stars               | Trade-off                                                                                |
| ---------------------- | --------------------------- | ---------------------------------------------------------------------------------------- |
| **Active Repos**       | 100+ stars (configurable)   | Balanced signal: active projects with manageable competition                             |
| **Global & Popular**   | 500+ stars                  | Well-known repositories and curated global organizations; higher contributor competition |
| **Broad Fresh Search** | Lower / relaxed constraints | Casts a wider net across GitHub when narrower searches return few issues                 |

You can also specify **Custom Organizations** (comma-separated GitHub org or owner names, with or without `@`) to prioritize specific ecosystems you follow. Remember that star counts measure popularity—not maintainer responsiveness or review speed.

## Prepare your default request message

In the **Custom Comment Draft** section of **Profile & Settings**:

1. Toggle **Enable custom comment template** on or off.
2. Enter your reusable draft text (up to 10,000 characters).
3. Click **Save Changes**.

Saving this template **never** posts anything to GitHub. When enabled, GitPick pre-fills that draft inside **Claim This Issue** and **Auto-claim** so you can tailor it to the specific issue before clicking **Post comment on GitHub**. Adapt the message to explain your concrete approach rather than sending generic copy-paste requests.

## How profile synchronization works

1. Saving writes your normalized profile (`bio`, `github_handle`, `skills`, `experience_level`, `custom_comment_enabled`, `custom_comment_text`) to `public.users` in Supabase and stores discovery preferences locally for your account.
2. `AuthContext` clears cached Discovery issues (`scout_discovered_issues`) and calls `refreshProfile()` so Discovery immediately synthesizes fresh queries on your next scan.
3. If your profile fails to load after sign-in due to a transient network error, click **Try again**—never recreate or overwrite your profile to work around a temporary fetch error.

Continue to [Find an issue](../guides/find-issues.md) to learn how queries and the 100-point relevance score work.
