<h1><a href="https://ospec.ai/" target="_blank" rel="noopener noreferrer">Ospec 4.1</a></h1>

<p align="center">
  <a href="https://www.npmjs.com/package/@clawplays/ospec-cli"><img src="https://img.shields.io/badge/version-v4.1.0-CB3837?style=for-the-badge&logo=npm&label=ospec" alt="Ospec v4.1.0"></a>
  <a href="https://www.npmjs.com/package/@clawplays/ospec-cli"><img src="https://img.shields.io/npm/dm/%40clawplays%2Fospec-cli?style=for-the-badge&logo=npm&label=downloads&cacheSeconds=300" alt="npm downloads"></a>
  <a href="https://github.com/clawplays/ospec/stargazers"><img src="https://img.shields.io/github/stars/clawplays/ospec?style=for-the-badge&logo=github" alt="GitHub stars"></a>
  <a href="../LICENSE"><img src="https://img.shields.io/github/license/clawplays/ospec?style=for-the-badge&color=green" alt="License"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18%2B%20%2F%2022.5%2B-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/多端形态-桌面客户端%20%C2%B7%20Web%20%C2%B7%20iOS%20%26%20Android-2563EB?style=flat-square" alt="多端形态">
  <img src="https://img.shields.io/badge/工作台-免填%20API%20Key%20本机直连-0F766E?style=flat-square" alt="免填 API Key 本机直连">
  <img src="https://img.shields.io/badge/记忆中枢-团队向量%20%2B%20双时态防坑图谱-7C3AED?style=flat-square" alt="团队语义记忆中枢">
  <img src="https://img.shields.io/badge/平台-macOS%20%7C%20Windows%20%7C%20Linux%20%7C%20Mobile-475569?style=flat-square" alt="跨平台">
</p>

<p align="center">
  <a href="../README.md">English</a> |
  <strong>简体中文</strong> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.ar.md">العربية</a>
</p>

<p align="center">
  <strong>免填任何大模型 API Key —— 拖入任意干净代码仓即可秒接入（默认零 <code>.md</code> 污染业务仓库），同屏最高 6 路隔离 Git Worktree AI 对话并行开发，共享团队端集中式语义与双时态防坑记忆中枢，支持 DAG 波次自动续航、可视化 Diff 与冲突解决、内置 AB 同屏实时预览，桌面 / Web / 手机端全面掌控。</strong>
</p>

<p align="center">
  <a href="installation.zh-CN.md"><strong>安装与构建指南</strong></a> |
  <a href="legacy-migration.zh-CN.md"><strong>新开项目 / 老项目接入 / 知识库迁移</strong></a> |
  <a href="deployment.zh-CN.md"><strong>云服务器部署与团队 RBAC 协作</strong></a> |
  <a href="../desktop/README.md"><strong>桌面客户端</strong></a> |
  <a href="../mobile/README.md"><strong>手机与平板端 (iOS / Android)</strong></a> |
  <a href="usage.zh-CN.md"><strong>CLI 与 28 工具 MCP 手册</strong></a> |
  <a href="prompt-guide.zh-CN.md"><strong>角色与提示词实战指南</strong></a>
</p>

---

## 实际界面总览

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>1. 2D 无限矢量 DAG 画布与波次自动续航</strong><br/>
      <img src="images/01-dag-canvas.png" alt="Ospec 4.1 2D 无限 DAG 画布" />
    </td>
    <td width="50%" valign="top">
      <strong>2. 四列拖拽看板、L1–L3 任务树与多对话指挥舱</strong><br/>
      <img src="images/02-kanban-board.png" alt="Ospec 4.1 四列看板与任务树" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>3. 团队语义记忆中枢、活知识库与项目文件浏览器</strong><br/>
      <img src="images/03-living-kb.png" alt="Ospec 4.1 团队记忆中枢与活知识库" />
    </td>
    <td width="50%" valign="top">
      <strong>4. 免 API Key 本地 CLI 直连、插件、PAT 令牌与团队 RBAC</strong><br/>
      <img src="images/04-local-cli-connect.png" alt="Ospec 4.1 本地 CLI 直连与团队权限中心" />
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <strong>5. 内置实时预览、AB 双分支左右同屏对比与 3D / Web 实机试玩</strong><br/>
      <img src="images/05-kart-rider-demo.png" alt="Ospec 4.1 内置实时预览与实机试玩" />
    </td>
  </tr>
