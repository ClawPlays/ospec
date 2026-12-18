# CLI Reference, 28-Tool MCP Manual & Gateway Scopes

**English** | [简体中文](usage.zh-CN.md) | [Back to Main README](../README.md)

---

## 0. Install or Upgrade to Exact Version

```bash
npm install -g @clawplays/ospec-cli@4.1.0
```

---

## 1. Ospec 4.1 CLI Command Reference

| Command Group | Subcommands & Flags | Purpose |
| :--- | :--- | :--- |
| **`ospec desktop`** | `ospec desktop [start\|status\|config] [--cloud <url>]` | Launch Desktop Client (Local ⇄ Cloud dual-mode) |
| **`ospec server`** | `ospec server start\|status\|stop\|logs [--port 3456] [--db <path>]` | Start, inspect, stop, or tail logs of the Workbench daemon |
| **`ospec init`** | `ospec init [dir] --name "<name>" --industry <game\|saas\|erp\|miniapp>` | Initialize a brand-new project with an industry SOP blueprint |
| **`ospec connect`** | `ospec connect [url] [--member <user> --password <pass>] [--name <name>]` | Bind current repo to a Workbench (alias `ospec bind`); with `--member`, authenticates against a Team Server and registers your Personal Workstation Bridge |
| **`ospec clone`** | `ospec clone <git-url> [dir] [--branch <branch>] [--industry <type>]` | Clone remote Git repo (auto-detecting system proxy) and bind project |
| **`ospec status`** | `ospec status [--json]` | Inspect project binding, KB coverage, and Workstation Bridge status |
| **`ospec skill`** | `ospec skill install\|status --all` (`install-claude\|codex\|agy\|cursor`) | Sync managed `ospec` and `ospec-workbench` skills to local AI clients |
| **`ospec kb`** | `ospec kb init\|migrate\|list\|index\|audit\|locate\|read\|write\|promote` | 1-second KB scan, 10-format non-destructive migration, L0 budget audit, and slice read/write |
| **`ospec plan`** | `ospec plan change\|spec\|stage\|task\|batch\|waves\|artifacts\|archive` | `Change × Goal` planning: quick changes, Spec-to-DAG `L1→L2→L3` compilation, wave preview, and L3 archiving |
| **`ospec work`** | `ospec work list\|next\|claim\|packet\|heartbeat\|done\|release\|block\|evaluate\|handoff\|radar` | Collision radar, priority task claiming, TaskPacket fetch, lease heartbeats, submission, blind evaluation, and cross-client handoff |
| **`ospec bridge`** | `ospec bridge start\|status\|stop` | Manage the Personal Workstation Bridge background daemon |
| **`ospec mcp`** | `ospec mcp` (or `pnpm mcp:stdio` in repo) | Start zero-config auto-reconnecting Stdio MCP proxy |

---

## 2. Built-in Zero-Dependency MCP Server (`POST /mcp` & `ospec mcp`) — All 28 Tools

Protocol version: `2024-11-05` (JSON-RPC 2.0 over Streamable HTTP `POST /mcp` and Stdio `ospec mcp`, with automatic financial field scrubbing on all external responses).

### 1. Project Handshake, Dual-Track Planning & Wave Radar (6 Tools)
- `project_bind_or_create` (`tasks:plan`) — Idempotently create or bind a project by normalized Git remote or local path.
- `stage_create` (`tasks:plan`) — Create a delivery stage and gate title.
- `task_create_plan` (`tasks:plan`) — Atomically create `L1 → L2 → L3` task trees and DAG edges from `specMarkdown` or symbolic `key/parentKey/dependsOnKeys`.
- `workflow_change` (`tasks:plan`) — Create a lightweight `Change` proposal + atomic L3 task with `affects` and verification commands.
- `wave_plan` (`tasks:read`) — Compute parallel DAG waves, critical path (CPM), speedup ratio, and ready leaf tasks.
- `collision_radar` (`tasks:read`) — Detect overlapping `fileRefs` / modified files across active tasks and unmerged branches.

