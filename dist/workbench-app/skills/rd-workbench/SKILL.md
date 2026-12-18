---
name: ospec-rd-workbench
description: Ospec 4.1 标准研发协同与拆单 Skill。适用于 T3 Code、Antigravity、Claude Code、Codex、Cursor、Gemini CLI 与 OpenCode，涵盖阶段与 L1→L2→L3 任务拆单规范、DAG 波次编排、团队端集中式语义与双时态记忆中枢（零 .md 污染）、原子领单与门禁返工闭环、单次安全凭据输入及防测试占盘洁净度铁律。
version: "4.1.0"
tags: ["ospec", "wbs", "dag", "lease", "team-memory", "repo-hygiene"]
---

# Ospec 4.1 研发协同与任务拆单规范 (`rd-workbench`)

> **定位与零 API Key 原则**：Ospec 4.1 统一提供多对话并行 AI 工作室、2D 无限 DAG 画布、排他任务租约（Lease）、团队端集中式语义向量与双时态记忆中枢（默认零 `.md` 污染代码仓）及验证门禁——**不存储任何大模型 API Key**，直接复用本机已登录的 AI CLI 与隔离 Git Worktree 执行，支持个人单机（`opc`）与多人多角色 RBAC + 个人工作站 Bridge 隔离协同（`team`）。

---

## 1. 阶段流水线与 L1→L2→L3 任务拆单规范（WBS & DAG Decomposition）

当需要为项目规划阶段或拆分任务时，**严禁只建几条扁平 L1 大任务应付**，必须遵循以下 5 条拆单标准：

### 1.1 阶段流水线（Stage Pipeline）设计
- 先调用 `project_brief` 读取项目现有阶段，**优先复用已有阶段**，避免产生 `0/0` 空壳阶段。
- 如需补充阶段，调用 `stage_create`（或 `ospec plan stage --name "..." --gate "..."`），按真实交付节奏划分为 2~5 个阶段，每个阶段明确设置准出门禁标题（`gateTitle`）。

### 1.2 三级拆单粒度标准（`L1 → L2 → L3`）
- **`L1`（主模块 / 里程碑容器，`2~5d`）**：对应阶段内的核心业务域或大特性（子任务全部完成后自动自底向上汇总完成）。
- **`L2`（功能子单 / 子系统，`1~2d`）**：通过 `parentKey` / `parentTaskId`（或 Spec Markdown 2 空格缩进）挂载在对应 L1 下。
- **`L3`（原子可执行坑位 / Worktree Leaf，`0.5~1.5d`）**：通过 `parentKey` / `parentTaskId`（或 4 空格缩进）挂载在 L2 下，代表**单个 AI 在独立 Git Worktree 一次即可闭环开发+自测提交**的最小单元：
  - **必填 `description`**：写清输入契约、边界约束与确定性验收命令（如 `pnpm typecheck && pnpm test`）。
  - **必填 `fileRefs`**：关联真实的相对仓库路径，同波次并发任务的 `fileRefs` 互不重叠以规避合并冲突。

### 1.3 DAG 前置依赖与并发波次（Wave Engine）
- **真依赖才连线**：仅当任务 B 确实依赖任务 A 的数据结构、接口协议或基础模块落盘时，才声明 `dependsOnKeys` / `dependsOnTaskIds`（或 `[dep:1]`）。
- **最大化同波次并发**：互不冲突的子模块保持无依赖并列，Ospec 波次引擎（`wave_plan` / `collision_radar`）自动将其编排入同一 **Wave** 并计算关键路径（CPM）。

### 1.4 开放抢单池、手动门禁与驳回返工闭环
- **默认进入抢单池**：创建任务时默认留空 `assigneeActorId`（`null`），由本地 Runner 派发或多 AI 客户端调用 `task_claim_next` 按 `P0 > P1 > P2` 原子抢单锁单。
- **审慎设置手动门禁与自动返工**：仅在核心架构定稿、计费安全边界、生产发布准出节点设置 `isHumanGate: true`（`[手动门禁]`）。当门禁被 **`rejected`（驳回）** 或 `task_evaluate` 返回 **`rework`** 时，任务自动对 Agent 重新开放认领，修复并调用 `task_submit` 后已驳回门禁自动重开为 `pending`。

### 1.5 双轨与单次原子建树（`workflow_change` / `task_create_plan`）
- **单点轻量快改（`≤ 1d`）**：直接调用 `workflow_change`（或 `ospec plan change`）。
- **跨模块完整拆单**：调用 `task_create_plan` 传入 `specMarkdown`（`## 阶段名` + `0 / 2 / 4 空格列表缩进`）或 `key` / `parentKey` / `dependsOnKeys` 数组一次性原子建树。

---

## 2. 执行边界、RBAC 与安全隔离（Control Plane Boundaries）

1. **最小权限 PAT 与角色实时联动**：外部 MCP 与网关调用携带 `Authorization: Bearer rd_pat_...`（作用域按需授予：`tasks:read`、`tasks:plan`、`tasks:execute`、`kb:read`、`kb:propose`、`repos:read`）。`viewer` 只读角色或禁用账号不可签发写 Scope，降权或吊销时后台即时剥离写权限并释放活跃租约。
2. **执行者身份归因**：领单时准确声明 `clientType`（`t3-code` / `antigravity` / `claude-code` / `codex` / `cursor` / `gemini-cli` / `opencode`）与 `modelName`。
3. **财务隔离与防注入**：网关响应默认剥离所有公司财务敏感字段（`budgetAmount`、`dailyRate`、`costEntries`）；通过 `doc_propose` 提交的知识草稿进入 `pending_review`，经 `owner` / `maintainer` 批准后即时发布并写入语义向量索引。