</table>

---

## 什么是 Ospec 4.1？

**Ospec 4.1**（`@clawplays/ospec-cli`）是一套同时覆盖**个人独立开发者（`opc` 全 AI 模式）**与**跨系统多人研发团队（`team` 多角色协同模式）**的 **免 API Key、本地优先 AI 工程协同工作台、团队管控服务端、CLI、原生桌面客户端与移动端伴侣**。

无需填写任何大模型 API Key，也无需在干净业务代码仓里强行堆砌 `.md` 文档；Ospec 4.1 直接复用你电脑上已经登录好的本地 AI CLI（`T3 Code`、`Claude Code`、`OpenAI Codex`、`Antigravity / Gemini CLI`、`Cursor`、`OpenCode` 及可扩展外部 CLI 插件），围绕真实工程研发闭环提供：

- **自适应三栏 + 6 主视图工作空间**：
  - **可折叠 / 可拖拽左侧边栏（`⌘/Ctrl+B`）**：支持**文件夹直接拖入 / 原生目录选择器（`⌘/Ctrl+Shift+O`）** 1 秒立项接入、运行中/待处理智能收件箱分组，以及项目下嵌套的**多路并行 AI 对话线程树**（含实时运行绿灯与未读完成提醒）。
  - **中栏 6 大项目主视图（`Alt+1`–`Alt+6`）**：一键切换 **「对话」**（全舞台 2–6 窗多路 AI 对话工作室）、**「画布」**（2D 无限 DAG 画布）、**「看板」**（四列看板 + L1–L3 列表树）、**「Diff 审查」**（Diff 工作室 + 门禁 + 风险台账）、**「实时预览」**（单屏试玩与 AB 双分支对比）与 **「知识库」**（团队记忆中枢 + 四层知识库 + 文件浏览器），项目专属配置统一收纳于右上角 `⋯` 项目设置。
  - **可折叠右侧 AI 指挥舱（`⌘/Ctrl+J`）**：在画布、看板、Diff、预览与知识库视图旁持续随行；点击展开或开启第 3 屏及以上分栏时自动升格为全舞台 **「对话」** 模式。
  - **纯全局悬浮毛玻璃设置中心（`⌘/Ctrl+,`，支持 `/` 搜索）**：严格保持全局化、不混入单项目杂项——集中管理 6 套主题皮肤（`Light` / `Dark` / `Warm` / `Nord` / `Graphite` / `Forest`）、3 套 Logo 样式、可编辑 AI 角色与快捷提示词、外部 CLI 插件、4 级安全沙盒策略、局域网二维码 / 6 位单次 PIN 手机配对、团队成员 RBAC 与 PAT 令牌签发、Worktree 缓存清理及全库 JSON 备份还原。
- **纯净开箱即用**：默认初始化 **100% 空白零项目 SQLite 数据库**（基于 Node 原生 `node:sqlite`，零外部数据库依赖；仅在显式设置 `WORKBENCH_SEED_DEMO=1` 时加载演示项目），内置 4 套 5 阶段行业 SOP 模板（`SaaS`、`ERP`、`小程序`、`游戏`）。

---

## 30 秒极速启动

> **环境要求**：CLI 命令需 Node.js `>= 18`；启动工作台服务端（`ospec server start` / `pnpm start`）需 Node.js `>= 22.5`（内置 `node:sqlite`）。打包好的独立 Electron 桌面客户端自带运行时回退（`ELECTRON_RUN_AS_NODE=1`），无需系统预装 Node 22.5+。

```bash
# 1. 全局安装 Ospec 4.1
npm install -g @clawplays/ospec-cli

# 2. 一键同步托管协同技能（ospec 与 ospec-workbench）到 T3 Code / Claude / Codex / Antigravity / Cursor
ospec skill install --all

# 3. 启动 Ospec 4.1 桌面客户端（已装 Electron 客户端直接唤起；否则自动回退 Chrome/Edge/Brave 无边框 --app 窗口）
ospec desktop

# 或直接启动本地 Web 工作台守护进程（浏览器访问 http://127.0.0.1:3456）
ospec server start
```

从本源码仓库直接开发或私有化启动：

```bash
pnpm install
pnpm dev            # 同时启动 Hono 后端 API 与 Vite 前端热更新
pnpm build:release  # 构建前端产物 + 独立打包 server.mjs / mcp-stdio.mjs / memory-worker.mjs
```

