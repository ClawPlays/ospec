<h1><a href="https://ospec.ai/" target="_blank" rel="noopener noreferrer">Ospec 4.0</a></h1>

<p align="center">
  <a href="https://www.npmjs.com/package/@clawplays/ospec-cli"><img src="https://img.shields.io/badge/version-v4.0.0-CB3837?style=for-the-badge&logo=npm&label=ospec" alt="Ospec v4.0.0"></a>
  <a href="https://www.npmjs.com/package/@clawplays/ospec-cli"><img src="https://img.shields.io/npm/dm/%40clawplays%2Fospec-cli?style=for-the-badge&logo=npm&label=downloads&cacheSeconds=300" alt="npm downloads"></a>
  <a href="https://github.com/clawplays/ospec/stargazers"><img src="https://img.shields.io/github/stars/clawplays/ospec?style=for-the-badge&logo=github" alt="GitHub stars"></a>
  <a href="../LICENSE"><img src="https://img.shields.io/github/license/clawplays/ospec?style=for-the-badge&color=green" alt="License"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18%2B%20%2F%2022.5%2B-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/多端形态-桌面客户端%20%C2%B7%20Web%20%C2%B7%20iOS%20%26%20Android-2563EB?style=flat-square" alt="多端形态">
  <img src="https://img.shields.io/badge/工作台-免填%20API%20Key%20本机直连-0F766E?style=flat-square" alt="免填 API Key 本机直连">
  <img src="https://img.shields.io/badge/平台-macOS%20%7C%20Windows%20%7C%20Linux%20%7C%20Mobile-475569?style=flat-square" alt="跨平台">
</p>

<p align="center">
  <a href="../README.md">English</a> |
  <strong>中文</strong> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.ar.md">العربية</a>
</p>

<p align="center">
  <strong>免填任何大模型 API Key —— 拖入项目文件夹秒接入，同屏最高 6 路隔离 Git Worktree AI 对话并行开发，DAG 波次自动续航、可视化 Diff 与冲突解决、内置 AB 同屏实时预览，桌面 / Web / 手机端全面掌控。</strong>
</p>

<p align="center">
  <a href="legacy-migration.zh-CN.md"><strong>新项目 / 老项目接入 / 知识库迁移</strong></a> |
  <a href="deployment.zh-CN.md"><strong>服务器部署与多人协作</strong></a> |
  <a href="../mobile/README.md"><strong>手机与平板端 (iOS / Android)</strong></a> |
  <a href="usage.zh-CN.md">CLI 与 MCP 手册</a> |
  <a href="installation.zh-CN.md">安装说明</a> |
  <a href="prompt-guide.zh-CN.md">提示词指南</a>
</p>

---

## 什么是 Ospec 4.0？

**Ospec 4.0**（`@clawplays/ospec-cli`）是一套面向个人全栈开发者与跨系统多人团队的 **免 API Key、本地优先 AI 工程协同工作台、CLI、桌面客户端与移动端伴侣**。

无需填写任何大模型 API Key，也无需堆砌动辄几千行的长篇废话规范；Ospec 4.0 直接复用你电脑上已经登录好的本地 AI CLI（`Claude Code`、`OpenAI Codex`、`Antigravity / Gemini CLI` 及可扩展外部 CLI 插件），围绕真实工程研发流程提供：