---

## 3. 标准任务执行闭环（Standard Execution Loop）

1. **拉取简报与冲突雷达**：调用 `project_brief(projectId)`、`wave_plan(projectId)` 与 `collision_radar(projectId)`。
2. **原子抢占任务租约**：调用 `task_claim_next`（或 `task_list(claimableOnly: true)` + `task_claim`）。**在 T3 Code 线程中必须传入** `clientType: "t3-code"`、`t3ThreadId`、`t3ThreadLink`、`branchName` 与 `worktreePath`。
3. **拉取自包含任务包**：核对 `task_get_packet(taskId)` 中的 `acceptanceCriteria`、`allowedPaths`/`forbiddenPaths` 与 `verificationContract.requiredCommands`。
4. **渐进式加载知识与团队防坑记忆（严禁全库倾倒）**：
   - 调用 `ospec_memory_search(projectId, query, targetFiles)` 检索团队后台集中式语义记忆中枢（混合 FTS5 BM25 + 本地向量 + 2-Hop 图谱共激活）；
   - 按需调用 `knowledge_locate` / `knowledge_get` 读取精确行号切片。
5. **隔离 Worktree 实现、心跳续租与单次安全凭据**：
   - 在独立分支或零拷贝 Git Worktree 中实现，定期调用 `task_heartbeat` 续租；
   - 需用户提供密码、Token、配对码或 Sudo 口令时，**严禁在聊天框索要明文**，必须调用 `request_secret`（单项目 PAT 需传 `projectId`；Sudo 场景优先用 `delivery: "file"`）。
6. **确定性验证、提交证据与独立验收**：
   - 逐条真实运行 `verificationContract.requiredCommands` 并核查仓库洁净度后，调用 `task_submit`（受阻调 `task_report_blocker`，放弃调 `task_release`），随后可调用 `task_evaluate` 执行 Layer-0 验收。
7. **经验沉淀回流（默认零 `.md` 污染代码仓）**：
   - 遇到有价值的排障根因、架构阈值变更或审查护栏时，调用 `ospec_memory_record_lesson` 或 `ospec_memory_distill_task` 直接沉淀至团队端集中双时态记忆库（跨项目长篇规范可同时调 `doc_propose`）。

---

## 4. 强制存储与仓库洁净度铁律（Mandatory Storage & Repo Hygiene Rules）

1. **Playwright / E2E 强制 `retain-on-failure`**：
   运行 E2E 测试必须配置 `--trace retain-on-failure --video retain-on-failure`，严禁对 PASS 用例保存视频或 `trace.zip`。
2. **强制复用宿主机全局共享缓存**：
   复用 `PNPM_STORE_PATH`、`UV_CACHE_DIR`（+ `UV_LINK_MODE=hardlink`）、`PLAYWRIGHT_BROWSERS_PATH` 且强制 `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`。
3. **截图强制 WebP & 严禁测试垃圾或 `> 500KB` 二进制入库**：
   UI 验收截图统一压缩为 `webp`；严禁提交 `playwright-report/**`、`test-results/**`、`coverage/**`、`*.webm`、`*.trace.zip`、`tmp_*`/`debug_*` 调试脚本，以及任何体积 `> 500KB`（`maxBinaryFileKb: 500`）的非白名单二进制文件。
4. **结算清场与 Worktree 物理回收**：
   合并或归档后先安全卸载软链/Junction，再显式物理回收临时工作树：
   ```bash
   git worktree remove --force <worktree-path> && git worktree prune
   ```

---

## 5. MCP 28 工具、资源与提示词速查（Quick Reference）

| 类型 | 名称 / URI | 用途 |
| :--- | :--- | :--- |
| **规划与波次雷达（6）** | `project_bind_or_create`、`stage_create`、`task_create_plan`、`workflow_change`、`wave_plan`、`collision_radar` | 握手建项、创建阶段、双轨拆单、DAG 波次计算与跨分支文件冲突扫描 |
| **上下文与知识提案（6）** | `project_list`、`project_brief`、`knowledge_search`、`knowledge_locate`、`knowledge_get`、`doc_propose` | 拉取 L1 简报、ReDoS 安全路径切片定位、按行精读与提报待审知识草稿 |
| **租约领单与独立验收（9）** | `task_list`、`task_claim`、`task_claim_next`、`task_get_packet`、`task_heartbeat`、`task_submit`、`task_release`、`task_report_blocker`、`task_evaluate` | 抢单池原子锁单（含门禁驳回返工单）、续租、提交证据、报阻、释放与 Layer-0 验收 |
| **单次安全凭据（1）** | `request_secret` | 弹出纯内存阅后即焚安全凭据输入卡（`secretRef` 或 `0600` 临时文件 `file`） |
| **团队语义与双时态记忆（6）** | `ospec_memory_search`、`ospec_memory_record_lesson`、`ospec_memory_distill_task`、`ospec_memory_time_travel`、`ospec_memory_sync_workspace`、`ospec_memory_health` | 混合向量+BM25+2-Hop 图谱检索、零 `.md` 沉淀双时态团队经验、时间旅行回溯与远程符号同步 |
| **Resources（4）** | `rd://workspace/brief`、`rd://project/{projectId}/brief`、`rd://task/{taskId}/packet`、`rd://kb/{docId}` | 按需读取脱敏简报、任务包与知识章节 |
| **Prompts（3）** | `rd-next`、`rd-start`、`rd-submit` | 自动抢下一单 / 按任务号开工 / 校验洁净度并提交 |