---

## Ospec 4.1 核心能力详解

### 1. 多路并行 AI 对话工作室 & 2–6 屏同屏网格
- **项目级多对话并发**：单项目内同时开启多条持久化独立对话，每条对话可选择在独立的 **零拷贝 Git Worktree** 中执行，或在当前主目录中执行并自动创建前置 Git 安全快照（完美兼容刚 `git init` 尚未首次提交的 **0 提交新仓库**）。支持置顶、自动智能命名、双击/`F2` 重命名、后台未读完成提醒、跨项目全文搜索（`⌘/Ctrl+K`），以及一键 **「整理」** 归档已完成对话并物理回收闲置 Worktree。
- **2–6 屏同屏网格**：支持将 **最多 6 条对话同屏并排展示**（`Ctrl/Cmd/Shift+点击` 对话标签或点 `+ 加屏`），内置独立窗格 `key` 与异步请求序号锁，高频切换线程绝不串流消息。
- **实时结构化 JSONL 思维与工具活动流**：实时解析并渲染 `Claude Code`、`Codex`、`Antigravity / Gemini` 与 `OpenCode` 的思考与工具调用卡片（`thinking` / `read` / `edit` / `command` / `search` / `mcp`）、Markdown 回复、改动文件芯片与可折叠终端日志，支持卡片内一键 `查看 Diff` / `实跑校验` / `合入主分支` / `自愈重试`。
- **跨目录会话自愈续接、回溯、分叉与中途插话纠偏**：
  - 原生复用各 CLI 会话连续性（`Claude` `--resume`/`--fork-session`、`Codex` `exec resume`/`exec fork`、`OpenCode` `--session`/`--fork`、`Antigravity/Gemini` `--resume`）。
  - **`cli_session_cwd` 跨目录自愈**：自动记录每次 CLI 会话的真实工作目录；当 Worktree 合并销毁、项目重绑 `local_path`、切换权限模式改变目录或 CLI 提示 `No conversation found` 时，自动作废失效会话 ID 并无缝重建完整上下文与团队语义记忆。
  - **纯问答 `0-diff` 自动收口**：经 Git 校验无任何文件修改的纯架构问答轮次自动完结关联 `task_runs` 租约并汇总进度，不留僵尸占用。
  - 悬停任意历史轮次可 **「编辑重发（回溯）」** 或 **「从此轮分叉」**（按住 `Shift` 直接分叉至同屏分栏）；支持运行中 **中途插话纠偏**（自动快照未提交改动并在原分支带新指令重跑）。
- **全功能输入框**：支持 3 种执行模式（`对话 / 快改`、`拆波次 DAG`、`AB 双引擎竞速`）、`@file` 仓库文件补全、`/` 指令（`/fix` `/dag` `/continue` `/race` `/steer` `/check` `/diff` `/preview` `/secret`、角色指令及自定义快捷词）、最多 6 个多格式附件（图片、代码/文本、PDF/DOCX/XLSX）、语音听写，以及 **5 个可编辑内置 AI 角色**（标准实现、TDD 先行、安全深审、根因排障、架构契约）与自定义角色。

### 2. 团队端集中式语义与双时态记忆中枢（默认零 `.md` 污染代码仓）+ 可选四层活知识库
- **默认零 `.md` 污染业务仓库**：无需在干净业务 Git 仓库中新建或维护一堆 `.md` 文档！Ospec 4.1 在团队服务端后台内置了**集中式语义向量与双时态防坑记忆中枢**（`SQLite FTS5 BM25 + 本地三层内容寻址向量 Embedding + 双中心化 RaBitQ 量化 + 2-Hop 代码依赖/防坑图谱共激活 + MMR 去重按 Token 预算打包`）：
  - **云端无 Git 克隆也可全团队实时共享**：任何成员或 AI Agent 沉淀的架构契约（`decision`）、排障根因（`bug_fix`）、审查护栏（`review_lesson`）、红线规则（`l0_rule`）以及平台知识库文档（新建、晋升或提案审批通过时毫秒级即时建立语义索引），全团队多端与多 Agent 即刻共享生效。
  - **双时态智能演进（`REINFORCE` 强化与 `SUPERSEDE` 淘汰）**：重复踩坑自动强化权重；当架构阈值、开关极性发生变更时自动将旧记忆标记双时态退役（记录 `valid_from` / `valid_until` / `superseded_by`），并可通过 `ospec_memory_time_travel` 按任意历史时间戳回溯演进脉络。
  - **远端代码符号上推与本机增量同步**：远端成员或外部 PAT 可通过 `POST /api/projects/:id/memory-sync`（或 MCP `ospec_memory_sync_workspace`）直接上推变更源码 `{ path, content }` 构建团队 2-Hop 符号图谱；本机目录则按 `mtime + size + sha256` 毫秒级增量同步。