- **自适应多视图工作空间**：
  - **可折叠 / 可拖拽左侧边栏（`⌘/Ctrl+B`）**：支持**文件夹直接拖入 / 原生目录选择器（`⌘/Ctrl+Shift+O`）** 1 秒立项接入、运行中/待处理智能收件箱分组，以及项目下嵌套的**多路并行 AI 对话线程树**（含实时运行绿灯与未读完成提醒）。
  - **中栏 6 大项目主视图（`Alt+1`–`Alt+6`）**：一键切换 **「对话」**（全舞台多路 AI 对话工作室）、**「画布」**（2D 无限 DAG 画布）、**「看板」**（四列看板 + L1–L3 列表树）、**「Diff 审查」**（Diff 工作室 + 门禁 + 风险台账）、**「预览」**（实时预览与 AB 对比）与 **「知识库」**（文件浏览器 + 四层活知识库），并在 `⋯` 菜单中提供项目设置。
  - **可折叠右侧 AI 指挥舱（`⌘/Ctrl+J`）**：在画布、看板、Diff、预览与知识库视图旁持续随行；点击居中展开或打开第 3 个及以上分屏时自动升格为全舞台 **「对话」** 模式。
  - **悬浮毛玻璃设置中心（`⌘/Ctrl+,`，支持 `/` 搜索）**：内置 6 套主题皮肤（`Light` / `Dark` / `Warm` / `Nord` / `Graphite` / `Forest`）、3 套 Logo 样式、可编辑 AI 角色与快捷提示词、外部 CLI 插件、4 级安全策略、局域网二维码 / 6 位 PIN 配对、团队 RBAC、Worktree 缓存清理与 JSON 备份还原。
- **纯净开箱即用**：默认初始化 **100% 空白零项目 SQLite 数据库**（基于 Node 原生 `node:sqlite`，零外部数据库依赖），内置 4 套 5 阶段行业 SOP 模板（`SaaS`、`ERP`、`小程序`、`游戏`）。

---

## 30 秒极速启动

> **环境要求**：CLI 命令需 Node.js `>= 18`；本机启动 Web 工作台守护进程（`ospec server start`）需 Node.js `>= 22.5`（使用内置 `node:sqlite`）。打包好的独立 Electron 桌面客户端内置运行时回退（`ELECTRON_RUN_AS_NODE=1`），无系统 Node 22.5+ 也可启动本地服务。

```bash
# 1. 全局安装 Ospec 4.0
npm install -g @clawplays/ospec-cli

# 2. 一键同步托管协同技能（ospec 与 ospec-workbench）到 Claude Code / Codex / Antigravity / Cursor
ospec skill install --all

# 3. 启动 Ospec 4.0 桌面端（已装 Electron 客户端直接唤起；否则自动回退 Chrome/Edge/Brave 无边框 --app 窗口）
ospec desktop

# 或直接启动本地 Web 工作台守护进程（浏览器访问 http://localhost:3456）
ospec server start
```

---

## Ospec 4.0 核心能力

### 1. 多路并行 AI 对话工作室 & 2–6 屏同屏网格
- **项目级多对话并发**：单项目内同时开启多条持久化独立对话，每条对话可选择在独立的 **零拷贝 Git Worktree** 中执行（或在当前工作副本中执行并自动创建前置 Git 安全快照）。支持置顶、双击/`F2` 重命名、后台未读完成红蓝点提醒、跨项目全文搜索（`⌘/Ctrl+K`），以及一键 **「整理」** 归档已完成对话并回收闲置 Worktree。
- **2–6 屏同屏网格**：支持将 **最多 6 条对话同屏并排展示**（`Ctrl/Cmd/Shift+点击` 对话标签或点 `+ 加屏`），打开第 3 屏及以上时自动展开至全舞台 **「对话」** 视图。
- **实时结构化 JSONL 思维与工具活动流**：实时解析并渲染 `Claude Code`、`Codex`、`Antigravity / Gemini` 与 `OpenCode` 的思考与工具调用卡片（`thinking` / `read` / `edit` / `command` / `search` / `mcp`）、Markdown 回复、改动文件标签与可折叠原始终端日志，并支持卡片内一键 `查看 Diff` / `校验` / `合入主分支` / `自愈重试`。
- **原生 CLI 会话续接、回溯、分叉与中途插话纠偏**：
  - 原生复用各 CLI 会话连续性（`Claude` `--resume`/`--fork-session`、`Codex` `exec resume`/`exec fork`、`OpenCode` `--session`/`--fork`、`Antigravity/Gemini` `--resume`）。
  - 悬停任意历史消息轮次即可 **「编辑重发（回溯）」** 或 **「从此轮分叉」** 到新对话（按住 Shift 可直接分叉到同屏分栏）。
  - **中途插话纠偏**：安全中断正在运行的任务，自动将未提交改动快照保存至当前 `ospec/...` 分支，并立即在同一分支上附带你的纠偏指令继续执行。
