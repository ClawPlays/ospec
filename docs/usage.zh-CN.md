# CLI 命令大全、28 个内置 MCP 工具与网关权限参考手册

[English](usage.md) | **简体中文** | [返回中文主文档](README.zh-CN.md)

---

## 0. 安装或升级至指定版本

```bash
npm install -g @clawplays/ospec-cli@4.1.0
```

---

## 一、Ospec 4.1 CLI 命令全表

| 命令组 | 常用子命令与参数 | 用途说明 |
| :--- | :--- | :--- |
| **`ospec desktop`** | `ospec desktop [start\|status\|config] [--cloud <url>]` | 启动桌面客户端（支持本机单机与团队云端中转双模切换） |
| **`ospec server`** | `ospec server start\|status\|stop\|logs [--port 3456] [--db <path>]` | 管理本机或云服务器上的工作台后台守护进程 |
| **`ospec init`** | `ospec init [dir] --name "<项目名>" --industry <game\|saas\|erp\|miniapp>` | 从 0 到 1 初始化项目并绑定工作台行业 SOP 模板 |
| **`ospec connect`** | `ospec connect [url] [--member <账号> --password <密码>] [--name <名>]` | 绑定当前仓库至工作台（别名 `ospec bind`）；传入 `--member` 时自动完成团队云端认证并拉起个人工作站 Bridge |
| **`ospec clone`** | `ospec clone <git-url> [dir] [--branch <分支>] [--industry <行业>]` | 自动识别系统代理克隆远端 Git 仓库、绑定工作台并扫描结构 |
| **`ospec status`** | `ospec status [--json]` | 查看当前目录绑定项目、四层知识库健康度与工作站 Bridge 在线状态 |
| **`ospec skill`** | `ospec skill install\|status --all`（或 `install-claude\|codex\|agy\|cursor`） | 一键同步 `ospec` 与 `ospec-workbench` 协同技能至主流 AI 客户端 |
| **`ospec kb`** | `ospec kb init\|migrate\|list\|index\|audit\|locate\|read\|write\|promote` | 1 秒源码扫描建库、10 类工作流无损迁移、L0 行数审计与按行切片读写 |
| **`ospec plan`** | `ospec plan change\|spec\|stage\|task\|batch\|waves\|artifacts\|archive` | `Change × Goal` 双轨规划：单点快改、Spec Markdown 编译 `L1→L2→L3` 树、计算并发波次与 L3 结项归档 |
| **`ospec work`** | `ospec work list\|next\|claim\|packet\|heartbeat\|done\|release\|block\|evaluate\|handoff\|radar` | 冲突雷达扫描、按 `P0>P1>P2` 抢单锁单、拉取 TaskPacket、心跳续租、提交证据、独立盲审与跨端接力单 |
| **`ospec bridge`** | `ospec bridge start\|status\|stop` | 管理个人开发机常驻工作站桥接进程 |
| **`ospec mcp`** | `ospec mcp`（或仓库内 `pnpm mcp:stdio`） | 启动零配置自动发现与断线重连 Stdio MCP 代理 |

---

## 二、内置零依赖 MCP 服务（`POST /mcp` & `ospec mcp`）—— 28 个工作台工具全解

协议版本：`2024-11-05`（标准 JSON-RPC 2.0，同时支持 Streamable HTTP `POST /mcp` 与 Stdio `ospec mcp`，外部调用强制财务脱敏）。

