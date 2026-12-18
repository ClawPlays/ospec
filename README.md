<h1><a href="https://ospec.ai/" target="_blank" rel="noopener noreferrer">Ospec 4.1</a></h1>

<p align="center">
  <a href="https://www.npmjs.com/package/@clawplays/ospec-cli"><img src="https://img.shields.io/badge/version-v4.1.0-CB3837?style=for-the-badge&logo=npm&label=ospec" alt="Ospec v4.1.0"></a>
  <a href="https://www.npmjs.com/package/@clawplays/ospec-cli"><img src="https://img.shields.io/npm/dm/%40clawplays%2Fospec-cli?style=for-the-badge&logo=npm&label=downloads&cacheSeconds=300" alt="npm downloads"></a>
  <a href="https://github.com/clawplays/ospec/stargazers"><img src="https://img.shields.io/github/stars/clawplays/ospec?style=for-the-badge&logo=github" alt="GitHub stars"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/clawplays/ospec?style=for-the-badge&color=green" alt="License"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18%2B%20%2F%2022.5%2B-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Clients-Desktop%20%C2%B7%20Web%20%C2%B7%20iOS%20%26%20Android-2563EB?style=flat-square" alt="Desktop, Web & Mobile Clients">
  <img src="https://img.shields.io/badge/Workbench-Zero%20API%20Key%20Local--First-0F766E?style=flat-square" alt="Zero API Key Local-First">
  <img src="https://img.shields.io/badge/Memory-Team%20Vector%20%2B%20Bi--Temporal%20Hub-7C3AED?style=flat-square" alt="Team Semantic Memory Hub">
  <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux%20%7C%20Mobile-475569?style=flat-square" alt="Cross-Platform">
</p>

<p align="center">
  <strong>English</strong> |
  <a href="docs/README.zh-CN.md">简体中文</a> |
  <a href="docs/README.ja.md">日本語</a> |
  <a href="docs/README.ar.md">العربية</a>
</p>

<p align="center">
  <strong>Zero LLM API keys. Drop in any clean repo (zero <code>.md</code> pollution required), run up to 6 concurrent AI dialogs in isolated Git worktrees, share a centralized Team Semantic &amp; Bi-Temporal Memory Hub, orchestrate parallel DAG waves, resolve diffs visually, playtest live side-by-side, and control everything across Desktop, Web, and Mobile.</strong>
</p>

<p align="center">
  <a href="docs/installation.md"><strong>Installation</strong></a> |
  <a href="docs/legacy-migration.md"><strong>New Project / Existing Repo / KB Migration</strong></a> |
  <a href="docs/deployment.md"><strong>Server Deployment &amp; Team RBAC</strong></a> |
  <a href="desktop/README.md"><strong>Desktop Client</strong></a> |
  <a href="mobile/README.md"><strong>Mobile App (iOS &amp; Android)</strong></a> |
  <a href="docs/usage.md"><strong>CLI &amp; 28-Tool MCP Manual</strong></a> |
  <a href="docs/prompt-guide.md"><strong>Roles &amp; Prompt Guide</strong></a>
</p>

---

## Visual Tour

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>1. 2D Infinite DAG Canvas &amp; Parallel Wave Auto-Pilot</strong><br/>
      <img src="docs/images/01-dag-canvas.png" alt="Ospec 4.1 2D Infinite DAG Canvas" />
    </td>
    <td width="50%" valign="top">
      <strong>2. 4-Column Kanban, L1–L3 WBS Tree &amp; Multi-Dialog Dock</strong><br/>
      <img src="docs/images/02-kanban-board.png" alt="Ospec 4.1 4-Column Kanban Board" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>3. Team Semantic Memory Hub, Living KB &amp; File Explorer</strong><br/>
      <img src="docs/images/03-living-kb.png" alt="Ospec 4.1 Knowledge Base & Memory Hub" />
    </td>
    <td width="50%" valign="top">
      <strong>4. Zero-API-Key Local AI CLIs, Plugins, PATs &amp; Team RBAC</strong><br/>
      <img src="docs/images/04-local-cli-connect.png" alt="Ospec 4.1 Local CLI Connect & Team Governance" />
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <strong>5. Built-in Live Preview, A/B Dual-Branch Split &amp; Real-Time 3D/Web Playtesting</strong><br/>
      <img src="docs/images/05-kart-rider-demo.png" alt="Ospec 4.1 Built-in Live Preview & Playtesting" />
    </td>
  </tr>
