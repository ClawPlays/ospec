---
name: ospec-workbench
description: "Ospec 4.1 通用研发协同与任务拆单技能（适配 T3 Code / Antigravity / Codex / Claude Code / Gemini CLI / Cursor / OpenCode）：免 API Key 本机直连、团队后台集中式语义与双时态记忆中枢（默认零 .md 污染代码仓）+ 可选四层活知识库、无知识库存量项目秒接入与 10 类工作流无损迁移、Change×Goal 双轨拆单与 DAG 波次自动续航、零拷贝 Worktree、门禁返工闭环、独立验收与单次安全凭据输入。"
version: "4.1.0"
---

# Ospec 4.1 研发协同与任务拆单规范（`ospec-workbench`）

> **定位与零配置原则**：Ospec 4.1 直接调用本机已安装登录的 AI CLI（T3 Code / Antigravity / Claude Code / Codex / Gemini CLI / Cursor / OpenCode），**无需填写任何大模型 API Key，也无需在干净业务代码仓强行新建 `.md` 文档**；本机启动 Ospec 后自动完成直连凭据写入（`~/.ospec/credentials.json` 与 `~/.ospec/workbench-server.json`，默认 `http://127.0.0.1:3456`）。同时支持个人独立开发（`opc`）与跨系统多人团队多角色 RBAC + 个人工作站 Bridge 隔离协同（`team`）。

---

## 1. 新开项目、接入存量项目与跨工作流知识库迁移（第一步）

1. **检查服务与项目绑定状态**：
   ```bash
   ospec status --json
   ```
2. **新开项目（从 0 到 1 立项，含 0 提交新仓库保护）**：
   - **Ospec 4.1 桌面客户端 / 零命令图形化接入（推荐）**：运行 `ospec desktop` 打开三栏式客户端，直接将项目文件夹拖入左侧导航栏（或按 `⌘/Ctrl+Shift+O` 点选目录）即可 1 秒自动立项；即使刚执行 `git init` 尚未首次提交，也会自动启用 `GIT_UNBORN_HEAD` 保护防止单文件回滚误删源文件。
   - **单机命令行模式**：若未启动工作台先执行 `ospec server start`（默认 `http://127.0.0.1:3456`），然后：
     ```bash
     ospec init . --name "<项目名>" --industry <game|saas|erp|miniapp> --workbench http://127.0.0.1:3456
     ```
   - **多人云服务器协同模式（「谁登录工作台，就严格隔离路由到谁的电脑 Bridge」）**：
     ```bash
     ospec connect https://<团队域名或IP> --member "<账号>" --password "<个人专属密码>" --name "<项目名>" --industry <game|saas|erp|miniapp>
     ```
3. **接入现有存量项目（本地目录或远端 Git 仓库）**：
   - 本地已有代码目录：`ospec connect <工作台地址> --name "<项目名>" --industry <行业>`（或 MCP `project_bind_or_create`）；
   - 仅有远端 Git 地址：`ospec clone <git-url> [dir] --branch <分支> --industry <行业>`（自动识别本机代理克隆并绑定）；
   - **严禁搬运旧项目已完成的历史旧账**，只针对本次「新增需求 / 重构 / 缺陷修复」拆单。
4. **存量项目「完全没有知识库」处理方案（零 `.md` 团队后台记忆 或 1 秒本地建库任选）**：
   - **方案 A（推荐团队协同 · 默认零 `.md` 污染代码仓）**：直接使用团队服务端托管的集中式语义向量与双时态记忆中枢，调用 `ospec_memory_sync_workspace` 同步代码符号图谱，通过 `ospec_memory_record_lesson` / `ospec_memory_distill_task` 沉淀规则与排障经验，全员毫秒级实时共享。
   - **方案 B（随仓版本化四层文档）**：运行 `ospec kb init` 1 秒自动识别技术栈、真实构建/测试命令与源码分区，一键生成 **L0**（`rules.md`、`architecture.md`、`for-ai/routing.md`）、带 `affects:` 绑定的 **L2**（`.ospec/modules/*.md`）以及 **L1** 活目录与索引。
5. **从其他工作流无损迁移知识库（10 类格式全支持 · 原文件 100% 保留）**：
   - 若仓库已有 `CLAUDE.md` / `.claude/rules/*`、`AGENTS.md`、Cursor `.cursorrules` / `.cursor/rules/*.mdc`、`GEMINI.md` / `.agents/rules/*`、GitHub Copilot `.github/*instructions*.md`、Windsurf/Cline/Roo、`openspec/`、Spec-Kit `.specify/` & `specs/`、`docs/adr/*` 或旧版 OSpec 1.x/2.x：
     ```bash
     ospec kb migrate            # 1. 只读预览检测到的工作流与 L0/L2/L3 映射明细
     ospec kb migrate --apply    # 2. 一键无损转换落盘（长文自动分流防撑爆 L0、自动推断 affects 并重建 L1 索引）
     ospec kb audit              # 3. 确认模块覆盖率与 L0 ≤150 行预算健康度
     ```