- **无缝兼容可选 `.ospec/` 四层渐进式仓库文档与 10 类工作流无损迁移**：
  - 若项目偏好随 Git 版本化管理文档，仍完整支持四层按需披露：**`L0` 必读层（≤ 150 行）** → **`L1` 活目录与索引** → **`L2` 按路径绑定切片（`affects:` + `#L起-止` + `Docs Obligations`）** → **`L3` 沉睡归档层**。
  - 运行 `ospec kb init` 1 秒扫描建库；运行 `ospec kb migrate --apply` 从 `CLAUDE.md`、`AGENTS.md`、Cursor `.cursorrules`/`.cursor/rules/*.mdc`、`GEMINI.md`、GitHub Copilot、Windsurf/Cline/Roo、OpenSpec、Spec-Kit、ADR 及旧版 OSpec 无损迁入，原文件 100% 保留不动。
- **可视化知识工具与文件浏览器**：内置架构热力图、按需索取模拟器、覆盖率健康审计、**AI 知识提案人工审核闭环**、紧凑符号 **Repo-Map**，以及 **项目文件浏览器**（支持 Markdown、防 OOM 加固的多 Sheet CSV/TSV/XLSX 表格、图片、代码预览与 `⌘/Ctrl+S` 原地编辑，并支持只读直连浏览 GitHub/GitLab/Gitee/Gitea 远端仓库）。

### 3. 免 API Key 本地 AI 引擎、可插拔 CLI 与实时用量配额
- **内置核心引擎**：**Claude Code**（`claude`）、**OpenAI Codex**（`codex`）、**Antigravity / Gemini CLI**（`agy`，未装时自动回退 `gemini`），并原生深度适配 **T3 Code** 线程与 Worktree 双向追踪（`t3ThreadId` / `t3ThreadLink`）。
- **可插拔外部 CLI 供应商**：自动探测本机 `PATH` 已安装的 **OpenCode**、**Aider**、**Qwen Code**、**Kimi Code CLI**、**Block Goose**、**Cursor Agent**，支持在全局设置中心自定义任意 CLI 插件（`~/.ospec/agent-plugins.json`）。
- **三栏模型、推理深度与访问权限选择器**：自动同步各引擎上游最新模型列表，支持推理深度调节、Codex Cyber Access 模式、`Ctrl+1`–`Ctrl+9` 收藏模型秒切与自定义模型 ID。
- **免 API Key 实时用量与配额探针**：纯本地读取 CLI 会话日志（零密钥接触），实时展示 **Codex** 精确配额窗口与余额，以及 **Claude Code**、**Antigravity（`agy`）** 的 5h / 24h / 7d Token 统计曲线。
- **可选 Google Flow 视觉与短剧视频集成**：通过零 API Key Chrome CDP 托管外部 `google-flow-mcp`（支持图像生成、角色一致性资产与 Veo 短视频/短剧工作流），一键同步 MCP 配置至主流客户端。

### 4. 2D 无限 DAG 画布、四列看板、波次自动续航与门禁返工闭环
- **Change × Goal 双轨拆单**：小需求发起轻量 **`Change`** 快改单（`ospec plan change` / MCP `workflow_change`）；跨模块特性通过一句话 AI 多波次拆单（Spec Architect）或结构化 Markdown（`ospec plan spec` / MCP `task_create_plan`）一键编译出 **`L1 → L2 → L3`** 任务树与 DAG 依赖。
- **2D 无限矢量 DAG 画布**：支持平滑平移、滚轮/触控板缩放（`0.35x–2.2x`）与移动端双指捏合，一键切换拓扑图 / 波次网格视图，高亮关键路径与并行加速比，内置跨任务 **文件冲突雷达**。
- **波次并发派发与波次自动续航（Wave Auto-Pilot）**：单波次支持 1–6 路 Worktree 并发执行；开启 **波次自动续航** 后自动执行 Layer-0 验收、串行加锁合入通过的非门禁分支并补位派发下一波次，失败执行配额安全的单次自愈重试，遇到 `[手动门禁]` 或 Git 冲突时安全暂停待审。
- **门禁驳回（Rejected）与 Rework 返工自动闭环**：当人工门禁点击 **「驳回」** 或独立验收判定 **`rework`** 时，任务立即对 AI Agent 重新开放领单返工；修复重提（`task_submit`）后自动将已驳回门禁重开为 `pending` 待复审；看板手动拖拽或批量流转至 `待办` / `已完成` 时自动释放或结算底层活跃租约，并向上自底向上汇总 `L1/L2` 父容器完成态。