- **全功能输入框**：支持 3 种执行模式（`对话 / 快改`、`拆波次 DAG`、`AB 双引擎竞速`）、`@file` 仓库文件补全、`/` 内置与自定义指令（`/fix` `/dag` `/continue` `/race` `/steer` `/check` `/diff` `/preview` `/secret`、角色指令及自定义快捷词）、拖入/粘贴最多 6 个多格式附件（图片、代码/文本、PDF/DOCX/XLSX）、浏览器语音听写，以及 **5 个可编辑内置 AI 角色**（标准实现、TDD 先行、安全深审、根因排障、架构契约）与自定义角色。

### 2. 免 API Key 本地 AI 引擎、可插拔 CLI 与实时用量配额
- **内置核心引擎**：**Claude Code**（`claude`）、**OpenAI Codex**（`codex`）、**Antigravity / Gemini CLI**（`agy`，未安装时自动回退 `gemini`）。
- **可插拔外部 CLI 供应商**：自动探测本机 `PATH` 中已安装的预设——**OpenCode**、**Aider**、**Qwen Code**、**Kimi Code CLI**、**Block Goose**、**Cursor Agent**，并支持在设置中配置自定义 CLI 插件（保存于 `~/.ospec/agent-plugins.json`）。
- **三栏模型、推理深度与访问权限选择器**：自动拉取上游最新模型列表（`codex app-server`、`claude` stream-json initialize、`agy acp` 及插件 `models` 命令），支持推理深度切换、Codex Cyber Access 模式、收藏模型快捷切换（`Ctrl+1`–`Ctrl+9`）以及自定义模型 ID。
- **免 API Key 实时用量与配额探针**：仅读取本机 CLI 会话日志（不读任何密钥），实时展示 **Codex** 的精确配额窗口与余额，以及 **Claude Code** 和 **Antigravity（`agy`）** 的 5h / 24h / 7d Token 统计。
- **可选 Google Flow 集成**：面向外部 `google-flow-mcp` 的零 API Key Chrome CDP 浏览器托管配置（复用独立登录态浏览器配置目录），一键同步 `google-flow` MCP 配置至 Claude、Cursor、Gemini 与 Codex。

### 3. 2D 无限 DAG 画布、四列看板与波次自动续航
- **Change × Goal 双轨规划**：小修小改发起轻量 **`Change`** 提案（`ospec plan change`）；复杂特性通过自然语言 AI 多波次拆单（Spec Architect）或结构化 Markdown（`ospec plan spec`）一键编译出 **`L1 → L2 → L3`** 任务树。
- **2D 无限矢量 DAG 画布**：支持平滑平移、滚轮/触控板缩放（`0.35x–2.2x`）与双指捏合，切换拓扑图 / 波次网格视图，高亮关键路径与并行加速比，配备悬浮玻璃 HUD 与跨任务 **文件冲突雷达**。
- **波次并发派发与波次自动续航（Wave Auto-Pilot）**：单波次支持 1–6 路 Worktree 并发派发；任务正常结束自动执行 Layer-0 规则检查，开启 **波次自动续航**（当前服务运行期有效）后串行加锁合入通过的非门禁分支、自动补位派发下一波次，失败时执行配额安全的单次自愈重试，遇到 `[手动门禁]` 或 Git 冲突时安全暂停待审。
- **四列独立滚动看板与 L1–L3 列表树**：`待办` / `进行中` / `待评审` / `已完成` 拖拽看板 + 层级树视图 + 右侧任务详情抽屉。

