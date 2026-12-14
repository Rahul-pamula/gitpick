# Connect your own backend

GitPick is ready to use out of the box with its hosted backend at `https://rahul-pamula.github.io/gitpick/`. **Bring Your Own Backend (BYOB)** is optional and lets you point the static GitPick frontend at your own personal Supabase project so you own your database, Edge Functions, and OAuth application.

> **Note:** You only need this guide if you want to deploy and operate your own Supabase backend. If you want the hosted app, simply sign in at [GitPick](https://rahul-pamula.github.io/gitpick/). If you only want offline IDE execution, see [Optional local MCP companion](local-mcp.md).

## Prerequisites

| Requirement                                                       | Purpose                                                                                    |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [Supabase account](https://supabase.com)                          | PostgreSQL database, Auth, and Deno Edge Functions (free tier works)                       |
| [GitHub OAuth App](https://github.com/settings/developers)        | GitHub sign-in and per-user `public_repo` API access                                       |
| [Supabase CLI](https://supabase.com/docs/guides/cli) (`supabase`) | Applying migrations and deploying Edge Functions                                           |
| Git & Node.js 22+                                                 | Cloning `Rahul-pamula/gitpick` (and optional local frontend build)                         |
| [Groq API Key](https://console.groq.com) _(optional)_             | Only needed if you use optional AI evaluation or draft generation (`evaluate` / `dossier`) |

## Step 1: Create a Supabase project

1. Sign in to [supabase.com](https://supabase.com) and click **New Project** (for example, `gitpick-personal`).
2. Choose a strong **Database Password** and store it in your password manager—you will need it when linking the CLI.
3. Wait for provisioning (~2 minutes), then open **Project Settings → API** (and **General**) and note:
   - **Project Reference ID** (e.g., `abcdefghijklmnopqrst`)
   - **Project URL** (`https://<YOUR_PROJECT_REF>.supabase.co`)
   - **Anon / Public Key** (safe for browser configuration)
   - **Service Role Key** (keep strictly secret—never paste into the browser)

## Step 2: Deploy migrations and Edge Functions with Supabase CLI

Clone the GitPick repository at a known commit (matching the frontend version you intend to use) and push the schema and functions:

```bash
git clone https://github.com/Rahul-pamula/gitpick.git
cd gitpick

# Install Supabase CLI if not already installed, then authenticate
npm i -g supabase
supabase login

# Link to your personal Supabase project
supabase link --project-ref <YOUR_PROJECT_REF>

# Apply all database migrations in timestamp order
supabase db push --linked --yes -p "<YOUR_DB_PASSWORD>"
```

Verify the schema and security policies by running the transactional database test suite (every check runs inside a transaction and rolls back):

```bash
for test in supabase/tests/database/*.sql; do
  supabase db query --linked --file "$test"
done
```

Next, set the required Edge Function secrets (see `supabase/.env.example`) and deploy all Edge Functions:

```bash
# Set allowed browser origins (include localhost if testing locally) and optional Groq key
supabase secrets set --project-ref <YOUR_PROJECT_REF> \
  ALLOWED_ORIGINS="https://rahul-pamula.github.io,http://localhost:5173"
# Optional, only if enabling AI evaluation / draft generation:
# supabase secrets set --project-ref <YOUR_PROJECT_REF> GROQ_API_KEY="your-groq-api-key"

# Deploy every Edge Function (skipping _shared)
for dir in supabase/functions/*/; do
  name=$(basename "$dir")
  if [ "$name" != "_shared" ]; then
    supabase functions deploy "$name" --project-ref <YOUR_PROJECT_REF> --yes
  fi
done
```

> **Note on the compatibility CLI (`packages/cli`):** The repository includes an older interactive setup helper (`npx open-source-scout setup`). For current GitPick deployments, use the direct `Rahul-pamula/gitpick` + `supabase` CLI commands above so you deploy the latest consolidated schema and Edge Functions.

## Step 3: Configure GitHub OAuth and Supabase Auth

Because GitHub Pages serves static files without server-side SPA routing, OAuth must return to the directory entry point (`?auth_callback=1`):

1. **Create a GitHub OAuth App** at [GitHub Developer Settings → OAuth Apps](https://github.com/settings/developers):
   - **Application name:** e.g., `GitPick (Personal)`
   - **Homepage URL:** `https://rahul-pamula.github.io/gitpick/` (or your self-hosted frontend URL)
   - **Authorization callback URL:**
     ```text
     https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback
     ```
   - Generate a **Client Secret** and copy both the **Client ID** and **Client Secret**.
2. **Enable GitHub Provider in Supabase:** Open **Authentication → Providers → GitHub**, paste the **Client ID** and **Client Secret**, and save.
3. **Configure URLs in Supabase:** Open **Authentication → URL Configuration**:
   - **Site URL:** `https://rahul-pamula.github.io/gitpick/` (your frontend's directory URL)
   - **Redirect URLs:** Add all routes your browser session will return to:
     - `https://rahul-pamula.github.io/gitpick/`
     - `https://rahul-pamula.github.io/gitpick/?auth_callback=1`
     - `https://rahul-pamula.github.io/gitpick/app`
     - `http://localhost:5173/gitpick/` and `http://localhost:5173/gitpick/?auth_callback=1` (if running locally)

## Step 4: Connect the GitPick frontend to your backend

1. Open **[https://rahul-pamula.github.io/gitpick/signin?mode=byob](https://rahul-pamula.github.io/gitpick/signin?mode=byob)** (or click **Bring Your Own Backend** at the bottom of `/signin`).
2. Enter your **Project URL** (`https://<YOUR_PROJECT_REF>.supabase.co`) and **Anon Key (Public)**.
3. Click **Connect to Database**.
   - GitPick validates that the URL is HTTPS (HTTP is only allowed for `localhost`), saves the URL and anon key locally in browser `localStorage` (`OSS_SUPABASE_URL` / `OSS_SUPABASE_ANON_KEY`), and reloads to initialize the PKCE Supabase client.
   - **Never enter your `service_role` key in the browser.**

## Step 5: Verify the connection

1. Click **Sign in with GitHub** and complete GitHub's consent screen. Verify you return to your configured frontend directory and complete onboarding. Note that a hosted GitPick account does not automatically migrate its data to your separate Supabase project.
2. **Test a private read/write first:** Open **Discovery**, click **Save** on one issue, and verify it appears in **Saved** (`/app/saved`) before attempting any public comment.
3. Confirm **Profile & Settings** displays your BYOB Supabase URL under backend info.

## Optional: Local development or self-hosting the frontend

If you fork `Rahul-pamula/gitpick` and host your own static build:

```bash
# From the repository root
npm ci
cp apps/web/.env.example .env.local
# Edit .env.local with your VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, and VITE_BASE_PATH

# Run locally:
npm --prefix apps/web run dev

# Or build static assets (output in apps/web/dist/):
npm --prefix apps/web run build -- --base=/gitpick/
```

## Quick reference & ongoing maintenance

| Credential                              | Where to get it                              | Where it belongs                               |
| --------------------------------------- | -------------------------------------------- | ---------------------------------------------- |
| Supabase Project URL & Anon Key         | Supabase → Project Settings → API            | Browser BYOB form or root `.env.local`         |
| Supabase Service Role Key & DB Password | Supabase → Project Settings → API / Database | Local CLI & Supabase CI secrets only           |
| GitHub OAuth Client ID & Secret         | GitHub Developer Settings → OAuth Apps       | Supabase → Authentication → Providers → GitHub |
| `GROQ_API_KEY` _(optional)_             | [console.groq.com](https://console.groq.com) | `supabase secrets set` (server-only)           |

As the operator of a BYOB backend, you are responsible for pulling compatible updates, running `supabase db push` on a test environment first, managing database backups, and staying within your Supabase and GitHub quotas. See [Releases](../contributing/releases.md) for deployment sequencing and [Troubleshooting](../guides/troubleshooting.md) if OAuth or migrations fail.
