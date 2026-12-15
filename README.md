<h1><a href="https://ospec.ai/" target="_blank" rel="noopener noreferrer">Ospec 4.0</a></h1>

<p align="center">
  <a href="https://www.npmjs.com/package/@clawplays/ospec-cli"><img src="https://img.shields.io/badge/version-v4.0.0-CB3837?style=for-the-badge&logo=npm&label=ospec" alt="Ospec v4.0.0"></a>
  <a href="https://www.npmjs.com/package/@clawplays/ospec-cli"><img src="https://img.shields.io/npm/dm/%40clawplays%2Fospec-cli?style=for-the-badge&logo=npm&label=downloads&cacheSeconds=300" alt="npm downloads"></a>
  <a href="https://github.com/clawplays/ospec/stargazers"><img src="https://img.shields.io/github/stars/clawplays/ospec?style=for-the-badge&logo=github" alt="GitHub stars"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/clawplays/ospec?style=for-the-badge&color=green" alt="License"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18%2B%20%2F%2022.5%2B-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Clients-Desktop%20%C2%B7%20Web%20%C2%B7%20iOS%20%26%20Android-2563EB?style=flat-square" alt="Desktop, Web & Mobile Clients">
  <img src="https://img.shields.io/badge/Workbench-Zero%20API%20Key%20Local--First-0F766E?style=flat-square" alt="Zero API Key Local-First">
  <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux%20%7C%20Mobile-475569?style=flat-square" alt="Cross-Platform">
</p>

<p align="center">
  <strong>English</strong> |
  <a href="docs/README.zh-CN.md">中文</a> |
  <a href="docs/README.ja.md">日本語</a> |
  <a href="docs/README.ar.md">العربية</a>
</p>

<p align="center">
  <strong>Zero LLM API keys. Drop in a project folder, run up to 6 concurrent AI dialogs in isolated Git worktrees, orchestrate parallel DAG waves, resolve diffs visually, playtest live side-by-side, and control everything across Desktop, Web, and Mobile.</strong>
</p>

<p align="center">
  <a href="docs/legacy-migration.md"><strong>New Project / Existing Repo / KB Migration</strong></a> |
  <a href="docs/deployment.md"><strong>Server Deployment & Team Setup</strong></a> |
  <a href="mobile/README.md"><strong>Mobile App (iOS & Android)</strong></a> |
  <a href="docs/usage.md">CLI & MCP Reference</a> |
  <a href="docs/installation.md">Installation</a> |
  <a href="docs/prompt-guide.md">Prompt Guide</a>
</p>

---

## What Is Ospec 4.0?

**Ospec 4.0** (`@clawplays/ospec-cli`) is a local-first, zero-API-key **AI Engineering Workbench, CLI, Desktop Client, and Mobile Companion** for solo builders and multi-OS teams.

Instead of asking for LLM API keys or generating bloated boilerplate docs, Ospec 4.0 directly reuses the local AI coding CLIs you already have logged in (`Claude Code`, `OpenAI Codex`, `Antigravity / Gemini CLI`, plus pluggable external CLIs) and organizes real software work around:

- **Adaptive Multi-View Workspace**:
  - **Left Collapsible Sidebar (`⌘/Ctrl+B`)**: Drag-and-drop or native folder picker (`⌘/Ctrl+Shift+O`) for 1-second project onboarding, Running/Attention inbox grouping, and nested per-project **multi-dialog threads** with live status dots and unread completion badges.
  - **Center 6-Mode Main Stage (`Alt+1`–`Alt+6`)**: Switch instantly between **`Chat`** (Full-Stage Multi-Dialog Studio), **`DAG Canvas`**, **`Kanban & Task Tree`**, **`Diff Review & Gates`**, **`Live Preview`**, and **`Knowledge Base & Files`** (plus Project Settings via `⋯`).
  - **Collapsible Right AI Dock (`⌘/Ctrl+J`)**: Persistent conversation & execution dock beside DAG, Kanban, Diff, Preview, and KB views—promoting automatically to full-stage **`Chat`** when expanded or viewing 3+ split panes.
  - **Floating Frosted-Glass Settings Modal (`⌘/Ctrl+,`, `/` search)**: 6 themes (`Light`, `Dark`, `Warm`, `Nord`, `Graphite`, `Forest`), 3 logo styles, AI roles & prompt shortcuts, CLI plugins, security policy, LAN QR/PIN sharing, team RBAC, worktree cache pruner, and JSON backup/restore.
