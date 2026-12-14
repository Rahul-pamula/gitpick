# Optional local MCP companion

The GitPick browser application does not require any local installation or IDE agent. When you are ready to implement a fix locally, the optional Model Context Protocol (MCP) server in `packages/scout-mcp` gives AI coding assistants (Cursor, Claude Desktop, Cline, Windsurf, Antigravity) isolated Git worktrees, guarded command execution, and automated test validation.

> **Package name compatibility:** The web application is branded **GitPick**, while the published npm companion package retains its compatibility name `open-source-scout-mcp`. Do not substitute an unverified package name.

## What Scout MCP solves

Giving an AI assistant raw terminal access can corrupt your main Git branch, modify files outside the project, or leave runaway dev servers hanging. Scout MCP sits between your AI client and your machine as a **100% offline** local harness:

- Provisions an isolated Git worktree (`.scout-tmp/worktrees/session-<id>`) on a dedicated branch (`scout/session-<id>`) so your primary working directory stays untouched.
- Confines file reads/writes to the session worktree and blocks directory-escape commands (`cd ../..`, `cd /etc/`, `rm -rf /`) via `CommandBoundaryGuard`.
- Enforces execution timeouts (`SCOUT_MAX_EXEC_TIME_MS`, default 5 minutes) with process-tree cleanup via `tree-kill`.
- Stores all execution state and diffs locally in `.scout-tmp/state.json`—zero Supabase imports, zero cloud APIs, and zero telemetry.

> **Security boundary:** Git worktree isolation and command guards are **not** a complete operating-system security sandbox. Target repository code and test scripts still execute with your user permissions. Use a disposable container or VM for untrusted repositories, keep secrets out of the repo, and inspect diffs before pushing.

## Prerequisites and diagnostics

- **Node.js:** `v18.0.0` or higher (recommended: Node 20 LTS or 22).
- **Git:** `v2.20.0` or higher (required for `git worktree` support).
- **GitHub Token _(optional)_:** `GITHUB_TOKEN` if an agent inspects remote GitHub metadata.

Verify your machine before configuring an IDE:

```bash
npx open-source-scout-mcp doctor
```

## Universal MCP configuration