---

## 2. 团队端集中记忆中枢与四层活知识库按需索取铁律（严禁全库倾倒）

- **团队端集中托管 + 本地双擎语义与双时态记忆中枢（Team Backend Memory Hub，默认零 `.md` 污染代码仓）**：
  Ospec 团队端后台为每个项目集中托管 `SQLite FTS5 BM25 + 本地三层内容寻址向量 Embedding + 2-Hop 依赖/防坑图谱 + 双时态演进` 记忆库（即使云端无本地 Git 克隆、无需在业务仓库建立任何 `.md` 文档，全团队多成员与多 Agent 也可实时共享经验；平台新建/晋升/审批通过的文档亦即时入库向量索引）。AI 客户端完整支持 6 大记忆 MCP 工具：
  - `ospec_memory_search`：混合 BM25 + 本地向量 + 2-Hop 图谱共激活 + MMR 去重，按 Token 预算检索团队共享防坑铁律、平台文档与代码符号；
  - `ospec_memory_record_lesson`：沉淀架构决策（`decision`）、审查护栏（`review_lesson`）、排障根因（`bug_fix`）或红线（`l0_rule`）至团队记忆中枢（自动识别重复强化 `REINFORCE` 与数值/极性突变双时态淘汰 `SUPERSEDE`）；
  - `ospec_memory_distill_task`：将已完成任务的报错特征码与审查打回意见自动蒸馏为结构化防坑护栏；
  - `ospec_memory_time_travel`：按 `asOfMs` 时间戳执行双时态时间旅行检索，还原历史架构阈值演进链；
  - `ospec_memory_sync_workspace` / `ospec_memory_health`：支持按本机 Merkle 指纹增量同步，或由远端成员传入 `files: [{ path, content }]`（对应 `POST /api/projects/:id/memory-sync`）上推变更源码构建远程 2-Hop 图谱，并巡检健康指标。
- **可选四层仓库文档按需切片（启用 `.ospec/` 时）**：
  - **L0 必读层（单篇严控 `≤ 150` 行）**：`.ospec/rules.md`、`.ospec/architecture.md`、`.ospec/for-ai/routing.md`。
  - **L1 活目录与倒排索引层**：先查 `docs/project/feature-catalog.md` 或调用 MCP `knowledge_locate` / `ospec kb locate --file <修改文件路径>`。
  - **L2 专项按需切片层**：`.ospec/modules/*.md`、`.ospec/api.md`、`.ospec/decisions.md` —— 仅按命中的 `#L起-止` 行段切片读取；**修改了绑定 `affects:` 的源码时，提交验收前必须履行 `Docs Obligations` 同步更新对应章节**。
  - **L3 沉睡归档层**：`.ospec/records/*.md`，默认 0 Token，仅在排查历史演进时加 `--include-archives` 检索。

---

## 3. `Change × Goal` 双轨规划与 `L1 → L2 → L3` 拆单规范

### 3.1 双轨选型
- **轻量 `Change`（单点修复 / 小特性 `≤ 1d`）**：调用 MCP `workflow_change` 或 CLI：
  ```bash
  ospec plan change "<变更标题>" --affects src/a.ts,src/b.ts --verify "pnpm test"
  ```
- **完整 `Goal`（跨模块新特性 / 版本冲刺）**：严禁只建 1~2 条扁平大任务，也严禁建 `0/0` 空阶段；必须按 **2~5 个清晰阶段** 与 **`L1`（主模块容器，子任务全部完成后自动自底向上汇总完成）→ `L2`（子系统 1~2d）→ `L3`（单 Worktree 原子可执行叶子坑位 0.5~1.5d，必填验收标准与真实 `fileRefs`）** 拆解。

### 3.2 四种标准拆单方式
0. **一句话 AI 多波次拆单（桌面端 / Web 画布或 API `POST /api/projects/:id/spec/architect`）**：结合仓库真实目录拓扑与自动识别的校验命令，将自然语言需求一键编译为「波次 1 契约基座 → 波次 2 互不重叠 `@files` 并发叶子任务 → 波次 3 联调测试 → 波次 4 `[手动门禁]`」Spec Markdown。
1. **结构化 Spec Markdown 一键编译（CLI 或 MCP `task_create_plan({ projectId, specMarkdown })`）**：`0 / 2 / 4 空格列表缩进` 对应 `L1 / L2 / L3`，支持 `[P0|P1|P2]`、`[1.5d]`、`[dep:序号]`、`[手动门禁]`、反引号 `` `文件路径` `` 与 `@files(...)`：
   ```bash
   ospec plan spec docs/spec.md --preview
   ospec plan spec docs/spec.md
   ospec plan waves
   ```