### 5. 可视化 Diff 工作室、0 提交新仓保护、合并冲突解决器与独立验收
- **Unified / 左右分栏 Split Diff**：分层审查导览、逐文件已阅勾选、单文件精准采纳或回滚、按当前选中分支动态关联对应任务，以及 `Shift+点击` 多行代码批注（一键发回原分支返工或沉淀为团队规则）。
- **0 提交（Unborn `HEAD`）新仓库防丢代码保护**：针对刚 `git init` 尚未首次提交的仓库，自动合并展示暂存区与工作区 Diff、在恢复快照时完整清理暂存区，并拦截会导致未提交源文件被物理删除的单文件回滚（返回明确 `GIT_UNBORN_HEAD` 保护提示）。
- **可视化合并冲突解决器**：在隔离沙盒 Worktree 中无损探测冲突块，逐块选择 `采用当前 (Ours)` / `采用传入 (Theirs)` / `双方保留` 或手工编辑，亦支持一键 **AI 自动解冲突**。
- **白名单实跑校验与独立验收**：支持主干或任意隔离分支运行白名单校验命令（`typecheck` / `test` / `lint` / `build` / `cargo` / `go test` / `pytest`）、Layer-0 确定性规则/洁净度/文档义务校验及 Layer-1 异构模型独立盲审（`ospec work evaluate <任务号> --cross`）。

### 6. 内置实时预览、AB 双分支同屏对比与 DOM 可视化点选
- **单屏试玩 & AB 双分支左右同屏对比**：工作台内直接运行并预览 Web 前端、SaaS 系统或 3D 游戏，支持桌面（`100%`）/ 平板（`768px`）/ 手机（`390px`）视口切换，满意后一键 Squash 合入胜出分支。
- **防撞端口托管与云端防 SSRF 保护**：自动分配互不冲突的本地端口；团队云端访问时 `preview-proxy` 严格校验受管活跃预览端口，阻断任意内网端口探测。
- **可视化 DOM 点选改 UI & 报错自动捕获**：直接点击预览画面中的 DOM 元素即可附带选择器与样式发给 AI 修改；自动捕获控制台与编译浮层报错一键送修。

### 7. 4 级安全沙盒、零落盘单次凭据与防 90% 爆盘洁净度治理
- **4 级执行权限策略**：`read_only`、`workspace_write`、`supervised_auto`、`full_access`，映射至各 AI CLI 原生沙盒参数，配备主干写前自动快照、沙盒断网开关、子进程敏感环境变量剥离、`.git/hooks` 防篡改、高危 Shell 拦截与远程无桥接 `custom` 命令阻断。
- **零落盘单次安全凭据（`request_secret` / `/secret`）**：纯内存、单次读取、短时效阅后即焚弹窗（严格按当前项目与写权限过滤，不对 `viewer` 只读成员或无关项目广播干扰），支持 `secretRef` 内存引用或 `0600` 临时文件管道交付，并对日志中的明文与 Base64 Basic Auth 头自动脱敏。
- **零拷贝 Worktree 与仓库洁净度红线**：对 `node_modules` / `.venv` / `vendor` 建立软链/Junction（销毁前安全卸载），内置 Worktree 缓存清理器，强制执行 Playwright `retain-on-failure`、截图转 `webp` 与 `≤ 500 KB` 二进制入库红线。

---

## 桌面端、手机端（iOS / Android）与多人云端 RBAC 协作