</table>

---

## What Is Ospec 4.1?

**Ospec 4.1** (`@clawplays/ospec-cli`) is a local-first, zero-API-key **AI Engineering Workbench, Control-Plane Server, CLI, Native Desktop Client, and Mobile Companion** designed seamlessly for both **Solo Builders (`opc`)** and **Multi-OS Engineering Teams (`team`)**.

Instead of asking for LLM API keys or polluting your clean Git repository with mandatory Markdown boilerplate, Ospec 4.1 directly reuses the local AI coding CLIs you already have logged in (`T3 Code`, `Claude Code`, `OpenAI Codex`, `Antigravity / Gemini CLI`, `Cursor`, `OpenCode`, plus pluggable external CLIs) and organizes real engineering delivery around:

- **Adaptive Multi-View Workspace**:
  - **Left Collapsible Sidebar (`⌘/Ctrl+B`)**: Drag-and-drop or native folder picker (`⌘/Ctrl+Shift+O`) for 1-second project onboarding, Running/Attention inbox grouping, and nested per-project **multi-dialog threads** with live status indicators and unread completion badges.
  - **Center 6-Mode Main Stage (`Alt+1`–`Alt+6`)**: Switch instantly between **`Chat`** (Full-Stage Multi-Dialog Studio), **`DAG Canvas`**, **`Kanban & Task Tree`**, **`Diff Review & Gates`**, **`Live Preview`**, and **`Knowledge Base & Files`** (with per-project settings isolated under Project `⋯`).
  - **Collapsible Right AI Dock (`⌘/Ctrl+J`)**: Persistent conversation & execution dock beside DAG, Kanban, Diff, Preview, and KB views—promoting automatically to full-stage **`Chat`** when expanded or viewing 3+ split panes.
  - **Pure Global Frosted-Glass Settings Modal (`⌘/Ctrl+,`, `/` search)**: 100% project-agnostic global preferences—6 themes (`Light`, `Dark`, `Warm`, `Nord`, `Graphite`, `Forest`), 3 logo styles, editable AI roles & prompt shortcuts, CLI plugins, 4-tier security policy, LAN QR / 6-digit single-use pairing PIN, team members & PAT tokens, worktree cache pruner, and full JSON backup/restore.
- **Clean Out of the Box**: Starts with a **100% empty zero-project SQLite database** (`node:sqlite`, zero external DB setup; set `WORKBENCH_SEED_DEMO=1` only if you want sample showcase projects) and 4 built-in 5-stage industry SOP blueprints (`SaaS`, `ERP`, `Mini-App`, `Game`).

---

## 30-Second Quick Start

> **Requirements**: Node.js `>= 18` for CLI commands; Node.js `>= 22.5` to run the Web Workbench daemon (`ospec server start` / `pnpm start`, powered by native `node:sqlite`). Packaged Electron Desktop builds bundle a self-contained runtime fallback (`ELECTRON_RUN_AS_NODE=1`).

```bash
# 1. Install Ospec 4.1 globally
npm install -g @clawplays/ospec-cli

# 2. Sync managed skills (`ospec` & `ospec-workbench`) to T3 Code / Claude / Codex / Antigravity / Cursor
ospec skill install --all

# 3. Launch Ospec 4.1 Desktop (uses packaged Electron if installed, or frameless Chrome/Edge/Brave --app window)
ospec desktop

# Or start the local Web Workbench daemon directly in your browser (http://127.0.0.1:3456)
ospec server start
```

Running directly from this repository during development or self-hosting:

```bash
pnpm install
pnpm dev            # Starts Hono API + Vite Web UI concurrently
pnpm build:release  # Builds web assets + self-contained server.mjs / mcp-stdio.mjs / memory-worker.mjs
```

---

