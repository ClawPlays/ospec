# 新开项目、存量项目接入、零 `.md` 团队记忆与跨工作流知识库迁移指南

[English](legacy-migration.md) | **简体中文** | [返回中文主文档](README.zh-CN.md)

本文档详细说明在 **Ospec 4.1** 中如何处理 **从 0 到 1 新开项目**、**接入完全没有知识库的现有老项目**、**使用团队后台记忆中枢实现零 `.md` 污染协同**，以及**从其他 10 类 AI 工作流无损迁移既有规则与文档**。

---

## 一、从 0 到 1 新开项目（个人单机或多人团队）

### 方式 A：图形化 1 秒零命令立项（推荐）
1. 启动桌面客户端 `ospec desktop`（或浏览器打开 `http://127.0.0.1:3456`）。
2. **直接将新建的项目空目录或 `git init` 目录拖入左侧导航栏**，或按 `⌘/Ctrl + Shift + O`（点击左侧 `+ → 打开本地文件夹`）。
3. 选择所属行业 SOP 模板（`SaaS` / `ERP·OA` / `小程序` / `游戏`）或创建空白项目：
   - **0 提交（Unborn `HEAD`）新仓库安全保护**：即使目录刚执行 `git init` 尚未产生任何初始提交，Ospec 也会自动识别分支名、合并展示暂存区与工作区 Diff，并自动启用 `GIT_UNBORN_HEAD` 防误删保护（避免单文件回滚误删未提交源码）。
   - 若选择行业模板，工作台会在单事务内自动生成 5 个标准研发阶段、`L1 → L2 → L3` 任务树、前置依赖与关键手动评审门禁。

### 方式 B：命令行立项
```bash
# 1. 确保本地工作台已启动（若连接团队云服务器可跳过此步）
ospec server start

# 2. 在新项目目录初始化并绑定工作台
mkdir my-new-app && cd my-new-app
git init -b main
ospec init . --name "星云 SaaS 平台" --industry saas --workbench http://127.0.0.1:3456
```

---

## 二、接入现有存量项目（本地代码仓或远端 Git 仓库）

> **核心铁律**：接入存量老项目时，**严禁搬运历史已完成旧账**！老项目已有代码即为当前基线，只需针对后续「新增特性 / 模块重构 / 缺陷修复」使用 `Change × Goal` 双轨按需拆单。

### 1. 本地已有代码目录
- **图形化**：直接把现有项目文件夹拖入左侧边栏，系统自动检测技术栈、包管理器与测试/构建校验脚本。
- **命令行**：
  ```bash
  cd /path/to/existing-repo
  # 单机绑定
  ospec connect http://127.0.0.1:3456 --name "核心订单服务" --industry erp

  # 或团队云端模式（自动绑定当前成员的本机路径并拉起个人工作站 Bridge）
  ospec connect https://ospec.your-company.com --member "<账号>" --password "<密码>" --name "核心订单服务" --industry erp
  ```

### 2. 仅有远端 Git 仓库地址
```bash
# 自动识别本机 HTTP/HTTPS/SOCKS 代理克隆仓库、绑定工作台并扫描项目结构
ospec clone https://github.com/your-org/existing-repo.git ./existing-repo --branch main --industry saas
```
也可以在工作台新建项目弹窗中绑定 GitHub / GitLab / Gitee / Gitea 仓库 URL，配合 `.env` 中的只读令牌即可在不克隆到本地的情况下在线浏览远端目录树与源码。

---

## 三、存量项目「完全没有知识库」怎么处理？（两种模式任选）

许多存量项目只有业务源码、没有任何规范文档，甚至团队希望**保持业务 Git 仓库 100% 纯净、不提交任何 AI `.md` 辅助文件**。Ospec 4.1 提供两种互补方案：

### 方案 A：零 `.md` 污染 —— 直接使用「团队后台集中式语义与双时态记忆中枢」（推荐团队协同）
你**不需要**在代码仓库里创建任何 `.md` 文件：
1. **集中托管在工作台服务端**：每个项目在工作台服务端自动拥有一套 `SQLite FTS5 BM25 + 本地三层内容寻址向量 Embedding + 2-Hop 代码符号/防坑图谱 + 双时态演进` 记忆库。
2. **首次同步代码符号图谱**：
   - 本机或已连接工作站 Bridge：在工作台「知识库」页点击同步，或由 AI 调用 MCP `ospec_memory_sync_workspace({ projectId })`，按 `mtime + size + sha256` 毫秒级增量提取导出函数/类/接口符号与文件引用边。
   - 纯远端无服务器克隆目录：支持通过 `POST /api/projects/:id/memory-sync` 或 `ospec_memory_sync_workspace({ projectId, files: [{ path, content }] })` 直接上推变更文件构建远程 2-Hop 图谱。