### 2. Progressive Context & Knowledge Proposals (6 Tools)
- `project_list` (`tasks:read`) — List accessible projects with financial fields stripped.
- `project_brief` (`tasks:read`) — Fetch concise L1 project brief (stages, repos, active risks, KB TOC, top claimable tasks).
- `knowledge_search` (`kb:read`) — Keyword search across global and project knowledge titles/summaries.
- `knowledge_locate` (`kb:read`) — ReDoS-safe DP-glob `path`, `feature`, and keyword `q` section locator returning `#Lstart-Lend` URIs.
- `knowledge_get` (`kb:read`) — Read a specific knowledge doc or exact `lineStart..lineEnd` slice.
- `doc_propose` (`kb:propose`) — Submit a draft doc to `pending_review` (bound strictly to `token.actorId`; project-scoped PATs cannot target global scope).

### 3. Exclusive Task Leases, Gate Rework & Independent Evaluation (9 Tools)
- `task_list` (`tasks:read`) — Query tasks; `claimableOnly: true` returns dependency-ready tasks **including rejected-gate (`rejected`) and `rework` tasks ready for agent rework**.
- `task_claim` (`tasks:execute`) — Atomically acquire an exclusive task lease (protected by partial unique index `idx_task_runs_active_task`; binds `t3ThreadId`, `t3ThreadLink`, `branchName`, `worktreePath`).
- `task_claim_next` (`tasks:execute`) — Automatically claim the highest-priority (`P0 > P1 > P2`) ready leaf task and return its enriched `TaskPacket`.
- `task_get_packet` (`tasks:read`) — Fetch self-contained `TaskPacket` (acceptance criteria, WBS lineage, `allowedPaths`/`forbiddenPaths`, repo hygiene contract, required commands, and team memory hits).
- `task_heartbeat` (`tasks:execute`) — Extend lease TTL via constant-time token check and report progress, branch/worktree, disk usage, and token deltas.
- `task_submit` (`tasks:execute`) — Submit PR/deliverable, changed files, and real command evidence; moves task to `in_review` and **automatically reopens any rejected review gate back to `pending`**.
- `task_release` (`tasks:execute`) — Release active lease and return task to `todo`.
- `task_report_blocker` (`tasks:execute`) — Mark task `blocked` and auto-log a linked project risk.
- `task_evaluate` (`tasks:read`) — Run Layer-0 deterministic evaluation (contract, L0 rules, L2 `Docs Obligations`, repo hygiene) or `cross_model` blind review.

### 4. Zero-Persistence Ephemeral Secret Input (1 Tool)
- `request_secret` — Opens a RAM-only, burn-on-read secret modal on authorized project members' screens (`delivery: "secretRef"` or 60s auto-shredded `0600` temp `"file"`; project-scoped PATs must pass their authorized `projectId`).

### 5. Team Backend Semantic & Bi-Temporal Memory Hub (6 Tools)
- `ospec_memory_search` (`kb:read`) — Hybrid `SQLite FTS5 BM25 + Local 3-Tier Vectors + 2-Hop Dependency/Pitfall Graph Co-Activation + MMR Packing` within `maxTokens`.
- `ospec_memory_record_lesson` (`kb:propose`) — Persist `l0_rule`, `bug_fix`, `review_lesson`, `decision`, or `episodic_task` to the centralized Team Memory Hub (auto `REINFORCE` & bi-temporal `SUPERSEDE`, zero `.md` repo pollution).
- `ospec_memory_distill_task` (`kb:propose`) — Distill error logs and review rejections into reusable team guardrails.
- `ospec_memory_time_travel` (`kb:read`) — Query rules and superseded history active at any historical `asOfMs` timestamp.
- `ospec_memory_sync_workspace` (`kb:propose` / `tasks:execute`) — Incremental local Merkle sync or remote pushed `files: [{ path, content }]` symbol indexing (also available at `POST /api/projects/:id/memory-sync`).
- `ospec_memory_health` (`kb:read`) — Inspect active/superseded memory counts, content-addressed vector cache hits, and graph edge stats.

---

## 3. MCP Resources, Prompts & PAT Scopes

- **Resources**: `rd://workspace/brief`, `rd://project/{projectId}/brief`, `rd://task/{taskId}/packet`, `rd://kb/{docId}`
- **Prompts**: `rd-next`, `rd-start`, `rd-submit`
- **PAT Scopes (`rd_pat_...`)**: `tasks:read`, `tasks:plan`, `tasks:execute`, `kb:read`, `kb:propose`, `repos:read` (write scopes `tasks:plan`, `tasks:execute`, and `kb:propose` cannot be minted for `viewer`/`disabled` users and are dynamically stripped immediately upon role demotion).
