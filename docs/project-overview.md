# Project Overview & Architecture

**English** | [中文](project-overview.zh-CN.md)

## What is Ospec?

**Ospec** (`@clawplays/ospec-cli`, command `ospec`) is a **Spec-Driven AI R&D Collaboration Framework & Local-First Visual Workbench** built for engineering teams and AI-orchestrated studios. It combines three tightly integrated pillars:

1. **4-Layer Progressive Living Knowledge Base (`L0 Always → L1 Living Index → L2 Path-Bound Slices → L3 Sleeping Archive`)**: Bootstraps zero-KB brownfield repos in 1 second (`ospec kb init` → 100% module coverage), non-destructively migrates 10 external AI workflows (`ospec kb migrate`), cuts prompt overhead by **90%+** via `#Lstart-Lend` slice retrieval, and enforces code-to-doc sync via **`Docs Obligations`**.
2. **`Change × Goal` Dual-Track & Zero-Copy Worktree Engine**: Lightweight fixes run through `ospec plan change`; multi-module milestones compile from Spec Markdown (`ospec plan spec`) into stages, `L1 → L2 → L3` WBS trees, topological execution waves, and CPM critical paths running inside isolated Git Worktrees with zero-copy `node_modules` sharing.
3. **Cross-Platform Desktop Client & Mobile App Workbench (`ospec desktop` / `dist/workbench-app/` / `mobile/`)**: Delivers **T3-style multi-thread parallel dialogs with 2–6 pane split grids**, cross-project full-text thread search & 1-click settle, **true vector 2D Infinite Canvas DAG with Wave Auto-Pilot**, pluggable CLI Agent engines with upstream model sync, T3 4-tier execution sandbox & single-use RAM-only `request_secret` / 6-digit Pairing PINs, structured Diff Review Guides with visual merge-conflict resolution, zero-key Google Flow (Veo 3.1 / Nano Banana) video MCP, and native **Windows / macOS / Linux Desktop + Apple iOS / Android Mobile Apps**.

---

## Comparison with Existing Approaches

| Dimension | Doc-Only Spec Tools | Single-Pane / Kanban Tools | **Ospec 4.1 (Desktop + Mobile App + 4-Layer KB + Multi-Thread IDE)** |
| :--- | :--- | :--- | :--- |
| **KB Scaling (500+ Docs)** | Full-file reads bloat context | No structured living KB | **L0–L3 `#Lstart-Lend` slice retrieval (~90%+ token savings) + `Docs Obligations`** |
| **Zero-KB & Workflow Migration** | Manual authoring from scratch | None | **`ospec kb init` (1s code scan → 100% coverage) + `ospec kb migrate` (10 workflows)** |
| **Spec-to-DAG & High-Scale UI** | Flat static `tasks.md` | Manual card creation | **1-cmd Spec → Stages + L1–L3 DAG Waves + 2D Infinite Canvas + Viewport-Fitted Views** |
| **Worktree Speed & Disk Cost** | No worktree isolation | Reinstalls `node_modules` per branch | **Zero-copy symlink/junction `node_modules` (0s setup, 0 disk bloat) + Collision Radar** |
| **Review & Self-Evolution** | Manual doc edits | Diff viewer only | **Line-level Diff rework → 1-click `.ospec/rules.md` promotion + Decoupled `Evaluator`** |
| **Cloud Team Collaboration** | Local repo only | Requires server-side LLM API keys | **Zero API Keys · Per-member Personal Workstation Bridge (auto-wakes after reboot) + 4-tier RBAC** |