### 1. 项目握手、双轨规划与波次冲突雷达（6 个）
| 工具名 | 所需 Scope | 说明 |
| :--- | :--- | :--- |
| `project_bind_or_create` | `tasks:plan` | 按归一化 Git Remote 或本地目录幂等建项/绑定，返回无密钥项目配置 |
| `stage_create` | `tasks:plan` | 创建研发阶段与阶段准出门禁标题 |
| `task_create_plan` | `tasks:plan` | 单事务原子创建 `L1→L2→L3` 任务树与 DAG 依赖（支持传入 `specMarkdown` 一键编译或 `key/parentKey/dependsOnKeys` 批量建树） |
| `workflow_change` | `tasks:plan` | 创建 `Change × Goal` 双轨中的轻量快改单（自动绑定 `affects` 与必跑校验命令） |
| `wave_plan` | `tasks:read` | 计算 DAG 并发波次（Waves）、关键路径（CPM）、加速比与当前可派发叶子任务 |
| `collision_radar` | `tasks:read` | 扫描活跃任务与待合入分支之间的文件重叠风险，提前规避合并冲突 |

### 2. 渐进式上下文加载与知识提案（6 个）
| 工具名 | 所需 Scope | 说明 |
| :--- | :--- | :--- |
| `project_list` | `tasks:read` | 列出当前 PAT 可见的项目及脱敏进度摘要（剥离一切预算与人力成本字段） |
| `project_brief` | `tasks:read` | 拉取 L1 极简项目简报（阶段、仓库契约、活跃风险、知识库 TOC 与 Top 可领任务） |
| `knowledge_search` | `kb:read` | 轻量检索全局与项目知识库标题及摘要（严禁全库倾倒） |
| `knowledge_locate` | `kb:read` | 按 `feature`、`path`（防 ReDoS 动态规划 Glob）或关键词 `q` 精准定位章节行号切片 URI |
| `knowledge_get` | `kb:read` | 按 `docId` 与 `lineStart` / `lineEnd` 切片读取指定知识文档内容 |
| `doc_propose` | `kb:propose` | 提报经验草稿至 `pending_review` 待审区（强制绑定当前 PAT 归属成员，单项目 PAT 禁止提报全局文档） |

### 3. 排他租约领单、门禁返工与独立验收（9 个）
| 工具名 | 所需 Scope | 说明 |
| :--- | :--- | :--- |
| `task_list` | `tasks:read` | 查询可见任务列表；`claimableOnly: true` 返回前置依赖已完结的待领任务（**自动包含门禁驳回 `rejected` 或验收 `rework` 待返工任务**） |
| `task_claim` | `tasks:execute` | 原子领取指定任务排他租约（数据库部分唯一索引防双领；支持绑定 `t3ThreadId` / `t3ThreadLink` / `branchName` / `worktreePath`） |
| `task_claim_next` | `tasks:execute` | 按 `P0 > P1 > P2` 自动从抢单池原子锁单并返回自包含 `TaskPacket`（自动注入团队记忆中枢关联防坑经验） |
| `task_get_packet` | `tasks:read` | 获取自包含 `TaskPacket`（验收标准、WBS 链、上游交付物、`allowedPaths`/`forbiddenPaths`、仓库洁净度红线与必跑校验命令） |
| `task_heartbeat` | `tasks:execute` | 常量时间校验 `leaseToken` 续租，上报进度百分比、分支/Worktree、磁盘水位与 Token 增量 |
| `task_submit` | `tasks:execute` | 提交 PR/交付物、变更文件与真实命令验证证据；任务进入 `in_review`（若关联已驳回 `rejected` 门禁，自动重开为 `pending` 待复审） |
| `task_release` | `tasks:execute` | 主动释放活跃租约，任务安全退回 `todo` 抢单池 |
| `task_report_blocker` | `tasks:execute` | 上报阻塞原因，将任务置为 `blocked` 并自动写入项目风险台账 |
| `task_evaluate` | `tasks:read` | 执行 Layer-0 确定性独立验收（核查验收契约、L0 红线、L2 `Docs Obligations` 与仓库洁净度）或 `cross_model` 盲审 |

### 4. 零落盘单次安全凭据输入（1 个）
| 工具名 | 所需 Scope | 说明 |
| :--- | :--- | :--- |
| `request_secret` | 任意有效会话/PAT（单项目 PAT 必填所属 `projectId`） | 在拥有项目写权限的操作员界面弹出纯内存阅后即焚安全输入卡（支持 `delivery: "secretRef"` 或 60 秒自动销毁 `0600` 临时文件 `"file"`） |