You can also view and copy this snippet—along with a helper prompt for your IDE—at **[GitPick MCP Setup](https://rahul-pamula.github.io/gitpick/mcp-setup)**. Merge the `mcpServers` entry into your existing configuration rather than overwriting other servers:

```json
{
  "mcpServers": {
    "scout": {
      "command": "npx",
      "args": ["-y", "open-source-scout-mcp"]
    }
  }
}
```

### Claude Desktop

- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
- **Linux:** `~/.config/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "open-source-scout": {
      "command": "npx",
      "args": ["-y", "open-source-scout-mcp"],
      "env": {
        "GITHUB_TOKEN": "ghp_yourTokenHere"
      }
    }
  }
}
```

Restart Claude Desktop and click the hammer icon in the prompt bar to confirm tools such as `initialize_execution`, `read_file`, `run_command`, and `submit_for_review` appear.

### Cursor IDE

Create or edit `.cursor/mcp.json` in your workspace root, or go to **Cursor Settings → Features → MCP → + Add New MCP Server**:

```json
{
  "mcpServers": {
    "scout": {
      "command": "npx",
      "args": ["-y", "open-source-scout-mcp"],
      "env": {
        "GITHUB_TOKEN": "${env:GITHUB_TOKEN}"
      }
    }
  }
}
```

Confirm the `scout` server indicator turns green in **Features → MCP**.

### Cline (VS Code extension)

Edit `cline_mcp_settings.json` at:

- **macOS:** `~/Library/Application Support/Code/User/globalStorage/saoudrizwan.claude-dev/settings/cline_mcp_settings.json`
- **Windows:** `%APPDATA%\Code\User\globalStorage\saoudrizwan.claude-dev\settings\cline_mcp_settings.json`
- **Linux:** `~/.config/Code/User/globalStorage/saoudrizwan.claude-dev/settings/cline_mcp_settings.json`

```json
{
  "mcpServers": {
    "scout-mcp": {
      "command": "npx",
      "args": ["-y", "open-source-scout-mcp"],
      "env": {
        "GITHUB_TOKEN": "ghp_yourTokenHere"
      },
      "disabled": false,
      "autoApprove": ["ping", "read_file", "get_session_info", "list_worktrees"]
    }
  }
}
```

### Windsurf (Codeium) & Antigravity

- **Windsurf (macOS/Linux):** `~/.codeium/windsurf/mcp_config.json`
- **Windsurf (Windows):** `%USERPROFILE%\.codeium\windsurf\mcp_config.json`
- **Antigravity:** `~/.gemini/config/mcp_config.json`

Merge the universal `mcpServers` block above and restart your editor.

### Running from a local source build

If you cloned `Rahul-pamula/gitpick` locally, build `packages/scout-mcp` and point your client at its compiled entry point:

```bash
npm --prefix packages/scout-mcp run build
```

```json
{
  "mcpServers": {
    "open-source-scout": {
      "command": "node",
      "args": ["/absolute/path/to/gitpick/packages/scout-mcp/dist/index.js"],
      "env": {
        "DEBUG": "scout:*"
      }
    }
  }
}
```

## Available tools, validation, and crash recovery

Scout MCP exposes 12 tools over stdio JSON-RPC:

| Tool                   | Category      | Purpose                                                              |
| ---------------------- | ------------- | -------------------------------------------------------------------- |
| `initialize_execution` | Lifecycle     | Creates isolated Git worktree and registers `.scout-tmp/state.json`  |
| `read_file`            | File System   | Reads file contents or bounded byte ranges within the worktree       |
| `write_file`           | File System   | Creates or overwrites files strictly inside worktree bounds          |
| `edit_file`            | File System   | Applies deterministic hunk replacements with atomic rollback         |
| `run_command`          | Execution     | Runs shell commands inside the worktree with timeout & memory limits |
| `submit_for_review`    | Lifecycle     | Runs validation checks and records a clean review summary            |
| `cancel_session`       | Lifecycle     | Aborts the active session and rolls back uncommitted changes         |
| `cleanup_session`      | Lifecycle     | Removes the temporary Git worktree and cleans up session state       |
| `mark_blocked`         | Collaboration | Marks the session `BLOCKED` with structured human instructions       |
| `session_heartbeat`    | Health        | Refreshes session activity to prevent stale timeout reaping          |
| `get_session_info`     | Diagnostics   | Returns status, live diff, and recorded command evidence             |
| `list_worktrees`       | Diagnostics   | Lists active and inactive Scout worktrees                            |

- **MCP Resources:** `scout://sessions/{session_id}/status`, `scout://sessions/{session_id}/diff`, `scout://sessions/{session_id}/evidence`, and `scout://skills`.
- **Auto-detected test validation:** Checks for `npm run scout:validate` first, then falls back to `npm test` (Node), `pytest` (Python), or `cargo test` (Rust).
- **Crash recovery:** If an IDE restarts or a heartbeat lapses (`STALE`), a fresh session inspects the worktree's `git diff HEAD` and returns uncommitted changes so the assistant can resume where it left off.

## Environment variables

| Variable                 | Description                                        | Default           |
| ------------------------ | -------------------------------------------------- | ----------------- |
| `GITHUB_TOKEN`           | Optional token for remote GitHub inspection        | None              |
| `SCOUT_MAX_EXEC_TIME_MS` | Command execution timeout in milliseconds          | `300000` (5 mins) |
| `SCOUT_ALLOWED_DIR`      | Optional root directory boundary                   | Working directory |
| `SCOUT_MAX_WORKTREES`    | Maximum concurrent active worktrees (LRU eviction) | `10`              |
| `DEBUG`                  | Enable verbose logs (`scout:*` or `scout:harness`) | Inactive          |

## Keep browser and local state distinct

GitPick's browser stages (**Saved**, **Claimed**, **Assigned**, **Review**, **Merged**, **Dropped**) track your public contribution lifecycle in Supabase. The local MCP companion's states (`ACTIVE`, `BLOCKED`, `STALE`, `SUBMITTED`, `CANCELLED`) track local Git worktrees and command runs on your computer. Running Scout MCP never assigns a GitHub issue, posts a GitHub comment, or merges a pull request automatically.

For full client troubleshooting, see the [Client Setup Guide](../../packages/scout-mcp/docs/CLIENT_SETUP_GUIDE.md) and [Troubleshooting](../guides/troubleshooting.md).