- **Clean Out of the Box**: Starts with a 100% empty zero-project SQLite database (`node:sqlite`, zero external DB setup) and 4 built-in 5-stage industry SOP templates (`SaaS`, `ERP`, `Mini-App`, `Game`).

---

## 30-Second Quick Start

> **Requirements**: Node.js `>= 18` for CLI commands; Node.js `>= 22.5` to run the local Web Workbench daemon (`ospec server start`, powered by native `node:sqlite`). Packaged Electron Desktop builds bundle a self-contained Node runtime fallback (`ELECTRON_RUN_AS_NODE=1`).

```bash
# 1. Install Ospec 4.0 globally
npm install -g @clawplays/ospec-cli

# 2. Sync managed skills (`ospec` & `ospec-workbench`) to Claude Code / Codex / Antigravity / Cursor
ospec skill install --all

# 3. Launch Ospec 4.0 Desktop (uses packaged Electron if installed, or frameless Chrome/Edge/Brave --app window)
ospec desktop

# Or start the local Web Workbench daemon directly in your browser (http://localhost:3456)
ospec server start
```

---

## Core Capabilities in Ospec 4.0

### 1. Multi-Dialog AI Studio & 2–6 Pane Split Grid
- **Concurrent Project Threads**: Run multiple independent conversations per project—each isolated in its own **zero-copy Git Worktree** (or in the local working copy with an automatic pre-write Git checkpoint). Supports pin, inline rename (`F2`), unread completion badges, cross-project full-text search (`⌘/Ctrl+K`), and 1-click **Settle** to archive finished threads and reclaim idle worktrees.
- **2–6 Pane Split Grid**: Place up to **6 concurrent dialogs side-by-side** in a responsive split grid (`Ctrl/Cmd/Shift+Click` thread tabs or `+` split pane); opening pane #3+ automatically expands into the full-stage `Chat` view.
- **Real-Time Structured Activity Cards**: Streams JSONL thinking & tool-call steps (`thinking`, `read`, `edit`, `command`, `search`, `mcp`) for Claude Code, Codex, Antigravity/Gemini, and OpenCode alongside rendered Markdown replies, changed-file chips, collapsible raw console output, and inline `View Diff` / `Run Check` / `Merge` / `Auto-Heal` actions.
- **Native Session Continuity, Rewind, Fork & Mid-Run Steering**:
  - Native CLI `--resume` / `--fork` continuity (`Claude` `--resume`/`--fork-session`, `Codex` `exec resume`/`exec fork`, `OpenCode` `--session`/`--fork`, `Antigravity/Gemini` `--resume`).
  - Hover any message turn to **Rewind & Edit** or **Fork** into a new thread (or directly into the split grid).
  - **Mid-Run Steering**: Interrupt a running agent, automatically snapshot its uncommitted worktree edits onto its `ospec/...` branch, and immediately restart on the same branch with your corrective instruction.
- **Rich Composer**: 3 execution modes (`Chat / Quick Change`, `DAG Waves`, `A/B Race`), `@file` repo path autocomplete, `/` commands (`/fix`, `/dag`, `/continue`, `/race`, `/steer`, `/check`, `/diff`, `/preview`, `/secret`, role commands, and custom prompt shortcuts), drag/drop/paste up to 6 multi-format attachments (images, code/text, PDF/DOCX/XLSX), Web Speech voice dictation, and **5 editable built-in AI roles** (`Standard`, `TDD`, `Security Audit`, `Debugger`, `Architect`) plus custom roles.

### 2. Zero-API-Key Local AI Engines, Pluggable CLIs & Live Quota
- **Built-in Core Runners**: **Claude Code** (`claude`), **OpenAI Codex** (`codex`), and **Antigravity / Gemini CLI** (`agy` with automatic fallback to `gemini`).
- **Pluggable External CLI Providers**: Auto-detects installed presets on `PATH`—**OpenCode**, **Aider**, **Qwen Code**, **Kimi Code CLI**, **Block Goose**, and **Cursor Agent**—plus user-defined custom CLI plugins stored in `~/.ospec/agent-plugins.json`.
- **3-Column Model, Reasoning & Cyber Access Picker**: Live upstream model auto-sync (`codex app-server`, `claude` stream-json initialize, `agy acp`, plugin `models` commands), reasoning effort selection, Codex Cyber Access modes, favorite models bound to `Ctrl+1`–`Ctrl+9`, and custom model IDs.
- **Zero-API-Key Live Usage & Quota Probe**: Inspects local CLI session logs only (zero API keys): exact provider rate-limit windows & credits balance for **Codex**, plus 5h / 24h / 7d token rollups for **Claude Code** and **Antigravity (`agy`)**.
- **Optional Google Flow Integration**: Zero-API-key Chrome DevTools Protocol (CDP) setup for external `google-flow-mcp` (reusing a persistent logged-in Chrome/Edge profile) with 1-click MCP config sync to Claude, Cursor, Gemini, and Codex.

