# New Project Setup, Existing Repo Onboarding, Zero-`.md` Team Memory & KB Migration Guide

**English** | [简体中文](legacy-migration.zh-CN.md) | [Back to Main README](../README.md)

This guide covers step-by-step workflows in **Ospec 4.1** for **starting a brand-new project**, **onboarding an existing repository that has no knowledge base**, **keeping business repos 100% `.md`-free via the Team Backend Memory Hub**, and **migrating rules/specs non-destructively from 10 external AI workflows**.

---

## 1. Starting a Brand-New Project (0-to-1)

### Option A: Zero-Command GUI Onboarding (Recommended)
1. Launch `ospec desktop` (or open `http://127.0.0.1:3456`).
2. **Drag and drop your new folder directly onto the Left Sidebar**, or press `⌘/Ctrl + Shift + O` (`+ → Open Local Folder`).
3. Pick one of the 4 built-in 5-stage industry SOP blueprints (`SaaS`, `ERP`, `Mini-App`, `Game`) or start blank:
   - **Unborn (`0`-Commit) Git Repo Safety**: Even if your folder only ran `git init` with zero commits yet, Ospec safely resolves the unborn branch name, merges staged + working-tree diffs, and enforces `GIT_UNBORN_HEAD` protection so single-file reverts never accidentally delete uncommitted source files.
   - Selecting an industry template atomically creates stages, `L1 → L2 → L3` task trees, dependencies, and manual review gates.

### Option B: CLI Initialization
```bash
ospec server start

mkdir my-new-app && cd my-new-app
git init -b main
ospec init . --name "Nebula SaaS" --industry saas --workbench http://127.0.0.1:3456
```

---

## 2. Onboarding an Existing Repository (Local Folder or Remote Git)

> **Golden Rule**: When onboarding an existing codebase, **never backfill completed historical tasks**. Treat the current repo state as your baseline and only plan `Change` or `Goal` tasks for new features, refactors, or bug fixes.

### 1. Existing Local Repository
- **GUI**: Drag the folder onto the Left Sidebar—Ospec automatically detects the tech stack, package manager, and verification scripts.
- **CLI**:
  ```bash
  cd /path/to/existing-repo
  # Solo local workbench
  ospec connect http://127.0.0.1:3456 --name "Core Order Service" --industry erp

  # Or Team Cloud Server (binds your per-member local path and starts your Personal Workstation Bridge)
  ospec connect https://ospec.your-company.com --member "<username>" --password "<password>" --name "Core Order Service" --industry erp
  ```

### 2. Remote Git Repository Only
```bash
# Auto-detects system proxy, clones, and binds the project
ospec clone https://github.com/your-org/existing-repo.git ./existing-repo --branch main --industry saas
```
You can also bind a GitHub / GitLab / Gitee / Gitea URL directly in Project Settings to browse remote files read-only without a server clone.

---

## 3. What If an Existing Project Has NO Knowledge Base? (Two Modes)

Many legacy repositories have zero documentation—and many teams want to keep their Git history **100% clean without adding AI `.md` files**. Ospec 4.1 supports two complementary modes:

### Mode A: Zero-`.md` Repository Pollution — Team Backend Semantic & Bi-Temporal Memory Hub (Recommended for Teams)
You do **not** need to create any `.md` files inside your Git repository:
1. **Centralized on the Workbench Backend**: Every project gets a dedicated `SQLite FTS5 BM25 + Local 3-Tier Content-Addressed Vector Embedding + 2-Hop Symbol/Pitfall Graph + Bi-Temporal Evolution` memory store on the server.
2. **Initial Code Symbol Sync**:
   - Local / Bridged Workstation: Click Sync in the **Knowledge Base** tab or call MCP `ospec_memory_sync_workspace({ projectId })` for sub-second incremental `mtime + size + sha256` symbol indexing.
   - Remote Without Server Clone: Push changed files via `POST /api/projects/:id/memory-sync` or `ospec_memory_sync_workspace({ projectId, files: [{ path, content }] })` to populate the 2-hop symbol graph remotely.
