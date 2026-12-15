---
name: ospec-workbench
description: "Ospec 4.0 通用研发协同与任务拆单技能（适配 T3 Code / Antigravity / Codex / Claude Code / Gemini CLI / Cursor / OpenCode）：本机免密钥直连、四层渐进式活知识库、无知识库存量项目扫描初始化与跨工作流无损迁移、Change×Goal 双轨拆单与 DAG 波次自动续航、零拷贝 Worktree、独立验收与单次安全凭据输入。"
version: "4.0.0"
---

# Ospec 4.0 研发协同与任务拆单规范（`ospec-workbench`）

> **定位与零配置原则**：Ospec 4.0 直接调用本机已安装登录的 AI CLI（T3 Code / Antigravity / Claude Code / Codex / Gemini CLI / Cursor / OpenCode），**无需填写任何大模型 API Key，也无需手配 Token / 复制 MCP JSON**；本机启动 Ospec 后自动完成直连凭据写入（`~/.ospec/credentials.json` 与 `~/.ospec/workbench-server.json`，默认 `http://127.0.0.1:3456`）。业务项目仅维护无密钥 `.ospec/project.json` 与四层渐进式活知识库（`L0 ~ L3`）。

---

## 1. 新开项目、接入存量项目与跨工作流知识库迁移（第一步）

1. **检查服务与项目绑定状态**：
   ```bash
   ospec status --json
   ```
2. **新开项目（从 0 到 1 立项）**：
   - **Ospec 4.0 桌面客户端 / 零命令图形化接入（推荐）**：运行 `ospec desktop` 打开三栏式客户端，直接将项目文件夹拖入左侧导航栏（或点选目录）即可 1 秒自动立项并扫描生成四层活知识库。
   - 单机命令行模式：若未启动工作台先执行 `ospec server start`（默认 `http://127.0.0.1:3456`），然后：
     ```bash
     ospec init . --name "<项目名>" --industry <game|saas|erp|miniapp> --workbench http://127.0.0.1:3456
     ```
   - 多人云服务器开发（「谁登录网页，就调用谁的电脑」· 电脑关机重启后执行任意 `ospec` 命令即静默自动唤醒桥接重连）：
     ```bash
     ospec connect https://<团队域名或IP> --member "<账号>" --password "<口令>" --name "<项目名>" --industry <game|saas|erp|miniapp>
     ospec kb init
     ```
3. **接入现有存量项目（本地目录或远端 Git 仓库）**：
   - 本地已有代码目录：`ospec connect <工作台地址> --name "<项目名>" --industry <行业>`（或 MCP `project_bind_or_create`）；
   - 仅有远端 Git 地址：`ospec clone <git-url> [dir] --branch <分支> --industry <行业>`（自动识别本机代理克隆并绑定）；
   - **严禁搬运旧项目已完成的历史旧账**，只针对本次「新增需求 / 重构 / 缺陷修复」拆单。
4. **存量项目「完全没有知识库」处理方案（1 秒达 100% 结构覆盖）**：
   - 直接运行 `ospec kb init`：自动识别技术栈、真实构建/测试命令与 `src/*`、`server/*`、`app/*` 等源码分区及导出符号，一键生成 **L0**（`rules.md`、`architecture.md`、`for-ai/routing.md`）、带 `affects:` 绑定的 **L2**（`.ospec/modules/*.md`）以及 **L1** 活目录与索引；随后阅读核心入口代码补充隐性业务红线并运行 `ospec kb index`。
5. **从其他工作流无损迁移知识库（10 类格式全支持 · 原文件 100% 保留）**：
   - 若仓库已有 `CLAUDE.md` / `.claude/rules/*`、`AGENTS.md`、Cursor `.cursorrules` / `.cursor/rules/*.mdc`、`GEMINI.md` / `.agents/rules/*`、GitHub Copilot `.github/*instructions*.md`、Windsurf/Cline/Roo、`openspec/`、Spec-Kit `.specify/` & `specs/`、`docs/adr/*` 或旧版 OSpec 1.x/2.x：
     ```bash
     ospec kb migrate            # 1. 只读预览检测到的工作流与 L0/L2/L3 映射明细
     ospec kb migrate --apply    # 2. 一键无损转换落盘（长文自动分流防撑爆 L0、自动推断 affects、补齐未覆盖模块并重建 L1 索引）
     ospec kb audit              # 3. 确认模块覆盖率与 L0 ≤150 行预算健康度
     ```

