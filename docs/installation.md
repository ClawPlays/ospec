# Cross-Platform Installation & Build Guide (macOS, Windows, Linux, Desktop & Mobile)

**English** | [简体中文](installation.zh-CN.md) | [Back to Main README](../README.md)

---

## 1. Prerequisites

- **Operating Systems**: macOS (Apple Silicon & Intel), Windows 10/11 (PowerShell / Git Bash / WSL2), Linux (Ubuntu / Debian / Arch / RHEL), Apple iOS / iPadOS, Android.
- **Node.js**:
  - `>= 18` for `ospec` CLI commands
  - `>= 22.5` for running the local/cloud Workbench Server (`ospec server start` / `pnpm start`, powered by native `node:sqlite` with zero native C++ addon compilation issues)
  - **Packaged Electron Desktop App**: Bundles its own Node runtime fallback (`ELECTRON_RUN_AS_NODE=1`), so end users do not need Node 22.5+ pre-installed.
- **Git**: `>= 2.25` (used for zero-copy `git worktree` isolation, visual diffs, and non-destructive `ospec-checkpoint/*` snapshots).
- **Local AI Coding CLIs (Any 1 or more, zero API keys needed)**:
  - T3 Code, Claude Code (`claude`), OpenAI Codex (`codex`), Antigravity (`agy`), Gemini CLI (`gemini`), Cursor Agent, OpenCode, Aider, Qwen Code, Kimi Code, Block Goose.

---

## 2. Quick Global Install (npm)

```bash
# 1. Install Ospec 4.1 CLI & Workbench globally
npm install -g @clawplays/ospec-cli

# 2. Sync managed skills to all detected AI tools on your machine
ospec skill install --all
ospec skill status --all

# 3. Launch Desktop Client or Web Daemon
ospec desktop          # Opens Electron app if installed, or frameless Chrome/Edge/Brave --app window
# or
ospec server start     # Starts background daemon on http://127.0.0.1:3456
```

---

## 3. Building from Source (Web, Desktop & Mobile)

### 1. Workbench Server & Web UI
```bash
pnpm install
pnpm dev            # Run Hono API + Vite Web UI with hot reload
pnpm typecheck      # Verify server & web TypeScript configs
pnpm test           # Run full Vitest suite (17 suites / 163+ tests)
pnpm build:release  # Build web dist/ + self-contained server.mjs / mcp-stdio.mjs / memory-worker.mjs
```

### 2. Native Electron Desktop Client ([desktop/README.md](../desktop/README.md))
```bash
pnpm build:release
cd desktop
npm install
npm start           # Launch Electron client locally
npm run dist:win    # Build Windows .exe NSIS + portable
npm run dist:mac    # Build macOS .dmg + .zip (arm64 & x64)
npm run dist:linux  # Build Linux .AppImage + .deb + .tar.gz
```

### 3. Mobile App — iOS / iPadOS & Android ([mobile/README.md](../mobile/README.md))
- **10-Second Zero-Compile PWA (Recommended)**: Open **Settings (`⌘/Ctrl+,`) → Sharing & Access**, enable LAN access (or connect to your HTTPS team server), scan the QR code, enter the **6-digit single-use pairing PIN**, and tap **Add to Home Screen** (iOS Safari) or **Install App** (Android) for a `100dvh` Dynamic Island–aware full-screen app.
- **Native Capacitor v6 `.ipa` / `.apk`**:
  ```bash
  pnpm build
  cd mobile
  npm install
  npm run ios:init && npm run sync && npm run ios:open
  npm run android:init && npm run sync && npm run android:open
  ```