### 4. 可视化 Diff 工作室、合并冲突解决器与独立验收
- **Unified / 左右分栏 Split Diff**：分层审查导览、逐文件已阅勾选、单文件外科手术式采纳或回滚，以及 `Shift+点击` 选中多行代码批注——可直接发回原分支返工，或一键沉淀为 `.ospec/rules.md` 团队规则。
- **可视化合并冲突解决器**：在隔离沙盒 Worktree 中无损探测冲突块，逐块选择 `采用当前 (Ours)` / `采用传入 (Theirs)` / `双方保留` 或手工编辑，也支持一键 **AI 自动解冲突**。
- **白名单实跑校验与独立验收引擎**：在主干或任意隔离分支上直接运行白名单校验命令（`typecheck` / `test` / `lint` / `build` / `cargo` / `go test` / `pytest`）；支持 Layer-0 确定性规则/洁净度/文档义务秒检，以及可选 Layer-1 异构模型独立盲审（`ospec work evaluate <任务编号> --cross`）。
- **无损 Git 安全快照、一键 PR 与外部 IDE 联动**：支持创建/回滚无损 Git 安全快照（`refs/tags/ospec-checkpoint/*`）、生成 Conventional Commit 提交并推送、一键推送分支并打开 PR 对比链接（GitHub / GitLab / Gitee / Gitea），以及一键在 **Cursor**、**VS Code**、**Windsurf**、**文件管理器** 或 **终端** 打开项目或任意 Worktree 分支。

### 5. 内置实时预览、AB 双分支同屏对比与 DOM 可视化点选
- **单屏试玩 & AB 双分支左右同屏对比**：在 Ospec 内直接预览 Web 前端、SaaS 系统或 3D 应用，支持桌面（`100%`）/ 平板（`768px`）/ 手机（`390px`）视口切换，满意后一键 Squash 合入胜出分支。
- **多 Worktree 隔离开发服务与防撞端口**：自动识别包管理器与启动脚本，为 A/B 双分支自动分配互不冲突的本地端口，并通过同源反向代理提供稳定访问。
- **可视化 DOM 点选改 UI & 异常自动捕获**：在预览画面中直接点选页面元素，将选择器、样式与修改诉求发送给 AI；自动捕获浏览器控制台报错与构建浮层错误，一键发给 AI 修复。

### 6. 四层渐进式活知识库、紧凑 Repo-Map 与文件浏览器
- **四层按需披露架构**：
  - **`L0` 必读层（≤ 150 行）**：`.ospec/rules.md`、`.ospec/architecture.md`、`.ospec/for-ai/routing.md`。
  - **`L1` 活目录与索引**：`docs/project/feature-catalog.md` 与 `.ospec/index.json`。
  - **`L2` 按路径绑定模块文档**：`.ospec/modules/*.md`、`.ospec/api.md`、`.ospec/decisions.md`，通过 `affects:` 绑定源码路径并按 `#L起-止` 精准切片读取（修改绑定源码时自动触发 `Docs Obligations` 校验）。
  - **`L3` 沉睡归档层**：`.ospec/records/*.md`（默认不占上下文，排查历史时用 `--include-archives` 检索）。
- **1 秒源码扫描建库 & 外部工作流无损迁移**：拖入目录或运行 `ospec kb init` 自动识别技术栈、校验脚本与源码模块；运行 `ospec kb migrate --apply` 无损迁入 `CLAUDE.md`、`AGENTS.md`、Cursor `.cursorrules`/`.cursor/rules`、`GEMINI.md`、GitHub Copilot 指令、Windsurf/Cline/Roo、OpenSpec、Spec-Kit 与 ADR，原文件 100% 保留不动。
- **可视化知识工具与文件浏览器**：内置架构模块热力图、AI 按需索取模拟器、覆盖率与健康审计、**AI 知识提案审核闭环**、类 Aider 紧凑符号/引用 **Repo-Map**，以及 **项目文件浏览器**（支持 Markdown、多 Sheet CSV/TSV/XLSX、图片、代码预览与 `⌘/Ctrl+S` 原地落盘编辑，并支持直连只读浏览远程 GitHub/GitLab/Gitee/Gitea 仓库）。