3. **日常研发自动沉淀与全员毫秒级共享**：
   - 在工作台「知识库」界面新建规范或批准 AI 知识提案时，后台**即时建立向量与全文索引**；
   - AI 排障或人类审查打回后，通过 `ospec_memory_record_lesson` / `ospec_memory_distill_task` 将架构决策（`decision`）、排障根因（`bug_fix`）、审查护栏（`review_lesson`）与红线（`l0_rule`）直接写入团队端后台；
   - 重复经验自动强化（`REINFORCE`），阈值或开关极性变更自动触发双时态淘汰（`SUPERSEDE`），全团队所有成员与 AI Agent 下一次对话/领单自动命中最新有效规则，**业务 Git 仓库保持零 `.md` 零污染**。

### 方案 B：随仓版本化 —— 1 秒源码扫描生成 `.ospec/` 四层渐进式活知识库
如果团队希望规范文档随 Git 分支一起走 PR 评审，可在项目目录执行：
```bash
ospec kb init
ospec kb audit
```
`ospec kb init` 会在 1 秒内扫描 `package.json` / `Cargo.toml` / `go.mod` / `pyproject.toml` 与源码目录结构，自动生成：
- **`L0` 必读层（单篇严控 `≤ 150` 行）**：`.ospec/rules.md`、`.ospec/architecture.md`、`.ospec/for-ai/routing.md`
- **`L1` 活目录与倒排索引**：`docs/project/feature-catalog.md`、`.ospec/index.json`
- **`L2` 按路径绑定模块切片**：`.ospec/modules/*.md`、`.ospec/api.md`、`.ospec/decisions.md`（自动写入 `affects:` 路径通配符；后续修改对应源码时 Layer-0 验收会自动检查 `Docs Obligations`）
- **`L3` 沉睡归档层**：`.ospec/records/*.md`（默认不占上下文 Token）

> **提示**：方案 A 与方案 B 可无缝叠加——本地 `.ospec/` 文档也会自动同步进团队后台语义记忆中枢参与混合检索。

---

## 四、其他工作流的知识库如何无损迁移？（支持 10 类主流格式）

如果现有仓库中已经存在其他 AI 工具或规格工作流的规则文件，**严禁手工复制粘贴或删除原文件**，直接使用内置无损迁移引擎：

### 支持自动识别的 10 类外部工作流源
| 来源工具 / 工作流 | 自动扫描路径 | 迁移目标映射策略 |
| :--- | :--- | :--- |
| **Claude Code** | `CLAUDE.md`、`.claude/rules/**` | 核心铁律提炼入 `L0 rules.md`，超长专题自动拆入 `L2 modules/` 防撑爆 150 行红线 |
| **OpenAI Codex / OpenCode** | `AGENTS.md` | 构建命令与全局约束入 `L0`，子目录 `AGENTS.md` 自动按目录推断 `affects:` 映射至 `L2` |
| **Cursor** | `.cursorrules`、`.cursor/rules/*.mdc` | 自动解析 `.mdc` Frontmatter 中的 `globs` 转换为 Ospec `affects:` 路径绑定 |
| **Gemini CLI / Antigravity** | `GEMINI.md`、`.agents/rules/**` | 合并全局约束至 `L0` 与专项模块 `L2` |
| **GitHub Copilot** | `.github/copilot-instructions.md`、`.github/instructions/*.instructions.md` | 解析 `applyTo` 路径规则映射至 `L2` 模块切片 |
| **Windsurf / Cline / Roo Code** | `.windsurfrules`、`.clinerules`、`.roo/rules/**` | 自动分类归入 `L0` 红线与 `L2` 模块规范 |
| **OpenSpec** | `openspec/project.md`、`openspec/specs/**`、`openspec/changes/**` | 架构入 `L0`，现行规格入 `L2`，已归档变更迁入 `L3 records/` |
| **GitHub Spec-Kit** | `.specify/**`、`specs/**` | 宪章（Constitution）入 `L0`，特性规格入 `L2` |
| **架构决策记录 (ADR)** | `docs/adr/*.md`、`doc/architecture/decisions/*.md` | 自动汇总并保留演进状态至 `.ospec/decisions.md`（`L2`）与团队双时态记忆 |
| **旧版 OSpec 1.x / 2.x** | 旧版 `.ospec/SKILL.md`、`.ospec/docs/**` | 平滑升级索引结构并与 Ospec 4.1 四层架构及团队记忆中枢对齐 |

### 三步无损迁移命令
```bash
# 第一步：只读干跑预览（不修改任何文件，列出识别到的规则文件与 L0/L2/L3 映射计划）
ospec kb migrate

# 第二步：一键无损转换落盘（原 CLAUDE.md / AGENTS.md / .cursor/rules 等 100% 原样保留！）
ospec kb migrate --apply

# 第三步：审计 L0 行数预算（≤ 150 行）与源码模块覆盖率，并同步至团队记忆中枢
ospec kb audit
```
也可以在图形界面打开项目的 **「知识库」** 视图，点击一键扫描/迁移与同步按钮可视化完成全流程。