## Core Capabilities in Ospec 4.1

### 1. Multi-Dialog AI Studio & 2–6 Pane Split Grid
- **Concurrent Project Threads**: Run multiple independent conversations per project—each isolated in its own **zero-copy Git Worktree** (or in the local working copy with an automatic pre-write Git checkpoint, even in brand-new `0`-commit `git init` repositories). Supports pin, inline rename (`F2`), automatic conversation titling, unread completion badges, cross-project full-text search (`⌘/Ctrl+K`), and 1-click **Settle** to archive finished threads and reclaim idle worktrees.
- **2–6 Pane Split Grid**: Place up to **6 concurrent dialogs side-by-side** in a responsive split grid (`Ctrl/Cmd/Shift+Click` thread tabs or `+` split pane) with sequence-locked async message loading so fast thread switching never bleeds state across panes.
- **Real-Time Structured Activity Cards**: Streams JSONL thinking & tool-call steps (`thinking`, `read`, `edit`, `command`, `search`, `mcp`) for Claude Code, Codex, Antigravity/Gemini, and OpenCode alongside rendered Markdown replies, changed-file chips, collapsible raw console output, and inline `View Diff` / `Run Check` / `Merge` / `Auto-Heal` actions.
- **Self-Healing Session Continuity, Rewind, Fork & Mid-Run Steering**:
  - Native CLI `--resume` / `--fork` continuity (`Claude` `--resume`/`--fork-session`, `Codex` `exec resume`/`exec fork`, `OpenCode` `--session`/`--fork`, `Antigravity/Gemini` `--resume`).
  - **Automatic `cli_session_cwd` Self-Healing**: Tracks the exact working directory of every CLI session; if a worktree is merged/cleaned, `local_path` is rebound, permission mode toggles working directories, or a CLI reports `No conversation found`, Ospec automatically invalidates the stale session ID and seamlessly rebuilds the full context + team semantic memory.
  - **Zero-Diff Q&A Auto-Settlement**: Pure Q&A turns that verify zero Git modifications settle cleanly without leaving orphan active task leases or empty branches.
  - Hover any message turn to **Rewind & Edit** or **Fork** into a new thread (hold `Shift` to fork directly into the split grid), or use **Mid-Run Steering** to snapshot uncommitted edits and redirect a running agent in-place.
- **Rich Composer**: 3 execution modes (`Chat / Quick Change`, `DAG Waves`, `A/B Race`), `@file` path autocomplete, `/` commands (`/fix`, `/dag`, `/continue`, `/race`, `/steer`, `/check`, `/diff`, `/preview`, `/secret`, role commands, and custom prompt shortcuts), drag/drop/paste up to 6 multi-format attachments (images, code/text, PDF/DOCX/XLSX), Web Speech voice dictation, and **5 editable built-in AI roles** (`Standard`, `TDD`, `Security Audit`, `Debugger`, `Architect`) plus custom roles.

### 2. Team Backend Semantic & Bi-Temporal Memory Hub (Zero `.md` Repo Pollution) + Optional 4-Layer KB
- **Zero `.md` Repository Pollution by Default**: You do **not** need to commit `.md` knowledge files into clean business repositories. Ospec 4.1 hosts a centralized **Team Backend Semantic & Bi-Temporal Memory Hub** (`SQLite FTS5 BM25 + Local 3-Tier Content-Addressed Vector Embeddings + Double-Centered RaBitQ Quantization + 2-Hop Dependency/Pitfall Graph Co-Activation + MMR Token-Budget Packing`) directly on the workbench backend:
  - **Real-Time Team Sharing Without Server Git Clones**: Every architectural decision, bug-fix root cause (`bug_fix`), review guardrail (`review_lesson`), L0 rule (`l0_rule`), and platform knowledge doc (`knowledge_docs`, indexed immediately on create/promote/proposal approval) is shared across all teammates and AI Agents in milliseconds—even when the cloud server has no local Git checkout.
  - **Bi-Temporal Evolution (`REINFORCE` & `SUPERSEDE`)**: Automatically reinforces repeated lessons and retires outdated thresholds/polarities with full `valid_from` / `valid_until` / `superseded_by` lineage, queryable at any historical timestamp via `ospec_memory_time_travel`.
  - **Remote Symbol Push & Local Merkle Sync**: Push changed source files (`POST /api/projects/:id/memory-sync` or MCP `ospec_memory_sync_workspace`) from any remote workstation or PAT client to update the 2-hop code symbol graph, or incrementally sync local repos by `mtime + size + sha256`.