---

## 2. 四层渐进式活知识库按需索取铁律（严禁全库通读）

- **L0 必读层（单篇严控 `≤ 150` 行）**：`.ospec/rules.md`、`.ospec/architecture.md`、`.ospec/for-ai/routing.md`。
- **L1 活目录与倒排索引层**：先查 `docs/project/feature-catalog.md` 或调用 MCP `knowledge_locate` / `ospec kb locate --file <修改文件路径>`。
- **L2 专项按需切片层**：`.ospec/modules/*.md`、`.ospec/api.md`、`.ospec/decisions.md`、`docs/specs/*.md` —— 仅按命中的 `#L起-止` 行段切片读取；**修改了绑定 `affects:` 的源码时，提交验收前必须履行 `Docs Obligations` 同步更新对应章节**。
- **L3 沉睡归档层**：`.ospec/records/*.md`，默认 0 Token，仅在排查历史演进时加 `--include-archives` 检索。

---

## 3. `Change × Goal` 双轨规划与 `L1 → L2 → L3` 拆单规范

### 3.1 双轨选型
- **轻量 `Change`（单点修复 / 小特性 `≤ 1d`）**：调用 MCP `workflow_change` 或 CLI：
  ```bash
  ospec plan change "<变更标题>" --affects src/a.ts,src/b.ts --verify "npm test"
  ```
- **完整 `Goal`（跨模块新特性 / 版本冲刺）**：严禁只建 1~2 条扁平大任务，也严禁建 `0/0` 空阶段；必须按 **2~5 个清晰阶段** 与 **`L1`（主模块容器，子任务全部完成后自动自底向上汇总完成）→ `L2`（子系统 1~2d）→ `L3`（单 Worktree 原子可执行叶子坑位 0.5~1.5d，必填验收标准与真实 `fileRefs`）** 拆解。

### 3.2 四种标准拆单方式（含 Ospec 4.0 AI 多波次自动拆单）
0. **Ospec 4.0 一句话 AI 多波次拆单（桌面端 / Web 画布或 API `POST /api/projects/:id/spec/architect`）**：结合仓库真实文件拓扑、`.ospec/` 活知识库与自动识别的校验命令，将自然语言需求一键规划为「波次 1 契约基座 → 波次 2 互不重叠 `@files` 并发叶子任务 → 波次 3 联调测试 → 波次 4 `[手动门禁]`」结构化 Spec Markdown。
1. **结构化 Spec Markdown 一键编译（推荐，支持 CLI 或 MCP `task_create_plan({ projectId, specMarkdown })`）**：`0 / 2 / 4 空格列表缩进` 对应 `L1 / L2 / L3`，支持 `[P0|P1|P2]`、`[1.5d]`、`[dep:序号]`、`[手动门禁]`、反引号 `` `文件路径` `` 与 `@files(...)`：
   ```bash
   ospec plan spec docs/spec.md --preview
   ospec plan spec docs/spec.md
   ospec plan waves
   ```
2. **符号键 JSON 批量原子建树（`key` / `parentKey` / `dependsOnKeys`）**：`ospec plan batch .ospec/plan-tree.json --json`。
3. **单条建阶段 / 补任务 / 回写产物**：`ospec plan stage`（或 MCP `stage_create`）、`ospec plan task`、`ospec plan artifacts`。
- **开放抢单池与手动门禁红线**：任务默认不指派执行人进入抢单池；仅在核心架构/玩法定稿、计费安全边界、生产上线准出节点加 `--manual-gate`（`[手动门禁]`）；拍板放行门禁时工作台会自动校验前置依赖已完成并将关联分支原子合入主干，确保下游波次基线一致。

