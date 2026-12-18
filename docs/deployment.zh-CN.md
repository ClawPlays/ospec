# 云服务器 / Docker 部署、多人 RBAC 权限与个人工作站 Bridge 运维手册

[English](deployment.md) | **简体中文** | [返回中文主文档](README.zh-CN.md)

Ospec 4.1 采用 **「轻量云端管控与记忆中枢 + 个人开发机本地算力桥接（Personal Workstation Bridge）」** 架构：
- **云服务器无需 GPU、无需安装任何 AI CLI、无需配置任何大模型 API Key**，仅需 1 核 1G+ 即可承载全团队任务编排、Web/手机端访问、Streamable HTTP `/mcp` 网关以及集中式语义向量与双时态记忆中枢。
- 每位成员使用自己电脑（macOS / Windows / Linux）上已登录的 AI CLI 与本地代码仓执行任务，跨系统协同严密隔离、互不串路径。

---

## 一、快速部署服务端（Docker Compose 或 Node 原生）

### 方式 A：Docker Compose 一键生产部署（推荐）
1. 克隆仓库并准备 `.env`：
   ```bash
   cp .env.example .env
   ```
2. 按需编辑 `.env` 关键配置（详见下方环境变量表），然后启动：
   ```bash
   docker compose up -d --build
   docker compose logs -f ospec
   ```
   容器内置 `/api/health` 健康检查，SQLite WAL 数据库与集中记忆库持久化在 `ospec_data` 卷（`/data/workbench.db`）。

### 方式 B：Linux 云服务器独立产物或 npm 部署
```bash
# 方式 B1：使用 npm 全局 CLI（需 Node.js >= 22.5）
npm install -g @clawplays/ospec-cli
ospec server start --port 3456 --db /var/lib/ospec/workbench.db

# 方式 B2：从源码构建零依赖单文件发行包（dist-release/）
pnpm install
pnpm build:release
PORT=3456 HOST=0.0.0.0 WORKBENCH_DB_PATH=/var/lib/ospec/workbench.db node dist-release/server.mjs
```

---

## 二、服务端环境变量完整说明

| 变量名 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `PORT` | `3456` | 单端口同时承载 Web UI、REST API、`POST /mcp`、SSE 事件流与 Bridge 通道 |
| `HOST` | `0.0.0.0` | 监听网卡地址（本机单人模式可设为 `127.0.0.1`） |
| `WORKBENCH_DB_PATH` | `./data/workbench.db` | SQLite 主数据库路径（自动开启 WAL 与外键约束） |
| `OSPEC_HOME` | `~/.ospec` | 服务端全局配置、插件与集中语义记忆辅助缓存目录 |
| `WORKBENCH_WORKSPACES_ROOT` | 空（不限制） | **团队云服务器强烈推荐设置**（如 `/workspaces`）：强制沙盒边界，拦截任何越出该根目录的成员本地路径读写 |
| `WORKBENCH_AUTH_PASSWORD` | 空 | 可选：环境变量级强制团队口令；推荐留空并在网页「设置 → 人员与登录权限」可视化开启账号密码鉴权 |
| `WORKBENCH_TRUST_PROXY` | 空 | 部署在 Nginx / Caddy 反向代理后时设为 `1`，用于安全识别可信客户端 IP |
| `WORKBENCH_SEED_DEMO` | 空（默认空白库） | 仅在需要预置演示项目时设为 `1`；生产发布保持为空，确保 100% 空白零项目初始化 |
| `GITHUB_TOKEN` / `GITLAB_TOKEN` / `GITEE_TOKEN` / `GITEA_TOKEN` | 空 | 可选：用于工作台在线只读直连浏览远端私有 Git 仓库文件树 |
| `GIT_WEBHOOK_SECRET` | 空 | 可选：GitHub `X-Hub-Signature-256` / GitLab `X-Gitlab-Token` PR Webhook 验签密钥 |

---

## 三、Nginx / Caddy HTTPS 反向代理配置（支持 SSE + Bridge + MCP）

生产团队环境强烈建议启用 HTTPS（确保手机 PWA 安装、语音听写与剪贴板 API 完整可用）：

### Caddy（自动申请 Let's Encrypt 证书，最简配置）
```caddyfile
ospec.your-company.com {
    reverse_proxy 127.0.0.1:3456 {
        flush_interval -1
    }
}
```

### Nginx（关闭缓冲以保障实时 AI 流式卡片与 SSE 低延迟）
```nginx
server {
    listen 443 ssl http2;
    server_name ospec.your-company.com;

    ssl_certificate     /etc/ssl/certs/ospec.pem;
    ssl_certificate_key /etc/ssl/private/ospec.key;

    client_max_body_size 32m;

    location / {
        proxy_pass http://127.0.0.1:3456;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # 关键：关闭代理缓冲，确保 SSE (/api/events) 与流式输出零卡顿
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 3600s;
    }
}
```