### 5. 团队端集中式语义向量与双时态记忆中枢（6 个）
| 工具名 | 所需 Scope | 说明 |
| :--- | :--- | :--- |
| `ospec_memory_search` | `kb:read` | 混合 `SQLite FTS5 BM25 + 本地三层向量 + 2-Hop 依赖/防坑图谱共激活 + MMR 去重`，按 `maxTokens` 预算打包检索团队共享记忆与代码符号 |
| `ospec_memory_record_lesson` | `kb:propose` | 向团队后台集中记忆中枢沉淀 `l0_rule` / `bug_fix` / `review_lesson` / `decision` / `episodic_task`（自动识别 `REINFORCE` 强化与 `SUPERSEDE` 双时态淘汰，默认零 `.md` 污染代码仓） |
| `ospec_memory_distill_task` | `kb:propose` | 将任务报错特征码与审查打回意见自动蒸馏为结构化防坑护栏，全团队实时共享 |
| `ospec_memory_time_travel` | `kb:read` | 按 `asOfMs` 时间戳执行双时态时间旅行检索，查看历史任一时刻生效的规则及演进替代链 |
| `ospec_memory_sync_workspace` | `kb:propose` / `tasks:execute` | 按本机 Merkle 指纹增量同步，或由远端直接上推 `files: [{ path, content }]` 更新团队 2-Hop 代码符号图谱（对应 REST `POST /api/projects/:id/memory-sync`） |
| `ospec_memory_health` | `kb:read` | 巡检项目在团队记忆中枢的活跃/退役记忆条数、内容寻址向量缓存命中率与知识图谱边统计 |

---

## 三、MCP 资源（Resources）与工作流提示词（Prompts）

- **4 类结构化 `rd://` 资源 URI**：
  - `rd://workspace/brief` — 工作区脱敏概览
  - `rd://project/{projectId}/brief` — 指定项目 L1 简报
  - `rd://task/{taskId}/packet` — 指定任务自包含 `TaskPacket`
  - `rd://kb/{docId}` — 平台知识库文档原文与切片
- **3 个内置 MCP Prompts**：
  - `rd-next` — 自动按优先级抢占下一就绪任务并按标准 7 步闭环开工
  - `rd-start` — 按指定任务编号拉包、检索团队防坑记忆并在隔离分支实现
  - `rd-submit` — 逐条执行验证命令、核查仓库洁净度红线并结构化提交证据

---

## 四、PAT 个人访问令牌（`rd_pat_...`）权限作用域速查

| Scope | 允许的操作范围 | RBAC 签发与实时联动规则 |
| :--- | :--- | :--- |
| `tasks:read` | 读取项目列表、简报、波次计划、冲突雷达、任务包与 Layer-0 评估 | 所有未禁用角色可用 |
| `tasks:plan` | 握手建项、创建阶段、编译 Spec 任务树、发起 `workflow_change` | **禁止**向 `viewer` / `disabled` 签发；成员降级为 `viewer` 时实时自动剥离 |
| `tasks:execute` | 抢单锁单、心跳续租、提交交付物、释放租约、上报阻塞、同步 Token 用量与记忆代码符号 | **禁止**向 `viewer` / `disabled` 签发；吊销或降权时自动释放名下活跃租约 |
| `kb:read` | 检索与定位知识章节、`ospec_memory_search`、`ospec_memory_time_travel`、`ospec_memory_health` | 所有未禁用角色可用 |
| `kb:propose` | 提交 `doc_propose` 待审草稿、`ospec_memory_record_lesson`、`ospec_memory_distill_task`、`ospec_memory_sync_workspace` | **禁止**向 `viewer` / `disabled` 签发；单项目限定 PAT 禁止提报全局级草稿 |
| `repos:read` | 读取项目绑定的多平台 Git 仓库边界与洁净度契约 | 所有未禁用角色可用 |