2. **符号键 JSON 批量原子建树（`key` / `parentKey` / `dependsOnKeys`）**：`ospec plan batch .ospec/plan-tree.json --json`。
3. **单条建阶段 / 补任务 / 回写产物**：`ospec plan stage`（或 MCP `stage_create`）、`ospec plan task`、`ospec plan artifacts`。
- **开放抢单池、手动门禁与驳回返工闭环**：任务默认不指派执行人进入抢单池；仅在核心架构定稿、计费安全边界、生产准出节点加 `--manual-gate`（`[手动门禁]`）。当门禁被人工 **`rejected`（驳回）** 或独立验收返回 **`rework`** 时，任务立即自动开放重新领单返工，修复后调用 `task_submit` 会自动将已驳回门禁重开为 `pending` 待复审。

---

## 4. 原子抢单、冲突雷达、独立验收、跨端接力与 L3 归档（28 个 MCP 工具协同）

```bash
ospec work radar                                                  # 1. 开工前检查文件冲突雷达（或 MCP collision_radar / wave_plan）
ospec work next --client <t3-code|antigravity|codex|claude-code>  # 2. 按 P0>P1>P2 自动抢占就绪或门禁打回待返工叶子任务（或 MCP task_claim_next）
ospec work packet <taskCode> --json                               # 3. 拉取含团队记忆与验收契约的 TaskPacket（或 MCP task_get_packet）
ospec work heartbeat --pct 60 --note "完成核心实现，正在跑单测"      # 4. 续租上报进度（T3 Code 需同步 t3ThreadId / t3ThreadLink / branchName / worktreePath）
ospec work done --cmd "pnpm typecheck && pnpm test" --summary "测试与契约校验均已通过"
ospec work evaluate <taskCode> [--cross]                          # 5. 生成与评估分权：红线 + Docs Obligations + 可选异构 CLI 盲审（或 MCP task_evaluate）
ospec work handoff <taskCode> --out .ospec/handoff.md             # 6. 导出跨客户端/跨成员无缝接力单 (@-handoff)
ospec work release --reason "释放回抢单池"                         # （可选）主动释放租约（或 MCP task_release）
ospec work block --reason "阻塞原因" --severity high               # （可选）上报阻塞并写入风险台账（或 MCP task_report_blocker）
ospec plan archive --track <goal|change> --title "<里程碑名>"      # 7. 结项归档（校验所有手动门禁均已批准）
```

---

## 5. 零拷贝 Worktree、仓库洁净度与单次安全凭据红线

- **零拷贝隔离 Worktree 与显式回收**：并发隔离 Worktree 自动通过软链/Junction 零拷贝共享主仓 `node_modules` / `.venv`（可由 `.ospec/worktree.json` 自定义）；合并或归档后务必先卸载软链再显式物理回收临时工作树：`git worktree remove --force <path> && git worktree prune`，严防误删主仓依赖与磁盘膨胀。
- **防 90% 测试磁盘膨胀与洁净度铁律**：
  - Playwright/E2E 强制使用 `--trace retain-on-failure --video retain-on-failure`（严禁对 PASS 用例保存录屏或 Trace），并复用宿主机共享缓存（`PNPM_STORE_PATH`、`UV_CACHE_DIR`、`PLAYWRIGHT_BROWSERS_PATH` + `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`）。
  - UI 截图统一压缩为 `webp`；严禁向 Git 提交 `playwright-report/**`、`test-results/**`、`coverage/**`、`*.webm`、`*.trace.zip`、`tmp_*`/`debug_*` 调试脚本或任何 `> 500KB` 的未授权二进制文件（`maxBinaryFileKb: 500`）。
- **单次安全凭据输入红线（对齐 T3 `request_secret`）**：当执行过程中需要用户提供账号密码、访问令牌、配对码、PIN 或 Sudo 密码时，**严禁在对话聊天框索要明文或写入仓库文件**，必须调用 MCP `request_secret` 工具（单项目级 PAT 调用时需传入所属 `projectId`）弹出 Ospec 单次安全输入卡（纯内存阅后即焚绝不落库；Sudo / CLI 命令优先使用 `delivery: "file"` 读取 60 秒自动销毁的 `0600` 临时文件管道）。