### 桌面客户端（详见 [desktop/README.md](../desktop/README.md)）
- 基于 **Electron 35** 跨平台打包，支持 **macOS**（Apple Silicon 与 Intel `.dmg`/`.zip`）、**Windows**（`.exe` 安装包与便携版）及 **Linux**（`.AppImage`/`.deb`/`.tar.gz`），支持系统托盘驻留、开机自启、原生目录选择、严格 IPC 来源校验，以及**内置原生 `fetch` 云端配对能力**（无需额外安装外部 CLI 即可一键配对连接团队中转服务器，自由切换单机 ⇄ 云端模式）。

### 手机与平板伴侣（详见 [mobile/README.md](../mobile/README.md) 与 PWA）
- **零安装原生级全屏 PWA（iOS / iPadOS / Android）**：打开 **设置（`⌘/Ctrl+,`）→ 共享与访问**，开启局域网访问（或连接团队 HTTPS 服务器），扫码或输入 **6 位单次配对 PIN 码**（5 分钟有效、用后即焚）即可连接；采用 `100dvh` 苹果灵动岛安全区布局、底部 5 标签导航与双指捏合 DAG 画布。
- **原生 Capacitor v6 客户端工程**：通过 `mobile/` 一键构建 `.ipa` / `.apk`，支持多开发机书签切换与 `X-Ospec-Session` 原生令牌直连。

### 云服务器、Docker 与跨系统多人协作（详见 [deployment.zh-CN.md](deployment.zh-CN.md)）
部署到任意 Linux 云服务器或 Docker 宿主机（**服务器零 GPU 要求、零大模型 API Key**）：

```bash
# 方式一：Docker Compose 一键部署（推荐团队生产使用）
cp .env.example .env
docker compose up -d --build

# 方式二：Linux 云服务器 npm 全局启动
npm install -g @clawplays/ospec-cli
ospec server start --port 3456 --db /var/lib/ospec/workbench.db
```

每位团队成员在自己的 **macOS / Windows / Linux** 电脑上通过桌面客户端（切换云端模式）或命令行配对一次：

```bash
ospec connect https://ospec.your-company.com --member "<账号>" --password "<密码>"
```

- **严格的个人工作站 Bridge 隔离**：谁登录工作台，AI CLI 执行、Git 操作、文件读写与外部 IDE 唤起就严格路由到谁自己的已认证工作站 Bridge（内置 `strictActorIsolation` 防跨成员回退穿透、`BRIDGE_ID_CONFLICT` 防抢占、`allowRunner` 执行校验与 `WORKBENCH_WORKSPACES_ROOT` 服务端目录沙盒边界），Windows / macOS / Linux 混用绝不串流或泄露宿主机文件。
- **4 级团队 RBAC、个人专属密码保护与离职/降权即时断连**：
  - 4 级角色：`owner`（全权管理员）、`maintainer`（项目/门禁/合入/模板/知识晋升/提案审批/通知配置）、`member`（拆单/领单/跑 AI/提产物/自助改密）、`viewer`（纯只读观察）。
  - 成员或 `owner` 一旦设置个人专属密码，公共初始团队口令即禁止登录该账号；`maintainer` 禁止修改 `owner` 账号。
  - 设置中心内置可视化 **PAT 个人访问令牌（`rd_pat_...`）** 签发/复制/吊销面板；当成员被禁用、删除或降级为 `viewer` 时，系统**毫秒级同步清理其登录会话、踢下线活跃 Bridge 并吊销/剥离写权限 PAT**。

---

## 新老项目接入（图形化或命令行）

> 详细分步实操手册：**[新开项目、无知识库存量项目接入、零 `.md` 团队记忆与 10 类工作流迁移指南](legacy-migration.zh-CN.md)**

- **零命令图形化接入**：把任意项目文件夹直接拖入左侧边栏，或按 `⌘/Ctrl+Shift+O`（`+ → 打开本地文件夹`），干净仓库零 `.md` 文件即可直接开工并接入团队记忆中枢。
- **命令行接入**：
  ```bash
  # 1. 从 0 到 1 新开项目
  ospec init . --name "我的新项目" --industry saas --workbench http://127.0.0.1:3456

  # 2. 存量本地项目接入（默认零 .md 使用团队后台记忆中枢；也可按需 1 秒扫描生成 .ospec/ 四层文档）
  ospec connect http://127.0.0.1:3456 --name "核心业务系统" --industry erp
  ospec kb init                  # 可选：1 秒自动扫描生成本地 .ospec/ L0-L2 文档

  # 3. 远端 Git 仓库（自动识别系统代理克隆并绑定）
  ospec clone <git-url> ./目录名 --industry saas

  # 4. 从 CLAUDE.md / AGENTS.md / Cursor .mdc / GEMINI.md / OpenSpec / Spec-Kit / ADR 无损迁移
  ospec kb migrate --apply
  ```

