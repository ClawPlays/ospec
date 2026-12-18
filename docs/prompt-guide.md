# AI Roles, Slash Commands, Multi-Dialog Studio & Spec-to-DAG Prompt Guide

**English** | [简体中文](prompt-guide.zh-CN.md) | [Back to Main README](../README.md)

---

## 1. 5 Editable Built-in AI Execution Roles (+ Custom Roles)

Click the **Role Picker** at the bottom-left of the composer to switch execution posture per thread, or press `⌘/Ctrl + ,` (**Global Settings → AI Roles & Prompt Shortcuts**) to inspect/edit system prompts and add custom team roles:

| Built-in Role | Best For | Execution Contract |
| :--- | :--- | :--- |
| **Standard** | Everyday feature & UI/API work | Surgical, minimal-diff changes matching project conventions and strict type safety |
| **🧪 TDD First** | Billing, state machines, core algorithms | Write failing tests first (Red) → minimal passing code (Green) → clean refactor |
| **🛡️ Security Audit** | Auth, RBAC, webhooks, sandbox boundaries | Trace IDOR/RBAC bypasses, command/path/SQL injection, SSRF, secret leaks, and race conditions |
| **🔍 Debugger** | Flaky tests, race conditions, crashes | Never guess-patch; isolate root cause across the call chain first, then apply verified fix |
| **📐 Architect** | New subsystems & cross-module refactors | Freeze shared DTO/schema contracts (`shared/types.ts`, OpenAPI, SQLite schema) before parallelizing leaf tasks |

---

## 2. Composer Execution Modes & 2–6 Pane Multi-Dialog Tips

1. **Chat / Quick Change**:
   - **Isolated Worktree**: Runs in a zero-copy `ospec/...` Git worktree so up to **6 dialogs can code concurrently side-by-side** (`Ctrl/Cmd/Shift + Click` thread tabs or click `+ Split`) without touching your main working tree.
   - **Main Directory**: Edits the working copy directly after taking an automatic non-destructive `ospec-checkpoint/*` Git snapshot.
   - **Zero-Diff Q&A Auto-Settlement**: Pure architecture questions that produce zero Git changes automatically settle their run lease cleanly.
2. **DAG Waves**:
   - Describe a multi-module goal in plain language; AI Spec Architect compiles a multi-wave `L1 → L2 → L3` plan grounded in your repo's real file tree and verification scripts.
3. **A/B Race**:
   - Dispatches the same prompt to two engines/models in separate worktrees so you can compare them live in **Live Preview → A/B Split** or **Diff Review** and squash-merge the winner in one click.

---

## 3. Built-in `/` Slash Commands & `@file` References

Type `@` to fuzzy-search and anchor repository files; type `/` to trigger composer actions:

| Command | Action |
| :--- | :--- |
| `/fix <issue>` | Switch to root-cause debugging posture using captured check/preview errors |
| `/dag <goal>` | Compile a multi-stage, non-overlapping `@files` DAG wave plan from natural language |
| `/race <prompt>` | Launch dual-engine A/B worktree race on the same task |
| `/continue` | Resume and finish remaining steps on the active thread branch |
| `/steer <instruction>` | **Mid-Run Steering**: safely interrupt a running agent, snapshot uncommitted edits onto its branch, and restart immediately with your updated guidance |
| `/check` | Run whitelisted build/typecheck/test verification on the active thread branch |
| `/diff` | Jump straight to Visual Diff Studio for the active thread branch |
| `/preview` | Launch an isolated-port dev server for the active branch inside Live Preview |
| `/secret` | Open the RAM-only ephemeral secret modal to inject a one-time credential |

---

## 4. Structured Spec Markdown Syntax (`ospec plan spec` / `task_create_plan`)

Use `## Stage Title` headings plus `0 / 2 / 4` space list indentation for `L1 / L2 / L3` WBS hierarchy:

```markdown
## 1. Shared Contracts & Schema [Gate: Contract & Schema Freeze]
- [P0] [2d] RBAC & Session Security Foundation `shared/types.ts`
  - [P0] [1d] Shared DTOs & SQLite Migration `shared/types.ts`
    - [P0] [0.5d] Define `AccessRole` and `AuditEvent` contracts @files(shared/types.ts)
    - [P0] [0.5d] [dep:1] Add idempotent session & audit indexes @files(server/db/schema.ts)
    - [P0] [0.5d] [dep:2] [Manual Gate] Lead review on FK cascades & RBAC matrix @files(server/db/schema.ts)

## 2. Parallel Non-Overlapping Implementation [Gate: Zero-Defect SIT Signoff]
- [P0] [3d] Backend Auth & Frontend Settings Delivery
  - [P0] [1.5d] Auth & Instant Revocation Service
    - [P0] [1d] [dep:3] Implement personal password isolation & session eviction @files(server/services/workspace-auth.ts,server/routes/global.ts)
  - [P1] [1.5d] Visual Member & PAT Management UI
    - [P1] [1d] [dep:3] Build PAT mint/copy/revoke panel @files(src/pages/IntegrationHub.tsx)
```

- **Keep Wave Peers Non-Overlapping**: Freeze shared files in Wave 1 so Wave 2 leaf tasks touch disjoint `@files(...)` with zero merge conflicts.
- **Rejected Gates Auto-Loop**: Rejecting a `[Manual Gate]` immediately unlocks the task for AI rework; once resubmitted, the gate automatically reopens to `pending`.
- **Capture Lessons Without `.md` Clutter**: Have agents call `ospec_memory_record_lesson` to store team-wide guardrails directly in the centralized Team Backend Memory Hub.