- **Optional 4-Layer Progressive `.ospec/` Repo Docs & 10-Format Non-Destructive Migration**:
  - For teams that prefer repo-versioned docs alongside the Team Memory Hub, Ospec fully supports the 4-layer `.ospec/` layout: **`L0` Always-Read (`≤ 150` lines)** → **`L1` Living Index** → **`L2` Path-Bound Slices (`affects:` + `#Lstart-Lend` + `Docs Obligations`)** → **`L3` Sleeping Archive**.
  - Run `ospec kb init` for a 1-second codebase scan, or `ospec kb migrate --apply` to non-destructively import `CLAUDE.md`, `AGENTS.md`, Cursor `.cursorrules`/`.cursor/rules/*.mdc`, `GEMINI.md`, GitHub Copilot instructions, Windsurf/Cline/Roo, OpenSpec, Spec-Kit, ADRs, and OSpec 1.x/2.x while keeping original files untouched.
- **Visual KB Tools & File Explorer**: Architecture Module Heatmap, Context Simulator, Health Audit, **AI Knowledge Proposal Review Loop**, compact symbol/import **Repo-Map**, and **Project File Explorer** (Markdown, hardened multi-sheet CSV/TSV/XLSX viewer, images, code with `⌘/Ctrl+S` editing, plus read-only remote GitHub/GitLab/Gitee/Gitea browsing).

### 3. Zero-API-Key Local AI Engines, Pluggable CLIs & Live Quota
- **Built-in Core Runners**: **Claude Code** (`claude`), **OpenAI Codex** (`codex`), and **Antigravity / Gemini CLI** (`agy` with automatic fallback to `gemini`), plus first-class **T3 Code** thread & worktree integration (`t3ThreadId` / `t3ThreadLink`).
- **Pluggable External CLI Providers**: Auto-detects installed presets on `PATH`—**OpenCode**, **Aider**, **Qwen Code**, **Kimi Code CLI**, **Block Goose**, and **Cursor Agent**—plus user-defined custom CLI plugins stored in `~/.ospec/agent-plugins.json`.
- **3-Column Model, Reasoning & Cyber Access Picker**: Live upstream model auto-sync (`codex app-server`, `claude` stream-json initialize, `agy acp`, plugin `models` commands), reasoning effort selection, Codex Cyber Access modes, favorite models bound to `Ctrl+1`–`Ctrl+9`, and custom model IDs.
- **Zero-API-Key Live Usage & Quota Probe**: Inspects local CLI session logs only (never reads API keys): exact provider rate-limit windows & credits balance for **Codex**, plus 5h / 24h / 7d token rollups for **Claude Code** and **Antigravity (`agy`)**.
- **Optional Google Flow Integration**: Zero-API-key Chrome DevTools Protocol (CDP) setup for external `google-flow-mcp` (Veo / Nano Banana image & short-drama video workflows) with 1-click MCP config sync.