### 3. 2D Infinite DAG Canvas, 4-Column Kanban & Wave Auto-Pilot
- **Change × Goal Dual-Track Workflow**: Create lightweight **`Change`** proposals (`ospec plan change`) for quick fixes, or compile multi-stage **`L1 → L2 → L3` `Goal`** plans from natural-language AI Spec Architect or structured Markdown (`ospec plan spec`).
- **2D Infinite Vector DAG Canvas**: Smooth pan, zoom (`0.35x–2.2x`), and pinch-to-zoom canvas + Wave Grid view, critical-path highlighting, parallelism ratio, floating glass HUD, and **File Collision Radar** across active tasks.
- **Parallel Wave Dispatch & Wave Auto-Pilot**: Dispatch 1–6 concurrent isolated worktree runners per wave. Clean exits trigger automatic Layer-0 rule evaluation; enabling **Wave Auto-Pilot** (session-scoped) serially merges passing non-gate branches, dispatches the next unlocked wave, performs a quota-safe single-retry auto-heal on failure, and safely pauses at `[Manual Gate]` nodes or Git conflicts.
- **4-Column Kanban & L1–L3 Tree**: Independent-scroll drag-and-drop Kanban (`Todo` / `In Progress` / `In Review` / `Done`), collapsible `L1 → L2 → L3` task tree, and task inspector drawer.

### 4. Visual Diff Studio, Merge-Conflict Resolver & Independent Evaluation
- **Unified & Side-by-Side Split Diff**: Layered review guide, per-file read checklist, surgical single-file apply/revert, and `Shift+Click` multi-line range annotations that can dispatch targeted branch rework or promote rules directly into `.ospec/rules.md`.
- **Visual Merge-Conflict Hunk Resolver**: Inspect merge conflicts non-destructively in a sandboxed worktree, pick `Ours` / `Theirs` / `Both` or hand-edit per hunk, or trigger 1-click **AI Auto Conflict Resolution**.
- **Whitelisted Check Runner & Independent Evaluator**: Run whitelisted project verification commands (`typecheck`, `test`, `lint`, `build`, `cargo`, `go test`, `pytest`) on main or any isolated branch, plus Layer-0 deterministic rule/hygiene/docs-obligation checks and optional Layer-1 cross-model blind review (`ospec work evaluate <taskCode> --cross`).
- **Git Checkpoints, PRs & External IDE Launcher**: Create and restore non-destructive Git safety checkpoints (`refs/tags/ospec-checkpoint/*`), commit/push with Conventional Commit drafts, push branches with 1-click PR compare links (GitHub / GitLab / Gitee / Gitea), and open any project or worktree directly in **Cursor**, **VS Code**, **Windsurf**, **Finder / Explorer**, or **Terminal**.

### 5. Built-in Live Preview, A/B Dual-Branch Split & DOM Inspector
- **Single-Screen & A/B Dual-Branch Split Preview**: Preview Web apps, SaaS frontends, or 3D apps inside Ospec with Desktop (`100%`), Tablet (`768px`), and Mobile (`390px`) viewports and 1-click winning-branch squash merge.
- **Multi-Worktree Isolated Dev Server Runner**: Auto-detects package managers and dev scripts, allocates collision-free ports for simultaneous A/B branches, and serves previews via a same-origin reverse proxy.
- **Visual DOM Element Inspector & Auto Error Capture**: Click any element inside the preview to send its selector, styles, and change request straight to the AI composer; browser console errors and build overlays are captured automatically for 1-click send-to-AI fixes.

### 6. 4-Layer Living Knowledge Base, Repo-Map & File Explorer
- **4-Layer Progressive Disclosure**:
  - **`L0` Always-Read** (`≤ 150` lines): `.ospec/rules.md`, `.ospec/architecture.md`, `.ospec/for-ai/routing.md`.
  - **`L1` Living Index**: `docs/project/feature-catalog.md` and `.ospec/index.json`.
  - **`L2` On-Demand Module Slices**: `.ospec/modules/*.md`, `.ospec/api.md`, `.ospec/decisions.md` bound via `affects:` globs and retrieved by exact `#Lstart-Lend` line ranges (with automatic `Docs Obligations` checks when bound code changes).
  - **`L3` Sleeping Archive**: `.ospec/records/*.md` (excluded from default prompt context unless queried with `--include-archives`).