### 7. 4 级安全沙盒、零落盘单次凭据与定时自动化
- **4 级执行权限策略**：`read_only`、`workspace_write`、`supervised_auto`、`full_access`，映射至各 AI CLI 原生沙盒与审批参数，支持写入主干前自动快照、沙盒断网开关、子进程敏感环境变量脱敏、`.git/hooks` 篡改防护与高危 Shell 命令拦截。
- **零落盘单次安全凭据（`request_secret` / `/secret`）**：面向 MCP `request_secret` 工具调用、输入框 `/secret`、私有 Git `GIT_ASKPASS` / `SSH_ASKPASS` 与云端中转配对的纯内存单次安全弹窗——短时效阅后即焚，支持 `0600` 临时文件管道交付并在到期后自动覆写销毁，同时在实时日志与回复中自动脱敏。
- **零拷贝 Worktree 与仓库洁净度**：通过 `.ospec/worktree.json` 对 `node_modules` / `.venv` / `vendor` 等重依赖建立软链/Junction（销毁前安全卸载），设置中心内置 Worktree 磁盘缓存清理器，任务上下文自动注入防测试爆盘与二进制红线策略（Playwright `retain-on-failure`、`≤ 500 KB` 二进制限制）。
- **项目级定时自动化**：在项目设置中按间隔配置 `kb_audit`、`test_check` 或 `ai_prompt` 定时巡检任务。

---

## 桌面端、手机端（iOS / Android）与多人云端协作

### 桌面客户端（`desktop/`）
- 基于 **Electron** 跨平台打包，支持 **macOS**（Apple Silicon 与 Intel `.dmg`/`.zip`）、**Windows**（`.exe` 安装包与便携版）及 **Linux**（`.AppImage`/`.deb`/`.tar.gz`），内置系统托盘驻留、开机自启、原生目录选择器、无边框标题栏以及单机 ⇄ 云端双模切换。
- 通过 npm 全局安装后运行 `ospec desktop`，优先启动本地 Electron 客户端；未装 Electron 时自动无缝回退 Chrome / Edge / Brave 无边框 `--app` 窗口。

### 手机与平板伴侣（`mobile/` 与 PWA）
- **零安装原生级全屏 PWA（iOS / iPadOS / Android）**：打开 **设置 → 共享与访问**，开启局域网访问（或绑定团队 HTTPS 服务器），扫码或输入 **6 位单次配对 PIN 码**（5 分钟有效、用后即焚）即可连接。iOS Safari 点击分享 → **添加到主屏幕**，即获得适配灵动岛安全区、底部 5 标签导航栏与双指捏合 DAG 画布的全屏移动端体验。
- **原生 Capacitor 打包工程**：内置 `mobile/` Capacitor v6 工程，可编译原生 `.ipa` / `.apk`，支持多开发机书签切换与 `X-Ospec-Session` 令牌认证（详见 **[mobile/README.md](../mobile/README.md)**）。

### 云服务器、Docker 与跨系统多人协作
部署到任意 Linux 服务器或 Docker 宿主机（**服务器无需 GPU，也无需填写任何大模型 API Key**）：

```bash
# 方式一：云服务器 npm 全局启动
npm install -g @clawplays/ospec-cli
ospec server start --port 3456 --db /var/lib/ospec/workbench.db

# 方式二：Docker Compose 一键部署（仓库根目录执行）
docker compose up -d --build
```

每位团队成员在自己的 **macOS / Windows / Linux** 电脑上执行一次配对（自动拉起 **个人开发机桥接** 并注册系统登录自启）：