---

## 四、团队 4 级 RBAC 角色、专属密码与会话/令牌即时吊销

首次打开部署好的团队工作台后，按 `⌘/Ctrl + ,` 打开 **全局设置中心 → 人员与登录权限**：

1. **开启团队登录门禁并设置管理员个人密码**：
   - 支持设置团队初始口令并为每个成员创建独立账号（`scrypt` 随机盐哈希存储）。
   - **防共享口令接管机制**：任何账号（尤其是 `owner` 与资深成员）一旦设置了**个人专属密码**，公共初始 `teamPassword` 将立即禁止登录该账号，彻底杜绝内部共享初始口令越权登录管理员。
2. **4 级 RBAC 权限矩阵**：
   | 角色 | 核心权限范围 | 安全限制 |
   | :--- | :--- | :--- |
   | **`owner`（管理员）** | 全部权限：开关鉴权、管理所有角色（含其他 Owner）、删除项目、全库备份还原 | 最高权限 |
   | **`maintainer`（维护者）** | 新建/配置项目、拍板手动门禁、合入分支、保存全局模板、晋升全局知识、审批知识提案、配置通知渠道 | **禁止**修改或重置任何 `owner` 账号密码与属性 |
   | **`member`（协作成员）** | 拆单建单、抢单领单、通过本人工作站 Bridge 运行 AI、提交产物、提报知识草稿、**自助修改个人密码** | 禁止篡改自身人天单价/并发配额、禁止配置全局 Webhook（查看时自动脱敏密钥） |
   | **`viewer`（只读观察）** | 只读查看总览、DAG 画布、看板、文件与 Git Diff | 禁止一切写操作、禁止注册工作站 Bridge、禁止签发写权限 PAT、不接收 `request_secret` 弹窗 |
3. **可视化 PAT 个人访问令牌（`rd_pat_...`）与即时联动失效**：
   - 在「人员与登录权限」底部可直接为成员或外部 Agent 签发限定 Scope（`tasks:read` / `tasks:plan` / `tasks:execute` / `kb:read` / `kb:propose` / `repos:read`）与项目白名单的 PAT（明文仅展示一次，库内仅存 SHA-256）。
   - **离职 / 禁用 / 降权毫秒级断连**：当某成员被删除、禁用或降级为 `viewer` 时，服务端立即清除其 `workspace_sessions` 登录态、踢下线活跃工作站 Bridge，并吊销或动态剥离其名下所有 PAT 的写权限，前端收到 `401` 自动退回登录页。

---

## 五、团队成员接入：个人工作站 Bridge 严格隔离机制

每位开发者只需在自己电脑上配对一次：

### 方式 1：使用 Ospec 桌面客户端零 CLI 配对
打开桌面端 → 顶部/设置切换至 **「连接团队云端中转服」** → 输入 `https://ospec.your-company.com`、个人账号与密码 → 客户端通过内置原生 `fetch` 直接完成安全配对并建立工作站连接（无需本机额外安装 CLI）。

### 方式 2：使用 CLI 配对并常驻自启
```bash
# 在本地项目目录执行配对（自动绑定当前成员在该项目的本机路径并注册后台 Bridge）
cd ~/work/core-service
ospec connect https://ospec.your-company.com --member "lin" --password "YourPersonalPassword"

# 查看或管理本机常驻 Bridge 状态
ospec bridge status
```

### 跨成员安全隔离保障
- **严禁跨成员回退穿透（`strictActorIsolation`）**：成员 B 远程登录时，若成员 B 自己的电脑未开启 Bridge，工作台会明确提示成员 B 本机离线，**绝不会**回退调用成员 A 电脑上的 Bridge，也绝不会暴露服务器宿主机的本地 `.ospec/` 或源码目录。
- **防 `bridgeId` 抢占与项目作用域锁死**：禁止跨成员覆写他人 `bridgeId`（`403 BRIDGE_ID_CONFLICT`）；单项目级 PAT 禁止注册 `'*'` 通配项目 Bridge 或提报全局级知识提案；未显式开启 `allowRunner` 的只读 Bridge 永久拒绝执行 `runner.spawn`。

---

## 六、IM 通知与 Git PR Webhook 接入

- **IM 群机器人通知**（`owner` / `maintainer` 在设置 → 通知渠道配置）：支持 **飞书**、**钉钉**、**企业微信** 与 **通用 JSON Webhook**，可按事件订阅（手动门禁待拍板、门禁驳回/通过、任务阻塞、高危风险升级、AI 任务完结）。
- **GitHub / GitLab PR Webhook**：
  - 回调地址：`POST https://ospec.your-company.com/api/webhooks/github` 或 `/api/webhooks/gitlab`
  - 配置 `.env` 中的 `GIT_WEBHOOK_SECRET` 后自动完成 HMAC-SHA256 / Token 验签，PR 合并或状态更新将实时同步至关联任务单与执行会话。