### 4. 2D Infinite DAG Canvas, 4-Column Kanban, Wave Auto-Pilot & Rework Loop
- **Change × Goal Dual-Track Workflow**: Create lightweight **`Change`** tasks (`ospec plan change` / MCP `workflow_change`) for quick fixes, or compile multi-stage **`L1 → L2 → L3` `Goal`** plans from natural-language AI Spec Architect or structured Markdown (`ospec plan spec` / MCP `task_create_plan`).
- **2D Infinite Vector DAG Canvas**: Smooth pan, zoom (`0.35x–2.2x`), and mobile pinch-to-zoom canvas + Wave Grid view, critical-path highlighting, parallelism speedup ratio, floating glass HUD, and cross-task **File Collision Radar**.
- **Parallel Wave Dispatch & Wave Auto-Pilot**: Dispatch 1–6 concurrent isolated worktree runners per wave. Clean exits trigger Layer-0 evaluation; **Wave Auto-Pilot** serially merges passing non-gate branches, dispatches the next unlocked wave, performs a quota-safe single-retry auto-heal on failure, and pauses safely at `[Manual Gate]` nodes or Git conflicts.
- **Closed-Loop Gate Rejection & Rework Recovery**: When a human reviewer rejects a gate (`rejected`) or the independent evaluator returns `rework`, the task immediately becomes re-claimable by AI Agents; resubmitting (`task_submit`) automatically reopens the rejected gate back to `pending` for re-review, while dragging tasks to `Todo` or `Done` on the Kanban board cleanly releases/settles active leases and rolls up parent `L1/L2` WBS containers.

### 5. Visual Diff Studio, Unborn-Git Safety, Merge-Conflict Resolver & Evaluation
- **Unified & Side-by-Side Split Diff**: Layered review guide, per-file read checklist, surgical single-file apply/revert, branch-aware task resolution, and `Shift+Click` multi-line range annotations that dispatch targeted branch rework or promote rules into team memory.
- **Unborn (`0`-Commit) Git Repository Protection**: Newly `git init`ed repositories without an initial commit safely combine staged + working-tree diffs, clean the index on checkpoint restore, and block destructive `revert_file` data loss with an explicit `GIT_UNBORN_HEAD` guard.
- **Visual Merge-Conflict Hunk Resolver**: Inspect merge conflicts non-destructively in a sandboxed worktree, pick `Ours` / `Theirs` / `Both` or hand-edit per hunk, or trigger 1-click **AI Auto Conflict Resolution**.
- **Whitelisted Check Runner & Independent Evaluator**: Run whitelisted verification commands (`typecheck`, `test`, `lint`, `build`, `cargo`, `go test`, `pytest`), Layer-0 deterministic rule/hygiene/docs-obligation checks, and optional Layer-1 cross-model blind review (`ospec work evaluate <taskCode> --cross`).

### 6. Built-in Live Preview, A/B Dual-Branch Split & DOM Inspector
- **Single-Screen & A/B Dual-Branch Split Preview**: Preview Web apps, SaaS frontends, or 3D games inside Ospec with Desktop (`100%`), Tablet (`768px`), and Mobile (`390px`) viewports and 1-click winning-branch squash merge.
- **Managed Port Proxy & Cloud SSRF Defense**: Allocates collision-free local ports for simultaneous A/B branches; in remote/cloud mode, `preview-proxy` strictly enforces active managed preview ports to block arbitrary internal-port SSRF.
- **Visual DOM Element Inspector & Auto Error Capture**: Click any element inside the preview to send its selector, styles, and change request to the AI composer; browser console errors and build overlays are captured automatically.

### 7. 4-Tier Security Sandbox, Zero-Persistence Secrets & Repo Hygiene
- **4-Tier Execution Permission Policy**: `read_only`, `workspace_write`, `supervised_auto`, and `full_access`—mapped to native CLI sandbox/approval flags, paired with pre-write Git checkpoints, sandbox network toggle, subprocess secret env scrubbing, `.git/hooks` tamper protection, destructive shell command blocking, and remote `custom` runner blocking.
- **Zero-Persistence Ephemeral Secrets (`request_secret` / `/secret`)**: RAM-only, single-read, short-TTL secret modal scoped strictly to authorized project members (hidden from `viewer` roles and unrelated projects), supporting `secretRef` or auto-shredded `0600` temp-file delivery plus automatic raw + Base64 Basic-auth log redaction.
- **Zero-Copy Worktrees & Anti-90%-Bloat Repo Hygiene**: Symlinks/Windows junctions heavy directories (`node_modules`, `.venv`, `vendor` via `.ospec/worktree.json`) with safe teardown, Worktree cache pruner, and enforced repo hygiene (`retain-on-failure` Playwright traces/videos, WebP screenshots, `≤ 500 KB` binary cap).

---

## Desktop, Mobile (iOS / Android) & Cloud Multi-Role Team Setup

