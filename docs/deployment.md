# Server Deployment, Docker, Cloud Relay, RBAC & Multi-OS Team Setup Guide

**English** | [简体中文](deployment.zh-CN.md) | [Back to Main README](../README.md)

Ospec 4.1 uses a **"Lightweight Cloud Control & Memory Hub + Personal Workstation Bridge"** architecture:
- **Zero GPU, zero AI CLIs, and zero LLM API keys on the cloud server**—a small 1 vCPU / 1 GB RAM Linux VM or container hosts task orchestration, Web/Mobile UI, Streamable HTTP `/mcp`, and the centralized Team Semantic & Bi-Temporal Memory Hub.
- Each teammate executes AI tasks and Git operations on their own macOS / Windows / Linux workstation using their own logged-in AI CLIs, with strict per-member isolation.

---

## 1. Deploying the Server (Docker Compose or Node.js)

### Option A: Docker Compose (Recommended for Production Teams)
```bash
cp .env.example .env
# Edit .env as needed (e.g., PORT, WORKBENCH_WORKSPACES_ROOT, GIT_WEBHOOK_SECRET)
docker compose up -d --build
docker compose logs -f ospec
```
The container includes an automatic `/api/health` probe and persists the SQLite WAL database + Team Semantic Memory Hub inside the `ospec_data` volume (`/data/workbench.db`).

### Option B: Standalone Linux Server (npm or Self-Contained Release Bundle)
```bash
# Option B1: Global CLI (requires Node.js >= 22.5 for native node:sqlite)
npm install -g @clawplays/ospec-cli
ospec server start --port 3456 --db /var/lib/ospec/workbench.db

# Option B2: Build self-contained release bundle from source (dist-release/)
pnpm install
pnpm build:release
PORT=3456 HOST=0.0.0.0 WORKBENCH_DB_PATH=/var/lib/ospec/workbench.db node dist-release/server.mjs
```

---

## 2. Environment Variables Reference

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `3456` | Single port serving Web UI, REST API, `POST /mcp`, SSE events, and Bridge RPC |
| `HOST` | `0.0.0.0` | Listen address (`127.0.0.1` for local-only solo mode) |
| `WORKBENCH_DB_PATH` | `./data/workbench.db` | SQLite database path (WAL + foreign keys enabled automatically) |
| `OSPEC_HOME` | `~/.ospec` | Server global config, plugins, and semantic memory cache root |
| `WORKBENCH_WORKSPACES_ROOT` | *(empty)* | **Recommended on cloud servers** (e.g., `/workspaces`): enforces a strict realpath sandbox boundary for any server-side workspace paths |
| `WORKBENCH_AUTH_PASSWORD` | *(empty)* | Optional env-enforced team password; leave empty to manage team auth & personal passwords visually in Settings |
| `WORKBENCH_TRUST_PROXY` | *(empty)* | Set to `1` behind Nginx / Caddy reverse proxies |
| `WORKBENCH_SEED_DEMO` | *(empty)* | Leave empty for a 100% clean zero-project database; set to `1` only to seed demo showcase projects |
| `GITHUB_TOKEN` / `GITLAB_TOKEN` / `GITEE_TOKEN` / `GITEA_TOKEN` | *(empty)* | Optional tokens for read-only remote repository file browsing |
| `GIT_WEBHOOK_SECRET` | *(empty)* | Optional HMAC / token secret for GitHub & GitLab PR webhooks |

---

## 3. HTTPS Reverse Proxy (Caddy & Nginx)

### Caddy (Automatic HTTPS)
```caddyfile
ospec.your-company.com {
    reverse_proxy 127.0.0.1:3456 {
        flush_interval -1
    }
}
```

### Nginx (Disable Buffering for Real-Time SSE & Streaming Activity Cards)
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

        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 3600s;
    }
}
```

---

## 4. 4-Role Team RBAC, Personal Passwords & Instant Session/PAT Revocation

Open **Settings (`⌘/Ctrl+,`) → Members & Access** to configure team governance:

1. **Personal Password Isolation**:
   - Passwords are stored using salted `scrypt` hashes.
   - **Shared-Password Takeover Prevention**: Once any `owner` or `member` sets a personal password, the shared initial `teamPassword` is permanently blocked from authenticating into that account.
2. **4-Role Permission Matrix**:
   - **`owner`**: Full administrative control (auth policy, all roles including owners, project deletion, full DB backup/restore).
   - **`maintainer`**: Create/configure projects, approve/reject manual gates, merge branches, save global templates, promote global docs, review AI knowledge proposals, manage notification webhooks (cannot modify `owner` accounts).
   - **`member`**: Plan tasks, claim leases, dispatch personal AI CLIs, submit deliverables, propose knowledge, and change own personal password (cannot tamper with billing rates, concurrency quotas, or webhook secrets).
   - **`viewer`**: Strict read-only visibility across dashboards, DAG, Kanban, files, and Git diffs (cannot mint write PATs, register bridges, or receive `request_secret` prompts).
3. **Visual PAT Lifecycle & Instant Offboarding**:
   - Mint scoped PATs (`rd_pat_...`) visually with fine-grained scopes (`tasks:read`, `tasks:plan`, `tasks:execute`, `kb:read`, `kb:propose`, `repos:read`) and optional project whitelists.
   - Disabling, deleting, or demoting a user to `viewer` **immediately** deletes active web/mobile sessions, disconnects active Workstation Bridges, and revokes/strips write-scoped PATs.

---

## 5. Pairing Teammate Workstations & Strict Bridge Isolation

- **Via Desktop Client (Zero CLI Needed)**: Switch to **Cloud Mode** in the Electron app and enter the server URL + credentials—the desktop client pairs directly via built-in native `fetch`.
- **Via CLI**:
  ```bash
  cd ~/work/core-service
  ospec connect https://ospec.your-company.com --member "alice" --password "YourPersonalPassword"
  ospec bridge status
  ```
- **Strict Per-Member Isolation (`strictActorIsolation`)**: Remote Member B never falls back to Member A's workstation bridge or the cloud host's local `.ospec/` files; cross-member `bridgeId` hijacking is blocked (`403 BRIDGE_ID_CONFLICT`), project-scoped PATs cannot register wildcard `'*'` bridges, and read-only bridges cannot invoke `runner.spawn`.