---

## 常用快捷键

| 快捷键 | 功能 |
| :--- | :--- |
| `⌘/Ctrl + K` | 全局命令面板 & 跨项目对话全文检索 |
| `⌘/Ctrl + ,` | 打开 / 关闭纯全局悬浮设置中心（弹窗内按 `/` 聚焦搜索） |
| `⌘/Ctrl + B` | 折叠 / 展开左侧导航栏 |
| `⌘/Ctrl + J` | 展开 / 收起右侧 AI 指挥舱（非全屏 `对话` 视图时生效） |
| `⌘/Ctrl + Shift + N` | 在当前项目中新建独立 AI 对话线程 |
| `⌘/Ctrl + Shift + O` | 选择本地项目文件夹零命令接入 |
| `Alt + 1` – `Alt + 6` | 切换 6 大项目视图：`1` 对话 · `2` 画布 · `3` 看板 · `4` Diff · `5` 预览 · `6` 知识库 |
| `Ctrl + 1` – `Ctrl + 9` | 快速切换收藏模型 #1–#9 |
| `F2` | 重命名当前 AI 对话线程 |

---

## CLI 与 28 工具 MCP 命令速查

> 完整参数与接口文档：**[CLI 命令大全、28 个内置 MCP 工具与网关权限手册](usage.zh-CN.md)**

| 目标 | 命令 |
| :--- | :--- |
| 启动桌面端（支持单机 ⇄ 云端双模） | `ospec desktop [start\|status\|config]`（`--cloud <url>`） |
| 启动 / 查看 / 停止 / 查看日志（工作台守护进程） | `ospec server start\|status\|stop\|logs` |
| 初始化 Ospec 4.1 项目 | `ospec init [dir] --name "<项目名>" --industry <game\|saas\|erp\|miniapp>` |
| 连接工作台并绑定当前仓库（别名 `ospec bind`） | `ospec connect [url] [--member <账号> --password <密码>]` |
| 克隆远端 Git 仓库（自动代理）并绑定 | `ospec clone <git-url> [dir] [--branch <分支>]` |
| 查看项目绑定、知识库覆盖率与网桥状态 | `ospec status [--json]` |
| 同步托管协同技能（`ospec`、`ospec-workbench`） | `ospec skill install --all` / `ospec skill status --all` |
| 扫描、迁移、审计、切片定位或读写四层知识库 | `ospec kb init\|migrate\|list\|index\|audit\|locate\|read\|write\|promote` |
| 规划轻量 Change、Spec 拆波次、任务与 L3 归档 | `ospec plan change\|spec\|stage\|task\|batch\|waves\|artifacts\|archive` |
| 抢单、冲突雷达、进度心跳、提交、盲评与交接 | `ospec work list\|next\|claim\|packet\|heartbeat\|done\|release\|block\|evaluate\|handoff\|radar` |
| 管理个人开发机常驻桥接 | `ospec bridge start\|status\|stop` |
| 启动零配置 Stdio MCP 代理 | `ospec mcp` |

**内置零依赖 MCP 服务（`ospec mcp` / `POST /mcp`）—— 共 28 个工作台核心工具**：
- **项目握手、双轨拆单与波次雷达（6）**：`project_bind_or_create`、`stage_create`、`task_create_plan`、`workflow_change`、`wave_plan`、`collision_radar`
- **渐进式上下文与知识提案（6）**：`project_list`、`project_brief`、`knowledge_search`、`knowledge_locate`、`knowledge_get`、`doc_propose`
- **排他租约领单、执行心跳与独立验收（9）**：`task_list`、`task_claim`、`task_claim_next`、`task_get_packet`、`task_heartbeat`、`task_submit`、`task_release`、`task_report_blocker`、`task_evaluate`
- **零落盘单次安全凭据输入（1）**：`request_secret`
- **团队后台语义向量与双时态记忆中枢（6）**：`ospec_memory_search`、`ospec_memory_record_lesson`、`ospec_memory_distill_task`、`ospec_memory_time_travel`、`ospec_memory_sync_workspace`、`ospec_memory_health`

---

## 开源协议

MIT © [Ospec Contributors](../LICENSE)