- **1-Second Bootstrap & Non-Destructive Migration**: Drop a folder or run `ospec kb init` to scan tech stack, verification commands, and source areas; or run `ospec kb migrate --apply` to non-destructively import rules/specs from `CLAUDE.md`, `AGENTS.md`, Cursor `.cursorrules`/`.cursor/rules`, `GEMINI.md`, GitHub Copilot instructions, Windsurf/Cline/Roo, OpenSpec, Spec-Kit, and ADRs while keeping original files untouched.
- **Visual KB Tools & File Explorer**: Architecture Module Heatmap, On-Demand Context Simulator, Coverage/Health Audit, **AI Knowledge Proposal Review Loop**, Aider-inspired compact symbol/import **Repo-Map**, and **Project File Explorer** (Markdown, multi-sheet CSV/TSV/XLSX, images, code with `⌘/Ctrl+S` disk editing, plus read-only remote GitHub/GitLab/Gitee/Gitea browsing).

### 7. Security, 4-Tier Sandbox, Zero-Persistence Secrets & Automations
- **4-Tier Execution Permission Policy**: `read_only`, `workspace_write`, `supervised_auto`, and `full_access`—mapped to native CLI sandbox/approval flags, paired with optional auto-checkpoint before main-branch writes, sandbox network toggle, subprocess secret env scrubbing, `.git/hooks` tamper protection, and destructive shell command blocking.
- **Zero-Persistence Ephemeral Secrets (`request_secret` / `/secret`)**: RAM-only, single-read, short-TTL secret input modal for MCP `request_secret` tool calls, composer `/secret`, private Git `GIT_ASKPASS` / `SSH_ASKPASS`, and cloud relay pairing—with optional auto-shredded `0600` temp-file delivery and automatic log redaction.
- **Zero-Copy Worktrees & Repo Hygiene**: Symlinks/Windows junctions heavy directories (`node_modules`, `.venv`, `vendor`, customizable via `.ospec/worktree.json`) with safe junction teardown, a Worktree cache pruner in Settings, and built-in repo hygiene rules (`retain-on-failure` Playwright traces/videos, `≤ 500 KB` binary cap).
- **Project-Scoped Scheduled Automations**: Configure recurring `kb_audit`, `test_check`, or `ai_prompt` jobs inside Project Settings.

---

## Desktop, Mobile (iOS / Android) & Cloud Team Setup

### Desktop Client (`desktop/`)
- Cross-platform **Electron** builds for **macOS** (Apple Silicon & Intel `.dmg`/`.zip`), **Windows** (`.exe` NSIS & portable), and **Linux** (`.AppImage`/`.deb`/`.tar.gz`) with system tray keep-alive, login autostart, native folder picker, frameless titlebar, and Local ⇄ Cloud mode switching.
- Installing `@clawplays/ospec-cli` globally gives you `ospec desktop`, which launches an installed Electron client or seamlessly falls back to a frameless Chrome/Edge/Brave `--app` desktop window.

### Mobile & Tablet Companion (`mobile/` & PWA)
- **Zero-Install PWA (iOS / iPadOS / Android)**: Open **Settings → Sharing & Access**, enable LAN access (or use your team HTTPS server), and scan the QR code or enter the **6-digit single-use pairing PIN** (5-minute TTL, burn-on-first-use). On iOS Safari, tap Share → **Add to Home Screen** for a full-screen Dynamic Island–aware app shell with a 5-tab bottom bar and pinch-to-zoom DAG canvas.
- **Native Capacitor App**: Build native `.ipa` / `.apk` installers with multi-workstation bookmarks and `X-Ospec-Session` token auth via `mobile/` (full steps in **[mobile/README.md](mobile/README.md)**).

### Cloud Server, Docker & Mixed-OS Teams
Deploy on any Linux VM or Docker host (**zero GPU and zero LLM API keys on the server**):

```bash
# Option A: npm global install on a cloud server
npm install -g @clawplays/ospec-cli
ospec server start --port 3456 --db /var/lib/ospec/workbench.db

# Option B: Docker Compose (from this repo)
docker compose up -d --build
```

Pair each teammate's **macOS / Windows / Linux** workstation once (registers a background **Personal Workstation Bridge** with OS login autostart):

