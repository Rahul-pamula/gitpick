<div align="center">

<img src="apps/web/public/logo.png" alt="GitPick Logo" width="88" />

# GitPick

**Find real issues. Ship better PRs.**

Skip stale and already-claimed GitHub issues. Discover uncontested repositories, track your PR pipeline from claim to merge, or connect your own Supabase backend. Free and open source.

[Open GitPick](https://rahul-pamula.github.io/gitpick/) · [Documentation](https://rahul-pamula.github.io/gitpick/docs) · [Dev Preview](https://rahul-pamula.github.io/gitpick/dev/) · [BYOB Setup](docs/advanced/own-backend.md) · [Contributing](CONTRIBUTING.md)

![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20Edge%20Functions-3ecf8e?style=flat-square&logo=supabase&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-10b981?style=flat-square)

<br />

<img src="docs/assets/preview.jpg" alt="GitPick Landing Page Preview" width="860" />

</div>

---

## How it works

1. **Set your profile:** Sign in with GitHub and configure your languages, experience level, and interests.
2. **Discover uncontested issues:** Compare 100-point relevance-scored issue cards in Discovery and save promising ones privately.
3. **Review before requesting:** Read the live GitHub conversation and edit your exact comment before submitting.
4. **Track your pipeline:** Follow **Saved → Claimed → Assigned → Review → Merged** in a compact, color-coded contribution workspace.
5. **Verify & record:** Link your pull request, verify progress on GitHub, and save structured contribution notes.

GitPick distinguishes progress marked by you from progress verified on GitHub. A request is not an assignment; a closed issue is not proof that your PR merged. Uncertain comment requests have a read-only recovery action that never posts duplicates.

## Run locally

Requires Node.js 22+ and npm. Install from the repository root:

```bash
npm ci
```

**Quick UI preview (Demo Mode — no Supabase or OAuth needed):**

```bash
npm --prefix apps/web run dev:demo
```

**With a live or local Supabase backend:**

```bash
cp apps/web/.env.example .env.local
npm --prefix apps/web run dev
```

Configure your Supabase URL and public anon key in the repository-root `.env.local`. Never put a service-role key in a frontend environment variable.

**Run tests and build:**

```bash
npm --prefix apps/web run lint
npm --prefix apps/web test
npm --prefix apps/web run build -- --base=/gitpick/dev/
npm --prefix apps/web run test:e2e
```

## Architecture and deployment

React, TypeScript, Vite, and Tailwind power the static frontend on GitHub Pages. Supabase provides Auth, PostgreSQL (with Row Level Security), and Deno Edge Functions. Dev and Prod use separate projects and frontend paths.

Always branch from `main`, verify locally, deploy Dev with separate backend/frontend tags, verify Dev, and merge through a passing PR. Production requires separate tags from `main`. See [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md).

## Documentation

- [Engineering index](docs/README.md)
- [Quickstart](docs/getting-started/quickstart.md)
- [Architecture](docs/reference/architecture.md)
- [API reference](docs/reference/api.md)
- [Database reference](docs/reference/database.md)
- [Security model](docs/reference/security.md)
- [Testing and verification](docs/contributing/testing.md)
- [Roadmap](docs/project/roadmap.md)

## Optional local companion

`packages/scout-mcp` provides local MCP tools for IDE agents and isolated Git worktrees (`open-source-scout-mcp`). The web app does not require it. See the [local MCP guide](docs/advanced/local-mcp.md) and [client setup guide](packages/scout-mcp/docs/CLIENT_SETUP_GUIDE.md).

Repository code and tests can execute local commands. Use an isolated environment for untrusted projects and review changes before submitting them.

Licensed under [MIT](LICENSE).