### Desktop Client ([desktop/README.md](desktop/README.md))
- Cross-platform **Electron 35** client for **macOS** (Apple Silicon & Intel `.dmg`/`.zip`), **Windows** (`.exe` NSIS & portable), and **Linux** (`.AppImage`/`.deb`/`.tar.gz`) with system tray keep-alive, login autostart, native folder picker, frameless titlebar, strict IPC sender origin verification, and **built-in native Cloud Relay pairing** (pairs directly with team servers via native `fetch`, requiring zero external CLI installation).

### Mobile & Tablet Companion ([mobile/README.md](mobile/README.md) & PWA)
- **Zero-Install Full-Screen PWA (iOS / iPadOS / Android)**: Open **Settings (`⌘/Ctrl+,`) → Sharing & Access**, enable LAN access (or connect to your team HTTPS server), and scan the QR code or enter the **6-digit single-use pairing PIN** (5-minute TTL, burn-on-first-use). Features a `100dvh` Dynamic Island–aware app shell, 5-tab bottom navigation, and pinch-to-zoom DAG canvas.
- **Native Capacitor v6 App**: Build native `.ipa` / `.apk` packages with multi-workstation bookmarks and `X-Ospec-Session` header authentication (unaffected by iOS `WKWebView` cross-origin cookie restrictions).

### Cloud Server, Docker & Multi-OS Team Governance ([docs/deployment.md](docs/deployment.md))
Deploy on any Linux VM or Docker host (**zero GPU and zero LLM API keys on the server**):

```bash
# Option A: Docker Compose (recommended for team servers)
cp .env.example .env
docker compose up -d --build

# Option B: npm global install on a Linux VM
npm install -g @clawplays/ospec-cli
ospec server start --port 3456 --db /var/lib/ospec/workbench.db
```

Pair each teammate's **macOS / Windows / Linux** workstation once via the Desktop Client (**Switch to Cloud Mode**) or CLI:

```bash
ospec connect https://ospec.your-company.com --member "<username>" --password "<password>"
```

- **Strict Per-Member Workstation Bridge Isolation**: Each member's AI CLI execution, Git operations, file tree, and IDE launching route exclusively to their own authenticated Workstation Bridge (`strictActorIsolation`, `BRIDGE_ID_CONFLICT` hijack prevention, `allowRunner` enforcement, and `WORKBENCH_WORKSPACES_ROOT` server disk boundary protection)—never falling back to another teammate's machine or leaking host files.
- **4-Role RBAC, Personal Password Isolation & Instant Revocation**:
  - Roles: `owner` (full admin), `maintainer` (projects, gates, merges, templates, KB promotion, proposal review, webhooks), `member` (plan, claim, run AI, submit, self-service password), and `viewer` (strict read-only).
  - Once an account sets a personal password, the shared initial `teamPassword` can no longer log into that account; `maintainer` cannot modify `owner` accounts.
  - Visual **PAT Management** (`rd_pat_...`) in Settings → Members & Access supports scoped project tokens; disabling, deleting, or demoting an account to `viewer` **immediately** evicts active sessions, disconnects Workstation Bridges, and revokes/strips write-scoped PATs.

---

## Onboard Any Project (GUI or CLI)

> Full step-by-step guide: **[New Project Setup, Existing Repo Onboarding & KB Migration](docs/legacy-migration.md)**

