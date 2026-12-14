# AGENTS.md — GitPick Contributor & Agent Guide

Guidance for human contributors and AI coding agents working in `Rahul-pamula/gitpick`.

## 1. Quick Start for UI Work (No Supabase or GitHub OAuth Needed)

External contributors do **not** need maintainer Dev Supabase credentials or a GitHub OAuth app to preview and test frontend UI changes:

```bash
npm ci
npm --prefix apps/web run dev:demo
# equivalent to: VITE_DEMO_MODE=true npm --prefix apps/web run dev
```

Demo Mode is gated strictly by `import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE === 'true'` in `apps/web/src/services/supabase.ts` and `apps/web/src/mocks/demoBackend.ts`. It is stripped from all production builds and seeds in-memory mock data across:

- **Discovery** (`/app/discovery`)
- **Saved**, **Claimed**, **Assigned**, **Review**, **Merged**, and **Dropped** pipeline stages
- **Profile & Settings** (`/app/identity`)

State transitions (`Mark assigned`, `Move to review`, `Mark merged`, `Drop issue`, `Restore to saved`), PR links, and notes updates work interactively in memory.

## 2. Verification Commands (Run Before Opening a PR)

### Frontend (`apps/web`)

```bash
npm --prefix apps/web run lint
npm --prefix apps/web test
npm --prefix apps/web run build
```

To run the full Playwright browser suite locally (uses `page.route()` mocks — no live Supabase or GitHub writes):

```bash
npm --prefix apps/web run build -- --base=/gitpick/dev/
npm --prefix apps/web run test:e2e
```

### Security Audit

```bash
node scripts/security-audit.js
```

Never commit `.env`, `.env.local`, or placeholder strings matching real token patterns (`ghp_...`, `gsk_...`, `sbp_...`), and never expose service keys in `VITE_*` variables.

### Backend (`supabase/functions` & `supabase/migrations`)

```bash
for fn in supabase/functions/*/index.ts; do
  deno check "$fn"
done
deno test supabase/functions/_shared/*.test.ts
```

To run Supabase + Edge Functions locally against Docker (when working on backend changes):

```bash
supabase start
supabase functions serve
```

Point root `.env.local` to the local API URL (`http://127.0.0.1:54321`) and anon key printed by `supabase start`. See `docs/contributing/local-development.md` and `docs/advanced/own-backend.md` for GitHub OAuth configuration.

### Optional Packages (`packages/scout-mcp` & `packages/cli`)

```bash
npm --prefix packages/scout-mcp run build && npm --prefix packages/scout-mcp test
npm --prefix packages/cli test
```

## 3. Key Repository Locations

| Path                                | Purpose                                                                                          |
| ----------------------------------- | ------------------------------------------------------------------------------------------------ |
| `apps/web/src/pages/`               | UI routes (`ContributionPage.tsx`, `DiscoveryPage.tsx`, `MissionControl.tsx`, `Docs.tsx`, etc.)  |
| `apps/web/src/mocks/demoBackend.ts` | Dev-only mock Supabase client & seeded pipeline fixtures                                         |
| `apps/web/src/utils/`               | Query builder, Linguist/topic matching, 100-pt relevance scorer, `pipelineStage.ts`              |
| `apps/web/e2e/`                     | Playwright browser tests (mocked Auth & Edge Functions)                                          |
| `docs/`                             | Markdown source for `/docs` on GitHub Pages (nav defined in `apps/web/src/lib/documentation.ts`) |
| `supabase/functions/`               | Deno Edge Functions (`search`, `dossier`, `engage`, `tracking`, `sync`, `evaluate`, `worker`)    |
| `supabase/migrations/`              | Forward-only PostgreSQL migrations (never edit already-applied migrations)                       |

## 4. PR & Branch Rules

- Branch from `main`; never push directly to `main`.
- Keep code changes, tests, and affected `docs/` updates in the same PR.
- External contributors only need to open a PR and pass CI checks; maintainers handle Dev/Prod release tags (`release-tags.yml`).
