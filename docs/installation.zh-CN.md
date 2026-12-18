# 全平台安装与源码构建指南（macOS / Windows / Linux / 桌面端 / iOS & Android）

[English](installation.md) | **简体中文** | [返回中文主文档](README.zh-CN.md)

---

## 一、运行环境要求

- **操作系统**：macOS（Apple Silicon M1–M4 & Intel）、Windows 10/11（PowerShell / Git Bash / WSL2）、Linux（Ubuntu / Debian / Arch / RHEL）、Apple iOS / iPadOS、Android。
- **Node.js 版本**：
  - 执行 `ospec` CLI 子命令：Node.js `>= 18`
  - 运行工作台服务端（`ospec server start` 或 `pnpm start`）：Node.js `>= 22.5`（直接复用 Node 原生内置 `node:sqlite`，零 C++ 原生编译报错）
  - **独立打包 Electron 桌面客户端**：自带 Node 运行时回退（`ELECTRON_RUN_AS_NODE=1`），普通用户电脑即使未安装 Node.js 22.5+ 也可直接双击运行本地工作台。
- **Git**：`>= 2.25`（用于零拷贝 `git worktree` 并发隔离、Diff 审查与无损 `ospec-checkpoint/*` 安全快照）。
- **本地 AI CLI（按需任选其一或多个，均无需填 API Key）**：
  - T3 Code / Claude Code（`claude`） / OpenAI Codex（`codex`） / Antigravity（`agy`） / Gemini CLI（`gemini`） / Cursor Agent / OpenCode / Aider / Qwen Code / Kimi Code / Block Goose。

---

## 二、标准快速安装（npm / pnpm 全局安装）

```bash
# 1. 全局安装 Ospec 4.1 CLI 与工作台
npm install -g @clawplays/ospec-cli

# 2. 一键将 Ospec 协同技能安装到本机已有的全部 AI 工具（T3 / Claude / Codex / Agy / Cursor）
ospec skill install --all
ospec skill status --all

# 3. 启动桌面客户端或本地 Web 服务
ospec desktop          # 优先唤起 Electron 客户端，未安装则唤起无边框 Chrome/Edge/Brave 应用窗口
# 或
ospec server start     # 后台守护启动 http://127.0.0.1:3456
```

---

## 三、从源码开发与打包全平台客户端

### 1. 克隆并启动 Web + Hono 协同工作台（开发态与生产态）
```bash
pnpm install

# 开发态热更新（同时启动 Hono 后端 API 与 Vite 前端）
pnpm dev

# 类型检查与全量自动化测试（17 套测试集 / 163+ 用例）
pnpm typecheck
pnpm test

# 构建自包含生产发行包（前端 dist/ + server.mjs + mcp-stdio.mjs + memory-worker.mjs）
pnpm build:release
```

### 2. 打包原生 Electron 桌面客户端（macOS / Windows / Linux）
详见 [desktop/README.md](../desktop/README.md)：
```bash
# 先在仓库根目录构建发行包资源
pnpm build:release

# 进入 desktop/ 启动或打包对应平台安装包
cd desktop
npm install
npm start              # 本地开发调试桌面客户端
npm run dist:win       # Windows (.exe NSIS 安装包 + 便携版)
npm run dist:mac       # macOS (.dmg + .zip，支持 arm64 & x64)
npm run dist:linux     # Linux (.AppImage + .deb + .tar.gz)
```

### 3. 安装或编译手机与平板客户端（Apple iOS / iPadOS · Android）
详见 [mobile/README.md](../mobile/README.md)：
- **10 秒免编译 PWA 安装（推荐）**：打开工作台 **设置（`⌘/Ctrl+,`）→ 共享与访问**，开启局域网访问（或访问团队 HTTPS 域名），手机扫码并输入 **6 位单次配对 PIN 码**；iOS Safari 点「分享 → 添加到主屏幕」，Android 点「安装应用」，即可获得适配灵动岛与手势安全区的 `100dvh` 原生级全屏 App。
- **Capacitor 原生 `.ipa` / `.apk` 构建**：
  ```bash
  pnpm build
  cd mobile
  npm install
  npm run ios:init && npm run sync && npm run ios:open         # macOS + Xcode 导出 .ipa / TestFlight
  npm run android:init && npm run sync && npm run android:open # Android Studio 编译 .apk
  ```