```bash
# 命令行配对（或使用 `ospec desktop --cloud https://ospec.your-company.com`）
ospec connect https://ospec.your-company.com --member "<账号>" --password "<密码>"
```

- **按登录成员隔离路由**：谁登录工作台，AI CLI 执行、Git 操作（Diff/合入/提交/克隆/推送）、知识库与文件操作以及外部 IDE 唤起就会路由到谁自己的电脑，Windows / macOS / Linux 混用互不串路径。
- **团队权限与通知集成**：支持可选团队登录门禁（`scrypt` 加盐口令）、4 级 RBAC（`owner` / `maintainer` / `member` / `viewer`）、作用域 PAT（`rd_pat_...`）、IM Webhook（飞书 / 钉钉 / 企业微信 / 通用 JSON）以及 Git PR Webhook。
- 完整 Nginx / Caddy / systemd 部署配置见 **[服务器部署与团队接入指南](deployment.zh-CN.md)**。

---

## 新老项目接入（图形化或命令行）

> 详细分步教程见：**[新开项目、存量老项目接入与知识库迁移指南](legacy-migration.zh-CN.md)**

- **零命令图形化接入**：把项目文件夹直接拖入左侧边栏，或按 `⌘/Ctrl+Shift+O`（`+ → 打开本地文件夹`）。
- **命令行接入**：
  ```bash
  # 新开项目
  ospec init . --name "我的新项目" --industry saas --workbench http://localhost:3456

  # 存量本地项目接入 + 1 秒扫描生成四层知识库
  ospec connect http://localhost:3456 --name "核心业务系统" --industry erp
  ospec kb init

  # 远端 Git 仓库（自动识别系统代理克隆并绑定）
  ospec clone <git-url> ./目录名 --industry saas

  # 从 CLAUDE.md / AGENTS.md / Cursor .mdc / OpenSpec / Spec-Kit / ADR 无损迁移
  ospec kb migrate --apply
  ```

---

## 常用快捷键

| 快捷键 | 功能 |
| :--- | :--- |
| `⌘/Ctrl + K` | 全局命令面板 & 跨项目对话全文检索 |
| `⌘/Ctrl + ,` | 打开 / 关闭悬浮设置中心（弹窗内按 `/` 聚焦搜索） |
| `⌘/Ctrl + B` | 折叠 / 展开左侧导航栏 |
| `⌘/Ctrl + J` | 展开 / 收起右侧 AI 指挥舱（非全屏 `对话` 视图时生效） |
| `⌘/Ctrl + Shift + N` | 在当前项目中新建独立 AI 对话线程 |
| `⌘/Ctrl + Shift + O` | 选择本地项目文件夹零命令接入 |
| `Alt + 1` – `Alt + 6` | 切换 6 大项目视图：`1` 对话 · `2` 画布 · `3` 看板 · `4` Diff · `5` 预览 · `6` 知识库 |
| `Ctrl + 1` – `Ctrl + 9` | 快速切换收藏模型 #1–#9 |
| `F2` | 重命名当前 AI 对话线程 |

---

## CLI 与 MCP 命令速查

| 目标 | 命令 |
| :--- | :--- |
| 启动桌面端（支持单机 / 云端双模） | `ospec desktop [start\|status\|config]`（`--cloud <url>`） |
| 启动 / 查看 / 停止 / 查看日志（工作台守护进程） | `ospec server start\|status\|stop\|logs` |
| 初始化 Ospec 4.0 项目 | `ospec init [dir] --name "<项目名>" --industry <game\|saas\|erp\|miniapp>` |
| 连接工作台并绑定当前仓库（别名 `ospec bind`） | `ospec connect [url] [--member <账号> --password <密码>]` |
| 克隆远端 Git 仓库（自动代理）并绑定 | `ospec clone <git-url> [dir] [--branch <分支>]` |
| 查看项目绑定、知识库覆盖率与网桥状态 | `ospec status [--json]` |
| 同步托管协同技能（`ospec`、`ospec-workbench`） | `ospec skill install --all` / `ospec skill status --all` |
| 扫描、迁移、审计、切片定位或读写四层知识库 | `ospec kb init\|migrate\|list\|index\|audit\|locate\|read\|write\|promote` |
| 规划轻量 Change、Spec 拆波次、任务与 L3 归档 | `ospec plan change\|spec\|stage\|task\|batch\|waves\|artifacts\|archive` |
| 抢单、冲突雷达、进度心跳、提交、盲评与交接 | `ospec work list\|next\|claim\|packet\|heartbeat\|done\|release\|block\|evaluate\|handoff\|radar` |
| 管理个人开发机常驻桥接 | `ospec bridge start\|status\|stop` |
| 启动零配置 Stdio MCP 代理 | `ospec mcp` |

**内置 MCP 服务（`ospec mcp` / `POST /mcp`）**：提供 **22 个工作台工具**（包含 `project_list`、`project_brief`、`knowledge_locate`、`knowledge_search`、`doc_propose`、`task_claim_next`、`task_get_packet`、`task_heartbeat`、`task_submit`、`task_create_plan`、`wave_plan`、`collision_radar`、`task_evaluate`、`workflow_change` 以及单次安全弹窗 `request_secret`）与 6 个本地 CLI 代理工具。

---

## 开源协议

MIT © [Ospec Contributors](../LICENSE)