```bash
# CLI pairing (or launch `ospec desktop --cloud https://ospec.your-company.com`)
ospec connect https://ospec.your-company.com --member "<username>" --password "<password>"
```

- **Per-Member Workstation Routing**: Whoever logs in routes AI CLI execution, Git operations (diff/merge/commit/clone/push), KB/file operations, and external IDE opening directly to their own workstation—keeping OS paths isolated across mixed teams.
- **Team Governance & Webhooks**: Opt-in team login (`scrypt` passwords), 4-role RBAC (`owner` / `maintainer` / `member` / `viewer`), scoped PATs (`rd_pat_...`), IM Webhooks (Feishu, DingTalk, WeCom, Generic JSON), and Git PR Webhooks.
- Full Nginx/Caddy/systemd instructions: **[Server Deployment & Team Setup Guide](docs/deployment.md)**.

---

## Onboard Any Project (GUI or CLI)

> Full guide: **[New Project Setup, Existing Repo Onboarding & KB Migration](docs/legacy-migration.md)**

- **GUI (Zero Commands)**: Drag and drop a project folder onto the Left Sidebar, or press `⌘/Ctrl+Shift+O` (`+ → Open Local Folder`).
- **CLI**:
  ```bash
  # Brand-new project
  ospec init . --name "My App" --industry saas --workbench http://127.0.0.1:3456

  # Existing local repo (bind + 1-second 4-layer KB scan)
  ospec connect http://localhost:3456 --name "Core Service" --industry erp
  ospec kb init

  # Remote Git repo (auto-detects system proxy, clones & binds)
  ospec clone <git-url> ./target-dir --industry saas

  # Non-destructive migration from CLAUDE.md / AGENTS.md / Cursor .mdc / OpenSpec / Spec-Kit / ADRs
  ospec kb migrate --apply
  ```

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `⌘/Ctrl + K` | Global Command Palette & Cross-Project Thread Full-Text Search |
| `⌘/Ctrl + ,` | Toggle Floating Settings Modal (`/` inside modal focuses search) |
| `⌘/Ctrl + B` | Collapse / Expand Left Sidebar |
| `⌘/Ctrl + J` | Toggle Right AI Dock (when not in full-stage `Chat` view) |
| `⌘/Ctrl + Shift + N` | New AI Dialog Thread in active project |
| `⌘/Ctrl + Shift + O` | Pick Local Folder for zero-command onboarding |
| `Alt + 1` – `Alt + 6` | Switch Project Views: `1` Chat · `2` DAG · `3` Kanban · `4` Diff · `5` Preview · `6` KB |
| `Ctrl + 1` – `Ctrl + 9` | Quick-switch Favorite Models #1–#9 |
| `F2` | Rename active AI dialog thread |

---

## CLI & MCP Reference

| Goal | Command |
| :--- | :--- |
| Launch Desktop Client (local / cloud dual-mode) | `ospec desktop [start\|status\|config]` (`--cloud <url>`) |
| Start / check / stop / view logs of Workbench daemon | `ospec server start\|status\|stop\|logs` |
| Initialize a new Ospec 4.0 project | `ospec init [dir] --name "<name>" --industry <game\|saas\|erp\|miniapp>` |
| Connect & bind current repo (alias `ospec bind`) | `ospec connect [url] [--member <user> --password <pass>]` |
| Clone a Git repo (auto-proxy) & bind project | `ospec clone <git-url> [dir] [--branch <branch>]` |
| Inspect project binding, KB coverage & bridge status | `ospec status [--json]` |
| Sync managed skills (`ospec`, `ospec-workbench`) | `ospec skill install --all` / `ospec skill status --all` |
| Bootstrap, migrate, audit, locate or update 4-layer KB | `ospec kb init\|migrate\|list\|index\|audit\|locate\|read\|write\|promote` |
| Plan Changes, Spec-to-DAG Goals, waves & L3 archives | `ospec plan change\|spec\|stage\|task\|batch\|waves\|artifacts\|archive` |
| Claim tasks, check collision radar, submit & evaluate | `ospec work list\|next\|claim\|packet\|heartbeat\|done\|release\|block\|evaluate\|handoff\|radar` |
| Manage personal workstation bridge daemon | `ospec bridge start\|status\|stop` |
| Start zero-config Stdio MCP proxy | `ospec mcp` |

**Built-in MCP Server (`ospec mcp` / `POST /mcp`)**: Exposes **22 Workbench tools**—including `project_list`, `project_brief`, `knowledge_locate`, `knowledge_search`, `doc_propose`, `task_claim_next`, `task_get_packet`, `task_heartbeat`, `task_submit`, `task_create_plan`, `wave_plan`, `collision_radar`, `task_evaluate`, `workflow_change`, and interactive `request_secret`—plus 6 local CLI proxy tools.

---

## License

MIT © [Ospec Contributors](LICENSE)