3. **Real-Time Team Learning**:
   - Platform docs created or promoted in the UI (or approved from AI proposals) are indexed into semantic memory immediately.
   - AI Agents and teammates record architectural decisions (`decision`), root-cause fixes (`bug_fix`), review guardrails (`review_lesson`), and rules (`l0_rule`) via `ospec_memory_record_lesson` / `ospec_memory_distill_task`.
   - Repeated findings reinforce (`REINFORCE`), while changed thresholds or polarities automatically supersede older rules bi-temporally (`SUPERSEDE`), keeping your Git repo 100% `.md`-free.

### Mode B: Repo-Versioned `.ospec/` 4-Layer Progressive Knowledge Base (1-Second Scan)
If you prefer Markdown specs versioned alongside code in Git PRs:
```bash
ospec kb init
ospec kb audit
```
`ospec kb init` scans manifests (`package.json`, `Cargo.toml`, `go.mod`, `pyproject.toml`) and source modules in 1 second to generate:
- **`L0` Always-Read (`≤ 150` lines/file)**: `.ospec/rules.md`, `.ospec/architecture.md`, `.ospec/for-ai/routing.md`
- **`L1` Living Index**: `docs/project/feature-catalog.md`, `.ospec/index.json`
- **`L2` Path-Bound Module Slices**: `.ospec/modules/*.md`, `.ospec/api.md`, `.ospec/decisions.md` with `affects:` globs and automatic Layer-0 `Docs Obligations` checks
- **`L3` Sleeping Archive**: `.ospec/records/*.md` (0 default context tokens)

---

## 4. Non-Destructive Migration from 10 External Workflows

If your repo already uses rules from another AI coding tool or spec framework, **never delete or manually copy-paste them**. Ospec imports all 10 formats while leaving original files 100% untouched:

| Source Workflow | Auto-Detected Files | Migration Mapping |
| :--- | :--- | :--- |
| **Claude Code** | `CLAUDE.md`, `.claude/rules/**` | Core guardrails → `L0 rules.md`; long topics split into `L2 modules/` to protect the 150-line L0 budget |
| **OpenAI Codex / OpenCode** | `AGENTS.md` | Build/test commands & global rules → `L0`; nested folder `AGENTS.md` → `L2` with inferred `affects:` |
| **Cursor** | `.cursorrules`, `.cursor/rules/*.mdc` | Parses `.mdc` frontmatter `globs` directly into `affects:` bindings |
| **Gemini CLI / Antigravity** | `GEMINI.md`, `.agents/rules/**` | Global rules → `L0`; domain guides → `L2` |
| **GitHub Copilot** | `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md` | Maps `applyTo` path globs into `L2` slices |
| **Windsurf / Cline / Roo Code** | `.windsurfrules`, `.clinerules`, `.roo/rules/**` | Categorized into `L0` rules and `L2` module guides |
| **OpenSpec** | `openspec/project.md`, `openspec/specs/**`, `openspec/changes/**` | Architecture → `L0`; active specs → `L2`; archived changes → `L3 records/` |
| **GitHub Spec-Kit** | `.specify/**`, `specs/**` | Constitution → `L0`; feature specs → `L2` |
| **ADRs** | `docs/adr/*.md`, `doc/architecture/decisions/*.md` | Consolidated into `.ospec/decisions.md` (`L2`) & bi-temporal memory |
| **Legacy OSpec 1.x / 2.x** | Legacy `.ospec/SKILL.md`, `.ospec/docs/**` | Upgraded cleanly to Ospec 4.1 4-layer index + Team Memory Hub |

```bash
# 1. Dry-run preview (read-only)
ospec kb migrate

# 2. Apply non-destructively (original files remain untouched)
ospec kb migrate --apply

# 3. Verify L0 line budget (≤ 150 lines) and module coverage
ospec kb audit
```