- **GUI (Zero Commands)**: Drag and drop any project folder onto the Left Sidebar, or press `⌘/Ctrl+Shift+O` (`+ → Open Local Folder`). Works out of the box with zero `.md` files!
- **CLI**:
  ```bash
  # 1. Brand-new project
  ospec init . --name "My App" --industry saas --workbench http://127.0.0.1:3456

  # 2. Existing local repo (keep repo 100% clean using Team Backend Memory Hub, or optionally scan .ospec/ 4-layer KB)
  ospec connect http://127.0.0.1:3456 --name "Core Service" --industry erp
  ospec kb init                  # Optional: generate repo-local .ospec/ L0-L2 docs in 1 second

  # 3. Remote Git repo (auto-detects system proxy, clones & binds)
  ospec clone <git-url> ./target-dir --industry saas

  # 4. Non-destructive migration from CLAUDE.md / AGENTS.md / Cursor .mdc / GEMINI.md / OpenSpec / Spec-Kit / ADRs
  ospec kb migrate --apply
  ```

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `⌘/Ctrl + K` | Global Command Palette & Cross-Project Thread Full-Text Search |
| `⌘/Ctrl + ,` | Toggle Global Floating Settings Modal (`/` inside modal focuses search) |
| `⌘/Ctrl + B` | Collapse / Expand Left Sidebar |
| `⌘/Ctrl + J` | Toggle Right AI Dock (when not in full-stage `Chat` view) |
| `⌘/Ctrl + Shift + N` | New AI Dialog Thread in active project |
| `⌘/Ctrl + Shift + O` | Pick Local Folder for zero-command onboarding |
| `Alt + 1` – `Alt + 6` | Switch Project Views: `1` Chat · `2` DAG · `3` Kanban · `4` Diff · `5` Preview · `6` KB |
| `Ctrl + 1` – `Ctrl + 9` | Quick-switch Favorite Models #1–#9 |
| `F2` | Rename active AI dialog thread |

---

## CLI & 28-Tool MCP Quick Reference

> Complete reference: **[CLI, 28-Tool MCP & Gateway Reference Manual](docs/usage.md)**

| Goal | Command |
| :--- | :--- |
| Launch Desktop Client (Local ⇄ Cloud dual-mode) | `ospec desktop [start\|status\|config]` (`--cloud <url>`) |
| Start / check / stop / view logs of Workbench daemon | `ospec server start\|status\|stop\|logs` |
| Initialize a new Ospec 4.1 project | `ospec init [dir] --name "<name>" --industry <game\|saas\|erp\|miniapp>` |
| Connect & bind current repo (alias `ospec bind`) | `ospec connect [url] [--member <user> --password <pass>]` |
| Clone a Git repo (auto-proxy) & bind project | `ospec clone <git-url> [dir] [--branch <branch>]` |
| Inspect project binding, KB coverage & bridge status | `ospec status [--json]` |
| Sync managed skills (`ospec`, `ospec-workbench`) | `ospec skill install --all` / `ospec skill status --all` |
| Bootstrap, migrate, audit, locate or update 4-layer KB | `ospec kb init\|migrate\|list\|index\|audit\|locate\|read\|write\|promote` |
| Plan Changes, Spec-to-DAG Goals, waves & L3 archives | `ospec plan change\|spec\|stage\|task\|batch\|waves\|artifacts\|archive` |
| Claim tasks, check collision radar, submit & evaluate | `ospec work list\|next\|claim\|packet\|heartbeat\|done\|release\|block\|evaluate\|handoff\|radar` |
| Manage Personal Workstation Bridge daemon | `ospec bridge start\|status\|stop` |
| Start zero-config Stdio MCP proxy | `ospec mcp` |

**Built-in Zero-Dependency MCP Server (`ospec mcp` / `POST /mcp`) — 28 Workbench Tools**:
- **Planning, Dual-Track & DAG Waves (6)**: `project_bind_or_create`, `stage_create`, `task_create_plan`, `workflow_change`, `wave_plan`, `collision_radar`
- **Progressive Context & Proposals (6)**: `project_list`, `project_brief`, `knowledge_search`, `knowledge_locate`, `knowledge_get`, `doc_propose`
- **Task Lease Execution & Evaluation (9)**: `task_list`, `task_claim`, `task_claim_next`, `task_get_packet`, `task_heartbeat`, `task_submit`, `task_release`, `task_report_blocker`, `task_evaluate`
- **Zero-Persistence Ephemeral Security (1)**: `request_secret`
- **Team Backend Semantic & Bi-Temporal Memory Hub (6)**: `ospec_memory_search`, `ospec_memory_record_lesson`, `ospec_memory_distill_task`, `ospec_memory_time_travel`, `ospec_memory_sync_workspace`, `ospec_memory_health`

---

## License

MIT © [Ospec Contributors](LICENSE)
