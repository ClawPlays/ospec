# Ospec 4.1 原生桌面客户端 (`desktop/`) — macOS · Windows · Linux

[返回英文主文档](../README.md) | [返回中文主文档](../docs/README.zh-CN.md)

`desktop/` 是 **Ospec 4.1** 基于 **Electron 35** 的跨平台原生桌面客户端工程，同时担当**个人本地免密钥 AI 协同 IDE** 与**多人团队云端工作站桥接器（Personal Workstation Bridge）**。

---

## 一、核心架构特性

1. **自包含零依赖本地服务守护（`ELECTRON_RUN_AS_NODE=1`）**：
   - 打包时自动内嵌前端静态产物与后端单文件发行包（`server.mjs`、`mcp-stdio.mjs`、`memory-worker.mjs`）。
   - 若用户本机未安装 Node.js `>= 22.5`，桌面主进程自动复用 Electron 内置 Node 运行时拉起本地 Hono + `node:sqlite` 守护服务，普通开发者开箱双击即用。
2. **单机（Local）⇄ 团队云端（Cloud Relay）双模无缝切换**：
   - **本地单机模式**：直连本机 `127.0.0.1` 工作台守护进程，直接调用本机已登录的 `Claude Code`、`Codex`、`Antigravity / Gemini`、`Cursor`、`OpenCode` 等 CLI。
   - **团队云端模式（内置原生 `fetch` 免 CLI 配对）**：输入团队服务器 `https://...` 地址、成员账号与密码即可通过内置原生 `fetch` 完成配对认证并挂载个人工作站桥接——**完全不依赖外部全局 CLI 是否已安装**。
3. **原生桌面交互与系统级集成**：
   - 无边框沉浸式标题栏（自适应 6 套冷暖明暗主题皮肤）、原生文件夹选择器（`⌘/Ctrl+Shift+O`）与文件夹拖拽秒接入。
   - 系统托盘常驻保活（关闭窗口后台继续执行多波次 DAG 任务与工作站桥接）及操作系统登录开机自启开关。
4. **严格的 IPC 安全边界**：
   - 全部 `ipcMain.handle` 处理器均强制执行 `isTrustedIpcSender` 来源帧校验（空 `frameUrl` 或非授信本地/当前绑定云端源一律拦截），并对 `switchMode` 的 `cloudUrl` 强制校验 `http://` / `https://` 协议，彻底阻断恶意页面跨源调用本机能力。

---

## 二、本地开发调试与多平台打包命令

### 1. 前置构建（在仓库根目录执行）
打包桌面端前，先在仓库根目录构建前端资源与自包含后端 Bundle：
```bash
pnpm install
pnpm build:release
```

### 2. 启动桌面端开发态
```bash
cd desktop
npm install
npm start
```

### 3. 编译各操作系统安装包（基于 `electron-builder`）
```bash
cd desktop

# 仅打包免安装目录用于快速烟雾验证
npm run pack

# Windows（生成 NSIS .exe 安装程序 + Portable 便携版）
npm run dist:win

# macOS（生成 Apple Silicon arm64 & Intel x64 .dmg 与 .zip）
npm run dist:mac

# Linux（生成 .AppImage、.deb 与 .tar.gz）
npm run dist:linux
```

构建产物默认输出至 `desktop/release/`（不会污染 Git 工作树）。