---

## 4. 原子抢单、冲突雷达、独立验收、跨端接力与 L3 归档

```bash
ospec work radar                                                  # 1. 开工前检查文件冲突雷达（或 MCP collision_radar / wave_plan）
ospec work next --client <t3-code|antigravity|codex|claude-code>  # 2. 按 P0>P1>P2 自动抢占非门禁就绪叶子任务（或 MCP task_claim_next）
ospec work packet <taskCode> --json                               # 3. 拉取含知识切片与验收契约的 TaskPacket（或 MCP task_get_packet）
ospec work heartbeat --pct 60 --note "完成核心实现，正在跑单测"      # 4. 续租上报进度（T3 Code 需同步 t3ThreadId / t3ThreadLink / branchName / worktreePath）
ospec work done --cmd "npx tsc --noEmit && npm test" --summary "测试与绑定 L2 文档均已同步"
ospec work evaluate <taskCode> [--cross]                          # 5. 生成与评估分权：红线 + Docs Obligations + 可选异构 CLI 盲审（或 MCP task_evaluate）
ospec work handoff <taskCode> --out .ospec/handoff.md             # 6. 导出跨客户端/跨成员无缝接力单 (@-handoff)
ospec work release --reason "释放回抢单池"                         # （可选）主动释放租约（或 MCP task_release）
ospec work block --reason "阻塞原因" --severity high               # （可选）上报阻塞并写入风险台账（或 MCP task_report_blocker）
ospec plan archive --track <goal|change> --title "<里程碑名>"      # 7. 结项归档至 L3 .ospec/records/、迁出已关闭 Change 提案并刷新 L1 活目录
```
- **Ospec 4.0 自动独立验收与波次自动续航（Wave Auto-Pilot）**：Runner 正常结算（`exitCode === 0`）后自动触发 Layer-0 独立验收（含 L0 红线与 `Docs Obligations` 校验）；开启「波次自动续航」后串行加锁合入 `pass` 非门禁分支并自动补位派发下一波次，遇到 `[手动门禁]`、`warn/rework` 或 Git 冲突时安全暂停待审。

---

## 5. 零拷贝 Worktree、仓库洁净度与单次安全凭据红线

- **零拷贝隔离 Worktree 与显式回收**：并发隔离 Worktree 自动通过软链/Junction 零拷贝共享主仓 `node_modules` / `.venv`（可由 `.ospec/worktree.json` 自定义）；合并或归档后务必先卸载软链再显式物理回收临时工作树：`git worktree remove --force <path> && git worktree prune`，严防误删主仓依赖与磁盘膨胀。
- **防 90% 测试磁盘膨胀与洁净度铁律**：
  - Playwright/E2E 强制使用 `--trace retain-on-failure --video retain-on-failure`（严禁对 PASS 用例保存录屏或 Trace），并复用宿主机共享缓存（`PNPM_STORE_PATH`、`UV_CACHE_DIR`、`PLAYWRIGHT_BROWSERS_PATH` + `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`）。
  - UI 截图统一压缩为 `webp`；严禁向 Git 提交 `playwright-report/**`、`test-results/**`、`coverage/**`、`*.webm`、`*.trace.zip`、`tmp_*`/`debug_*` 调试脚本或任何 `> 500KB` 的未授权二进制文件（`maxBinaryFileKb: 500`）。
- **单次安全凭据输入红线（对齐 T3 `request_secret`）**：当执行过程中需要用户提供账号密码、访问令牌、配对码、PIN 或 Sudo 密码时，**严禁在对话聊天框索要明文或写入仓库文件**，必须调用 MCP `request_secret` 工具弹出 Ospec 单次安全输入卡（纯内存阅后即焚绝不落库；Sudo / CLI 命令优先使用 `delivery: "file"` 读取 60 秒自动销毁的 `0600` 临时文件管道）。
