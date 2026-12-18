'use strict';

const {
  app,
  BrowserWindow,
  Menu,
  Notification,
  Tray,
  WebContentsView,
  dialog,
  ipcMain,
  nativeImage,
  screen,
  session,
  shell,
} = require('electron');
const { execFileSync, spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const DEFAULT_LOCAL_PORT = Number(process.env.OSPEC_PORT || 3456);

if (process.platform === 'win32') {
  app.setAppUserModelId('ai.ospec.desktop');
}

/**
 * Hydrate full login-shell PATH on macOS (.app launched from Finder/Spotlight/Dock) & Linux (.desktop/AppImage)
 * so Homebrew (`/opt/homebrew/bin`), nvm, fnm, volta, bun, cargo, and local AI CLIs (`claude`, `codex`, `gemini`, `cursor`)
 * are always discoverable even outside a terminal session.
 */
function hydratePosixGuiPath() {
  if (process.platform === 'win32') return;
  const home = os.homedir();
  const extraDirs = [
    '/opt/homebrew/bin',
    '/opt/homebrew/sbin',
    '/usr/local/bin',
    '/usr/local/sbin',
    path.join(home, '.local', 'bin'),
    path.join(home, '.bun', 'bin'),
    path.join(home, '.volta', 'bin'),
    path.join(home, '.cargo', 'bin'),
    path.join(home, '.local', 'share', 'mise', 'shims'),
    path.join(home, '.asdf', 'shims'),
    path.join(home, 'Library', 'pnpm'),
    path.join(home, '.local', 'share', 'pnpm'),
  ];

  // Probe latest nvm Node bin if ~/.nvm exists
  try {
    const nvmDir = path.join(home, '.nvm', 'versions', 'node');
    if (fs.existsSync(nvmDir)) {
      const versions = fs
        .readdirSync(nvmDir)
        .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
      if (versions[0]) {
        extraDirs.unshift(path.join(nvmDir, versions[0], 'bin'));
      }
    }
  } catch {
    // ignore
  }

  // Probe user login shell PATH (macOS zsh/bash or Linux bash/zsh) with short timeout
  const shellBin = process.env.SHELL || (process.platform === 'darwin' ? '/bin/zsh' : '/bin/bash');
  try {
    const loginOut = execFileSync(
      shellBin,
      ['-ilc', 'printf "__OSPEC_PATH_START__%s__OSPEC_PATH_END__" "$PATH"'],
      {
        encoding: 'utf8',
        timeout: 2200,
        stdio: ['ignore', 'pipe', 'ignore'],
      },
    );
    const match = /__OSPEC_PATH_START__([\s\S]*?)__OSPEC_PATH_END__/.exec(loginOut);
    if (match && match[1]) {
      for (const seg of match[1].split(':')) {
        if (seg && seg.trim()) extraDirs.push(seg.trim());
      }
    }
  } catch {
    // Fall back to curated POSIX directories above
  }

  const currentSegs = (process.env.PATH || '/usr/bin:/bin:/usr/sbin:/sbin')
    .split(':')
    .map((s) => s.trim())
    .filter(Boolean);
  const merged = Array.from(new Set([...extraDirs, ...currentSegs]));
  process.env.PATH = merged.join(':');
}

hydratePosixGuiPath();

function getOspecHomeDir() {
  const custom = process.env.OSPEC_HOME && process.env.OSPEC_HOME.trim();
  return custom ? path.resolve(custom) : path.join(os.homedir(), '.ospec');
}

function pickBuiltInCdpPort() {
  let preferred = 9222;
  try {
    const flowCfgPath = path.join(getOspecHomeDir(), 'google-flow.json');
    if (fs.existsSync(flowCfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(flowCfgPath, 'utf8'));
      if (parsed && typeof parsed.cdpUrl === 'string') {
        const u = new URL(parsed.cdpUrl);
        const p = Number(u.port);
        if (Number.isFinite(p) && p > 0) preferred = p;
      }
    }
  } catch {
    // fallback to 9222
  }
  const candidates = Array.from(new Set([preferred, 9222, 9229, 9230]));
  for (const pt of candidates) {
    try {
      const out = execFileSync(
        process.execPath,
        [
          '-e',
          `const net=require('net');const s=net.createServer();s.once('error',()=>process.exit(1));s.listen(${pt},'127.0.0.1',()=>{s.close(()=>process.exit(0));});`,
        ],
        {
          env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
          stdio: 'ignore',
          timeout: 700,
          windowsHide: true,
        },
      );
      void out;
      return pt;
    } catch {
      // port occupied, try next candidate
    }
  }
  return preferred;
}

const BUILTIN_CDP_PORT = pickBuiltInCdpPort();
app.commandLine.appendSwitch('remote-debugging-port', String(BUILTIN_CDP_PORT));
app.commandLine.appendSwitch('remote-debugging-address', '127.0.0.1');
app.commandLine.appendSwitch('disable-blink-features', 'AutomationControlled');

function getDesktopConfigPath() {
  return path.join(getOspecHomeDir(), 'desktop.json');
}

function readDesktopConfig() {
  const defaults = {
    mode: process.env.OSPEC_CLOUD_URL ? 'cloud' : 'local',
    port: DEFAULT_LOCAL_PORT,
    allowLanAccess: true,
    cloudUrl: process.env.OSPEC_CLOUD_URL || null,
    pairedMemberName: null,
    pairedMemberRole: null,
    minimizeToTray: true,
    launchAtLogin: false,
    lastIsDark: false,
    windowBounds: null,
  };
  const cfgPath = getDesktopConfigPath();
  if (!fs.existsSync(cfgPath)) return defaults;
  try {
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    return { ...defaults, ...parsed };
  } catch {
    return defaults;
  }
}

function writeDesktopConfig(next) {
  const cfgPath = getDesktopConfigPath();
  fs.mkdirSync(path.dirname(cfgPath), { recursive: true });
  fs.writeFileSync(cfgPath, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
}

function resolveAssetPath(fileName) {
  const candidate = path.join(__dirname, 'assets', fileName);
  return fs.existsSync(candidate) ? candidate : null;
}

function resolveBundledWorkbenchEntry() {
  const candidates = [
    process.resourcesPath ? path.join(process.resourcesPath, 'workbench-app', 'server.mjs') : '',
    path.resolve(__dirname, '..', 'dist', 'workbench-app', 'server.mjs'),
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

function resolveBundledCliRoot() {
  const candidates = [
    process.resourcesPath ? path.join(process.resourcesPath, 'ospec-runtime') : '',
    process.resourcesPath ? path.join(process.resourcesPath, 'cli-dist', '..') : '',
    path.resolve(__dirname, '..'),
  ].filter(Boolean);
  for (const root of candidates) {
    if (fs.existsSync(path.join(root, 'dist', 'cli.js'))) {
      return root;
    }
  }
  return null;
}

function resolveBundledCliDistFile(...segments) {
  const cliRoot = resolveBundledCliRoot();
  if (cliRoot) {
    const p = path.join(cliRoot, 'dist', ...segments);
    if (fs.existsSync(p)) return p;
  }
  if (process.resourcesPath) {
    const legacy = path.join(process.resourcesPath, 'cli-dist', ...segments);
    if (fs.existsSync(legacy)) return legacy;
  }
  return null;
}

let cachedNodeRuntime = null;
function resolveNodeRuntimeForServer() {
  if (cachedNodeRuntime) return cachedNodeRuntime;
  const candidates =
    process.platform === 'win32'
      ? [
          path.join(process.env.ProgramFiles || 'C:\\Program Files', 'nodejs', 'node.exe'),
          'node.exe',
        ]
      : ['node', '/opt/homebrew/bin/node', '/usr/local/bin/node', '/usr/bin/node'];

  for (const bin of candidates) {
    try {
      execFileSync(bin, ['-e', 'require("node:sqlite")'], {
        stdio: 'ignore',
        timeout: 1800,
        windowsHide: true,
      });
      cachedNodeRuntime = { command: bin, asElectronNode: false };
      return cachedNodeRuntime;
    } catch {
      // try next candidate
    }
  }

  cachedNodeRuntime = { command: process.execPath, asElectronNode: true };
  return cachedNodeRuntime;
}

function listLocalNetworkUrls(port) {
  const candidates = [];
  const virtualAdapterRe =
    /vethernet|wsl|hyper-v|docker|vmware|virtualbox|vbox|loopback|clash|mihomo|meta|sing-box|utun|tun|tap/i;
  try {
    const nets = os.networkInterfaces();
    for (const name of Object.keys(nets)) {
      const isVirtualIf = virtualAdapterRe.test(name);
      const entries = nets[name] || [];
      for (const net of entries) {
        const fam = typeof net.family === 'string' ? net.family : net.family === 4 ? 'IPv4' : '';
        const ip = net.address || '';
        if (
          fam !== 'IPv4' ||
          net.internal ||
          !ip ||
          ip.startsWith('169.254.') ||
          ip.startsWith('198.18.') ||
          ip.startsWith('198.19.')
        ) {
          continue;
        }
        if (isVirtualIf && !ip.startsWith('192.168.')) continue;
        let priority = 50;
        if (ip.startsWith('192.168.')) priority = 10;
        else if (ip.startsWith('10.')) priority = 20;
        else if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) priority = ip.endsWith('.1') ? 45 : 30;
        else if (ip.startsWith('100.')) priority = 40;
        candidates.push({ url: `http://${ip}:${port}`, priority });
      }
    }
  } catch {
    // ignore
  }
  candidates.sort((a, b) => a.priority - b.priority);
  return Array.from(new Set(candidates.map((c) => c.url)));
}

// ============================================================================
// Auto-Integrate Built-in Ospec Workflow + CLI Shim + 4-Client AI Skills
// ============================================================================
let toolchainState = {
  cliReady: false,
  cliBinDir: null,
  skillsSyncedCount: 0,
  providersSynced: [],
  lastSyncedAt: null,
};

async function autoIntegrateOspecToolchain() {
  const ospecHome = getOspecHomeDir();
  const binDir = path.join(ospecHome, 'bin');
  fs.mkdirSync(binDir, { recursive: true });

  // Prepend ~/.ospec/bin to current process PATH so any child Runner / Bridge finds `ospec` immediately
  const pathSep = process.platform === 'win32' ? ';' : ':';
  const currentPath = process.env.PATH || process.env.Path || '';
  if (!currentPath.toLowerCase().includes(binDir.toLowerCase())) {
    process.env.PATH = `${binDir}${pathSep}${currentPath}`;
  }

  const cliEntry = resolveBundledCliDistFile('cli.js');
  let cliReady = false;
  if (cliEntry) {
    const runtime = resolveNodeRuntimeForServer();
    if (process.platform === 'win32') {
      const cmdShim = path.join(binDir, 'ospec.cmd');
      const cmdContent = runtime.asElectronNode
        ? `@echo off\r\nsetlocal\r\nset ELECTRON_RUN_AS_NODE=1\r\n"${runtime.command}" "${cliEntry}" %*\r\n`
        : `@echo off\r\n"${runtime.command}" "${cliEntry}" %*\r\n`;
      fs.writeFileSync(cmdShim, cmdContent, 'utf8');
    }
    const shShim = path.join(binDir, 'ospec');
    const shContent = runtime.asElectronNode
      ? `#!/usr/bin/env sh\nELECTRON_RUN_AS_NODE=1 exec "${runtime.command}" "${cliEntry}" "$@"\n`
      : `#!/usr/bin/env sh\nexec "${runtime.command}" "${cliEntry}" "$@"\n`;
    fs.writeFileSync(shShim, shContent, { encoding: 'utf8', mode: 0o755 });
    cliReady = true;
  }

  // Auto-sync all built-in Ospec Skills to Claude Code, Codex, Gemini/Antigravity, and Cursor
  const skillCmdPath = resolveBundledCliDistFile('commands', 'SkillCommand.js');
  let skillsSyncedCount = 0;
  const providerSet = new Set();
  if (skillCmdPath) {
    try {
      const { SkillCommand, MANAGED_PROVIDERS, MANAGED_SKILLS } = require(skillCmdPath);
      const skillCmd = new SkillCommand();
      const providers = Array.isArray(MANAGED_PROVIDERS)
        ? MANAGED_PROVIDERS
        : ['codex', 'claude', 'agy', 'cursor'];
      const skills = Array.isArray(MANAGED_SKILLS)
        ? MANAGED_SKILLS
        : ['ospec', 'ospec-workbench'];
      for (const provider of providers) {
        for (const sk of skills) {
          try {
            const res = await skillCmd.installSkill(provider, sk, undefined);
            skillsSyncedCount += 1;
            providerSet.add(res.providerLabel || provider);
          } catch {
            // best-effort across providers
          }
        }
      }
      if (typeof skillCmd.cleanupLegacyPluginSkills === 'function') {
        await skillCmd.cleanupLegacyPluginSkills().catch(() => undefined);
      }
    } catch {
      // ignore if dev build mid-compile
    }
  }

  toolchainState = {
    cliReady,
    cliBinDir: binDir,
    skillsSyncedCount,
    providersSynced: Array.from(providerSet),
    lastSyncedAt: new Date().toISOString(),
  };
  return toolchainState;
}

async function probeLocalHealth(port) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 1500);
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/health`, { signal: ctrl.signal });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

let mainWindow = null;
let tray = null;
let embeddedServerChild = null;
let startingEmbeddedServer = null;
let lastServerCrashHealAt = 0;
let quitting = false;
let desktopConfig = readDesktopConfig();

function stopEmbeddedLocalServer() {
  if (embeddedServerChild && !embeddedServerChild.killed) {
    const pid = embeddedServerChild.pid;
    try {
      if (process.platform === 'win32' && pid) {
        execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], {
          stdio: 'ignore',
          timeout: 3000,
          windowsHide: true,
        });
      } else if (pid) {
        try {
          process.kill(-pid, 'SIGTERM');
        } catch {
          embeddedServerChild.kill('SIGTERM');
        }
      } else {
        embeddedServerChild.kill('SIGTERM');
      }
    } catch {
      try {
        embeddedServerChild.kill('SIGTERM');
      } catch {
        // ignore
      }
    }
  }
  embeddedServerChild = null;
}

async function ensureLocalWorkbenchServer(port, forceRestart = false) {
  if (startingEmbeddedServer && !forceRestart) {
    return startingEmbeddedServer;
  }

  const launchTask = (async () => {
    if (forceRestart) {
      stopEmbeddedLocalServer();
    } else if (await probeLocalHealth(port)) {
      return `http://127.0.0.1:${port}`;
    }

    const serverMjs = resolveBundledWorkbenchEntry();
    if (serverMjs) {
      const ospecHome = getOspecHomeDir();
      const dataDir = path.join(ospecHome, 'data');
      const logDir = path.join(ospecHome, 'logs');
      fs.mkdirSync(dataDir, { recursive: true });
      fs.mkdirSync(logDir, { recursive: true });
      const dbPath = path.join(dataDir, 'workbench.db');
      const logPath = path.join(logDir, 'desktop-server.log');
      const runtime = resolveNodeRuntimeForServer();
      const bindHost = desktopConfig.allowLanAccess !== false ? '0.0.0.0' : '127.0.0.1';

      const childEnv = {
        ...process.env,
        PORT: String(port),
        HOST: bindHost,
        NODE_ENV: 'production',
        OSPEC_DB_PATH: dbPath,
        WORKBENCH_DB_PATH: dbPath,
        OSPEC_DAEMON_LOG_FILE: logPath,
        OSPEC_DESKTOP_HOST: '1',
        OSPEC_BUILTIN_CDP_PORT: String(BUILTIN_CDP_PORT),
      };
      if (runtime.asElectronNode) {
        childEnv.ELECTRON_RUN_AS_NODE = '1';
      }

      const child = spawn(runtime.command, [serverMjs], {
        cwd: path.dirname(serverMjs),
        stdio: 'ignore',
        windowsHide: true,
        env: childEnv,
      });
      embeddedServerChild = child;
      child.on('error', () => undefined);
      child.once('exit', () => {
        if (embeddedServerChild === child) {
          embeddedServerChild = null;
        }
        // Auto-heal unexpected embedded server exit while Ospec desktop is running in local mode
        if (!quitting && desktopConfig.mode !== 'cloud') {
          const now = Date.now();
          const backoffMs = now - lastServerCrashHealAt < 8000 ? 4000 : 1200;
          lastServerCrashHealAt = now;
          setTimeout(() => {
            if (!quitting && desktopConfig.mode !== 'cloud') {
              void ensureLocalWorkbenchServer(desktopConfig.port || DEFAULT_LOCAL_PORT);
            }
          }, backoffMs).unref();
        }
      });

      for (let i = 0; i < 30; i += 1) {
        if (await probeLocalHealth(port)) break;
        await new Promise((r) => setTimeout(r, 200));
      }
    }
    return `http://127.0.0.1:${port}`;
  })();

  startingEmbeddedServer = launchTask;
  try {
    return await launchTask;
  } finally {
    if (startingEmbeddedServer === launchTask) {
      startingEmbeddedServer = null;
    }
  }
}

function ensureCloudPersonalBridge(cloudUrl) {
  if (!cloudUrl) return false;
  const bridgeModPath = resolveBundledCliDistFile('commands', 'BridgeCommand.js');
  if (!bridgeModPath) return false;
  try {
    const bridgeMod = require(bridgeModPath);
    if (typeof bridgeMod.ensurePersonalBridgeDaemon === 'function') {
      const res = bridgeMod.ensurePersonalBridgeDaemon({
        workbenchUrl: cloudUrl,
        allowRunner: true,
      });
      return Boolean(res && (res.started || res.pid));
    }
  } catch {
    // ignore if credentials not paired yet
  }
  return false;
}

async function pairWithRelayServer(payload) {
  const rawUrl = String(payload.serverUrl || '').trim().replace(/\/+$/, '');
  const member = String(payload.member || '').trim() || os.userInfo().username || 'member';
  const password = payload.password ? String(payload.password) : undefined;
  const switchWindow = payload.switchWindow !== false;

  if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
    throw new Error('请输入有效的团队中转服务器地址（以 http:// 或 https:// 开头）');
  }

  const clientModPath = resolveBundledCliDistFile('workbench', 'client.js');
  const configModPath = resolveBundledCliDistFile('workbench', 'config.js');
  let manifest = null;
  let paired = null;

  if (clientModPath && configModPath) {
    const { WorkbenchClient } = require(clientModPath);
    const { saveWorkbenchCredential } = require(configModPath);
    const client = new WorkbenchClient(rawUrl, null);
    manifest = await client.getManifest();
    paired = await client.pairMember({
      member,
      password,
      machineName: os.hostname(),
    });
    saveWorkbenchCredential(rawUrl, paired.token);
  } else {
    const manifestRes = await fetch(`${rawUrl}/api/connect/manifest`, {
      headers: { Accept: 'application/json' },
    }).catch(() => null);
    if (manifestRes && manifestRes.ok) {
      manifest = await manifestRes.json().catch(() => null);
    }
    const pairRes = await fetch(`${rawUrl}/api/connect/pair`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        member,
        password,
        machineName: os.hostname(),
      }),
    });
    const pairData = await pairRes.json().catch(() => ({}));
    if (!pairRes.ok || !pairData || !pairData.token) {
      throw new Error(
        (pairData && (pairData.error || pairData.message)) ||
          `配对团队服务器失败 (HTTP ${pairRes.status})`,
      );
    }
    paired = pairData;
    try {
      const homeDir = getOspecHomeDir();
      fs.mkdirSync(homeDir, { recursive: true });
      const credPath = path.join(homeDir, 'credentials.json');
      let existingCreds = { defaultUrl: rawUrl, servers: {} };
      if (fs.existsSync(credPath)) {
        try {
          const parsed = JSON.parse(fs.readFileSync(credPath, 'utf8'));
          if (parsed && typeof parsed === 'object') {
            existingCreds = {
              defaultUrl: rawUrl,
              servers: parsed.servers && typeof parsed.servers === 'object' ? parsed.servers : {},
            };
          }
        } catch {
          // ignore corrupt credentials file
        }
      }
      existingCreds.defaultUrl = rawUrl;
      existingCreds.servers[rawUrl] = {
        token: paired.token,
        actorId: paired.actor ? paired.actor.id : null,
        pairedAt: new Date().toISOString(),
      };
      fs.writeFileSync(credPath, `${JSON.stringify(existingCreds, null, 2)}\n`, {
        encoding: 'utf8',
        mode: 0o600,
      });
    } catch {
      // non-fatal credential persistence warning
    }
  }
  ensureCloudPersonalBridge(rawUrl);

  desktopConfig = {
    ...desktopConfig,
    cloudUrl: rawUrl,
    pairedMemberName: paired.actor ? paired.actor.name : member,
    pairedMemberRole: paired.actor ? paired.actor.role : null,
    mode: switchWindow ? 'cloud' : desktopConfig.mode,
  };
  writeDesktopConfig(desktopConfig);
  rebuildTrayMenu();

  if (switchWindow && mainWindow) {
    await mainWindow.loadURL(rawUrl);
  }

  return {
    paired: true,
    workbenchName: manifest ? manifest.workbenchName : 'Ospec',
    serverUrl: rawUrl,
    actor: paired.actor || { name: member },
    mode: desktopConfig.mode,
  };
}

function createTrayIcon() {
  const trayPng = resolveAssetPath('tray.png') || resolveAssetPath('icon.png');
  if (trayPng) {
    const img = nativeImage.createFromPath(trayPng);
    if (!img.isEmpty()) {
      return process.platform === 'darwin' ? img.resize({ width: 18, height: 18 }) : img;
    }
  }
  return nativeImage.createEmpty();
}

function configureNativeMenu() {
  if (process.platform === 'darwin') {
    const template = [
      {
        label: app.name,
        submenu: [
          { role: 'about', label: '关于 Ospec' },
          { type: 'separator' },
          {
            label: '偏好设置…',
            accelerator: 'CmdOrCtrl+,',
            click: () => {
              if (mainWindow && !mainWindow.isDestroyed()) {
                mainWindow.show();
                mainWindow.webContents.send('ospec:menu-action', 'open-settings');
              }
            },
          },
          { type: 'separator' },
          { role: 'hide', label: '隐藏 Ospec' },
          { role: 'hideOthers', label: '隐藏其他' },
          { role: 'unhide', label: '全部显示' },
          { type: 'separator' },
          {
            label: '退出 Ospec',
            accelerator: 'CmdOrCtrl+Q',
            click: () => {
              quitting = true;
              app.quit();
            },
          },
        ],
      },
      {
        label: '文件',
        submenu: [
          {
            label: '新建或接入项目…',
            accelerator: 'CmdOrCtrl+N',
            click: () => {
              if (mainWindow && !mainWindow.isDestroyed()) {
                mainWindow.show();
                mainWindow.webContents.send('ospec:menu-action', 'new-project');
              }
            },
          },
          {
            label: '打开本地项目文件夹…',
            accelerator: 'CmdOrCtrl+O',
            click: () => {
              if (mainWindow && !mainWindow.isDestroyed()) {
                mainWindow.show();
                mainWindow.webContents.send('ospec:menu-action', 'open-folder');
              }
            },
          },
        ],
      },
      {
        label: '编辑',
        submenu: [
          { role: 'undo' },
          { role: 'redo' },
          { type: 'separator' },
          { role: 'cut' },
          { role: 'copy' },
          { role: 'paste' },
          { role: 'selectAll' },
        ],
      },
      {
        label: '视图',
        submenu: [
          { role: 'reload' },
          { role: 'toggleDevTools' },
          { type: 'separator' },
          { role: 'resetZoom' },
          { role: 'zoomIn' },
          { role: 'zoomOut' },
          { type: 'separator' },
          { role: 'togglefullscreen' },
        ],
      },
      {
        label: '窗口',
        submenu: [
          { role: 'minimize', label: '最小化' },
          { role: 'zoom', label: '缩放' },
          { type: 'separator' },
          { role: 'front', label: '前置全部窗口' },
        ],
      },
    ];
    Menu.setApplicationMenu(Menu.buildFromTemplate(template));
  } else {
    Menu.setApplicationMenu(null);
  }
}

function rebuildTrayMenu() {
  if (!tray) return;
  const isCloud = desktopConfig.mode === 'cloud' && Boolean(desktopConfig.cloudUrl);
  const menu = Menu.buildFromTemplate([
    {
      label: '打开 Ospec 主窗口',
      click: () => {
        if (mainWindow) {
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.show();
          mainWindow.focus();
        }
      },
    },
    { type: 'separator' },
    {
      label: `当前模式：${isCloud ? `☁️ 团队中转协同 (${desktopConfig.cloudUrl})` : `🟢 单机本机直连 (:${desktopConfig.port})`}`,
      enabled: false,
    },
    {
      label: '切换为单机本机模式',
      type: 'radio',
      checked: !isCloud,
      click: () => {
        void switchMode({ mode: 'local' });
      },
    },
    {
      label: desktopConfig.cloudUrl
        ? `切换为团队中转服务器 (${desktopConfig.cloudUrl})`
        : '团队中转服务器（在客户端设置中一键配对）',
      type: 'radio',
      checked: isCloud,
      enabled: Boolean(desktopConfig.cloudUrl),
      click: () => {
        if (desktopConfig.cloudUrl) {
          void switchMode({ mode: 'cloud', cloudUrl: desktopConfig.cloudUrl });
        }
      },
    },
    { type: 'separator' },
    {
      label: '重新同步内置 Ospec CLI 与全套 AI Skill',
      click: () => {
        void autoIntegrateOspecToolchain();
      },
    },
    {
      label: '关闭窗口时最小化到系统托盘',
      type: 'checkbox',
      checked: desktopConfig.minimizeToTray !== false,
      click: (item) => {
        updateDesktopPrefs({ minimizeToTray: item.checked });
      },
    },
    {
      label: '开机自动启动 Ospec 客户端与中转桥',
      type: 'checkbox',
      checked: Boolean(desktopConfig.launchAtLogin),
      click: (item) => {
        updateDesktopPrefs({ launchAtLogin: item.checked });
      },
    },
    {
      label: '打开本机运行日志目录 (~/.ospec/logs)',
      click: () => {
        const logDir = path.join(getOspecHomeDir(), 'logs');
        fs.mkdirSync(logDir, { recursive: true });
        void shell.openPath(logDir);
      },
    },
    { type: 'separator' },
    {
      label: '彻底退出 Ospec',
      click: () => {
        quitting = true;
        app.quit();
      },
    },
  ]);
  tray.setToolTip('Ospec · AI 协同研发桌面客户端');
  tray.setContextMenu(menu);
}

function updateDesktopPrefs(patch) {
  if (typeof patch.minimizeToTray === 'boolean') {
    desktopConfig.minimizeToTray = patch.minimizeToTray;
  }
  if (typeof patch.launchAtLogin === 'boolean') {
    desktopConfig.launchAtLogin = patch.launchAtLogin;
    try {
      app.setLoginItemSettings({ openAtLogin: patch.launchAtLogin });
    } catch {
      // ignore on unsupported Linux desktop environments
    }
  }
  writeDesktopConfig(desktopConfig);
  rebuildTrayMenu();
  return {
    minimizeToTray: desktopConfig.minimizeToTray !== false,
    launchAtLogin: Boolean(desktopConfig.launchAtLogin),
  };
}

async function resolveActiveTargetUrl() {
  if (desktopConfig.mode === 'cloud' && desktopConfig.cloudUrl) {
    ensureCloudPersonalBridge(desktopConfig.cloudUrl);
    return desktopConfig.cloudUrl;
  }
  return ensureLocalWorkbenchServer(desktopConfig.port || DEFAULT_LOCAL_PORT);
}

async function switchMode(payload) {
  const nextMode = payload.mode === 'cloud' ? 'cloud' : 'local';
  const nextCloudUrl = payload.cloudUrl
    ? String(payload.cloudUrl).trim().replace(/\/+$/, '')
    : desktopConfig.cloudUrl;
  if (nextCloudUrl && !/^https?:\/\//i.test(nextCloudUrl)) {
    throw new Error('云端服务器地址必须以 http:// 或 https:// 开头');
  }
  const nextPort = payload.port ? Number(payload.port) || DEFAULT_LOCAL_PORT : desktopConfig.port;
  desktopConfig = {
    ...desktopConfig,
    mode: nextMode,
    port: nextPort,
    cloudUrl: nextCloudUrl || null,
  };
  writeDesktopConfig(desktopConfig);
  rebuildTrayMenu();
  const targetUrl = await resolveActiveTargetUrl();
  if (mainWindow) {
    await mainWindow.loadURL(targetUrl);
  }
  return { ok: true, targetUrl, mode: desktopConfig.mode };
}

function resolveSafeWindowBounds(saved) {
  const primary = screen.getPrimaryDisplay().workArea;
  const defaultW = Math.min(1520, Math.max(960, primary.width - 48));
  const defaultH = Math.min(940, Math.max(640, primary.height - 48));

  if (!saved || typeof saved !== 'object') {
    return { width: defaultW, height: defaultH, maximized: false };
  }

  const w = Number.isFinite(saved.width) ? Math.max(960, Math.round(saved.width)) : defaultW;
  const h = Number.isFinite(saved.height) ? Math.max(640, Math.round(saved.height)) : defaultH;
  const x = Number.isFinite(saved.x) ? Math.round(saved.x) : undefined;
  const y = Number.isFinite(saved.y) ? Math.round(saved.y) : undefined;

  if (x !== undefined && y !== undefined) {
    const displays = screen.getAllDisplays();
    const visibleOnAnyDisplay = displays.some((d) => {
      const wa = d.workArea;
      const cx = x + Math.min(w, 400) / 2;
      const cy = y + 24;
      return cx >= wa.x && cx <= wa.x + wa.width && cy >= wa.y && cy <= wa.y + wa.height;
    });
    if (visibleOnAnyDisplay) {
      return {
        x,
        y,
        width: Math.min(w, primary.width + 400),
        height: Math.min(h, primary.height + 200),
        maximized: Boolean(saved.maximized),
      };
    }
  }

  return {
    width: Math.min(w, primary.width),
    height: Math.min(h, primary.height),
    maximized: Boolean(saved.maximized),
  };
}

async function createMainWindow() {
  const targetUrl = await resolveActiveTargetUrl();
  const windowIcon =
    process.platform === 'win32'
      ? resolveAssetPath('icon.ico') || resolveAssetPath('icon.png')
      : resolveAssetPath('icon.png');

  const safeBounds = resolveSafeWindowBounds(desktopConfig.windowBounds);
  const startDark = Boolean(desktopConfig.lastIsDark);

  mainWindow = new BrowserWindow({
    ...(safeBounds.x !== undefined && safeBounds.y !== undefined
      ? { x: safeBounds.x, y: safeBounds.y }
      : {}),
    width: safeBounds.width,
    height: safeBounds.height,
    minWidth: 960,
    minHeight: 640,
    show: false,
    backgroundColor: startDark ? '#14171e' : '#f5f7fa',
    title: 'Ospec',
    ...(windowIcon ? { icon: windowIcon } : {}),
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'hidden',
    ...(process.platform === 'darwin'
      ? {
          trafficLightPosition: { x: 14, y: 15 },
        }
      : {
          titleBarOverlay: {
            color: '#00000000',
            symbolColor: startDark ? '#cbd5e1' : '#475569',
            height: 45,
          },
        }),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (safeBounds.maximized) {
    mainWindow.maximize();
  }

  let boundsSaveTimer = null;
  const schedulePersistBounds = () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (boundsSaveTimer) clearTimeout(boundsSaveTimer);
    boundsSaveTimer = setTimeout(() => {
      if (!mainWindow || mainWindow.isDestroyed()) return;
      const isMax = mainWindow.isMaximized();
      const normal = isMax ? (desktopConfig.windowBounds || mainWindow.getNormalBounds()) : mainWindow.getBounds();
      desktopConfig.windowBounds = {
        x: normal.x,
        y: normal.y,
        width: normal.width,
        height: normal.height,
        maximized: isMax,
      };
      writeDesktopConfig(desktopConfig);
    }, 350);
  };

  mainWindow.on('resize', schedulePersistBounds);
  mainWindow.on('move', schedulePersistBounds);
  mainWindow.on('maximize', schedulePersistBounds);
  mainWindow.on('unmaximize', schedulePersistBounds);

  const revealTimer = setTimeout(() => {
    if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isVisible()) {
      mainWindow.show();
    }
  }, 2500);

  mainWindow.once('ready-to-show', () => {
    clearTimeout(revealTimer);
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.on('close', (e) => {
    try {
      const isMax = mainWindow.isMaximized();
      const normal = isMax
        ? desktopConfig.windowBounds || mainWindow.getNormalBounds()
        : mainWindow.getBounds();
      desktopConfig.windowBounds = {
        x: normal.x,
        y: normal.y,
        width: normal.width,
        height: normal.height,
        maximized: isMax,
      };
      writeDesktopConfig(desktopConfig);
    } catch {
      // ignore
    }
    if (!quitting && (process.platform === 'darwin' || (desktopConfig.minimizeToTray !== false && tray))) {
      e.preventDefault();
      if (process.platform === 'darwin' && mainWindow.isFullScreen()) {
        mainWindow.once('leave-full-screen', () => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.hide();
          }
        });
        mainWindow.setFullScreen(false);
      } else {
        mainWindow.hide();
      }
    }
  });

  mainWindow.webContents.on('will-navigate', (evt, navUrl) => {
    try {
      const parsed = new URL(navUrl);
      const isLocal =
        parsed.hostname === '127.0.0.1' ||
        parsed.hostname === 'localhost' ||
        parsed.hostname === '[::1]';
      const trustedCloudOrigin = desktopConfig.cloudUrl
        ? new URL(desktopConfig.cloudUrl).origin
        : null;
      if (!isLocal && (!trustedCloudOrigin || parsed.origin !== trustedCloudOrigin)) {
        evt.preventDefault();
        if (/^https?:\/\//i.test(navUrl)) {
          void shell.openExternal(navUrl);
        }
      }
    } catch {
      evt.preventDefault();
    }
  });

  let retriedColdBootLoad = false;
  mainWindow.webContents.on('did-fail-load', (_evt, errorCode) => {
    if (errorCode === -3 || quitting || retriedColdBootLoad || desktopConfig.mode === 'cloud') {
      return;
    }
    retriedColdBootLoad = true;
    setTimeout(async () => {
      if (quitting || !mainWindow || mainWindow.isDestroyed()) return;
      const retryUrl = await ensureLocalWorkbenchServer(desktopConfig.port || DEFAULT_LOCAL_PORT);
      await mainWindow.loadURL(retryUrl).catch(() => undefined);
    }, 1200);
  });

  await mainWindow.loadURL(targetUrl);
  attachBuiltInBrowserViewsToMainWindow();
}

// ============================================================================
// Ospec 4.0 Native Built-in Multi-Tab Persistent Chromium Browser (T3-Style)
// - Uses Electron 35 WebContentsView so pages appear as real CDP `type: "page"`
//   targets on 127.0.0.1:<BUILTIN_CDP_PORT> for Playwright / google-flow-mcp.
// - Parks views offscreen at (-10000, 0, 1280, 800) when switching away from
//   the browser tab or opening modals: zero UI overlap & 100% background alive!
// ============================================================================
const browserTabs = [];
let activeBrowserTabId = null;
let browserViewportVisible = false;
let browserViewportBounds = { x: 240, y: 120, width: 1024, height: 700 };
let flowLocaleHooksInstalled = false;

function installFlowEnglishLocaleWebRequestHooks() {
  if (flowLocaleHooksInstalled) return;
  flowLocaleHooksInstalled = true;
  try {
    const ses = session.defaultSession;
    ses.webRequest.onBeforeRequest(
      { urls: ['https://flow.google.com/*', 'https://labs.google/fx/tools/flow*'] },
      (details, callback) => {
        if (details.resourceType === 'mainFrame') {
          try {
            const u = new URL(details.url);
            if (
              u.hostname === 'flow.google.com' &&
              !u.pathname.startsWith('/_/') &&
              !u.pathname.startsWith('/about') &&
              u.searchParams.get('hl') !== 'en'
            ) {
              u.searchParams.set('hl', 'en');
              callback({ redirectURL: u.toString() });
              return;
            }
          } catch {
            // ignore
          }
        }
        callback({});
      },
    );
    ses.webRequest.onBeforeSendHeaders(
      {
        urls: [
          'https://flow.google.com/*',
          'https://*.flow.google.com/*',
          'https://labs.google/*',
        ],
      },
      (details, callback) => {
        const requestHeaders = {
          ...details.requestHeaders,
          'Accept-Language': 'en-US,en;q=0.9',
        };
        callback({ requestHeaders });
      },
    );
  } catch {
    // ignore if session unavailable
  }
}

function cleanChromeUserAgent(rawUa) {
  return String(rawUa || '')
    .replace(/\s*Electron\/[\d.]+\s*/gi, ' ')
    .replace(/\s*ospec-desktop\/[\d.]+\s*/gi, ' ')
    .replace(/\s*Ospec\/[\d.]+\s*/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeBuiltInBrowserUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return 'https://flow.google.com/?hl=en';
  if (/^:\d+/.test(trimmed)) return `http://127.0.0.1${trimmed}/`;
  if (!/^https?:\/\//i.test(trimmed) && !/^about:/i.test(trimmed)) {
    return /^(localhost|127\.0\.0\.1|\d+\.\d+\.\d+\.\d+)(:\d+)?/i.test(trimmed)
      ? `http://${trimmed}`
      : `https://${trimmed}`;
  }
  try {
    const u = new URL(trimmed);
    if (
      u.hostname === 'flow.google.com' &&
      !u.pathname.startsWith('/_/') &&
      u.searchParams.get('hl') !== 'en'
    ) {
      u.searchParams.set('hl', 'en');
      return u.toString();
    }
  } catch {
    // ignore
  }
  return trimmed;
}

function serializeBuiltInBrowserState() {
  return {
    cdpPort: BUILTIN_CDP_PORT,
    cdpUrl: `http://127.0.0.1:${BUILTIN_CDP_PORT}`,
    activeTabId: activeBrowserTabId,
    viewportVisible: browserViewportVisible,
    tabs: browserTabs
      .filter((t) => t.view && !t.view.webContents.isDestroyed())
      .map((t) => {
        const wc = t.view.webContents;
        const liveUrl = wc.getURL() || t.url;
        const liveTitle = wc.getTitle() || t.title || liveUrl;
        return {
          id: t.id,
          title: liveTitle,
          url: liveUrl,
          kind: t.kind,
          pinned: Boolean(t.pinned),
          isLoading: wc.isLoading(),
          canGoBack: wc.navigationHistory ? wc.navigationHistory.canGoBack() : wc.canGoBack(),
          canGoForward: wc.navigationHistory
            ? wc.navigationHistory.canGoForward()
            : wc.canGoForward(),
        };
      }),
  };
}

function broadcastBuiltInBrowserState() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    try {
      mainWindow.webContents.send('ospec:browser-state', serializeBuiltInBrowserState());
    } catch {
      // ignore
    }
  }
}

function applyBuiltInBrowserLayout() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  for (const tab of browserTabs) {
    if (!tab.view || tab.view.webContents.isDestroyed()) continue;
    if (!tab.attachedToWindow || tab.attachedWindow !== mainWindow) {
      try {
        mainWindow.contentView.addChildView(tab.view);
        tab.attachedToWindow = true;
        tab.attachedWindow = mainWindow;
      } catch {
        // ignore
      }
    }
    const isActiveVisible =
      browserViewportVisible &&
      tab.id === activeBrowserTabId &&
      browserViewportBounds.width >= 60 &&
      browserViewportBounds.height >= 60;
    try {
      if (isActiveVisible) {
        tab.view.setBounds({
          x: Math.round(browserViewportBounds.x),
          y: Math.round(browserViewportBounds.y),
          width: Math.round(browserViewportBounds.width),
          height: Math.round(browserViewportBounds.height),
        });
      } else {
        // Keep 1280x800 offscreen so Playwright :visible & offsetParent checks stay 100% functional in background!
        tab.view.setBounds({ x: -10000, y: 0, width: 1280, height: 800 });
      }
    } catch {
      // ignore
    }
  }
}

function attachBuiltInBrowserViewsToMainWindow() {
  for (const tab of browserTabs) {
    tab.attachedToWindow = false;
    tab.attachedWindow = null;
  }
  applyBuiltInBrowserLayout();
}

function openBuiltInBrowserTab(payload = {}) {
  const kind =
    payload.kind === 'flow' || /flow\.google\.com|labs\.google\/fx\/tools\/flow/i.test(String(payload.url || ''))
      ? 'flow'
      : payload.kind === 'preview'
        ? 'preview'
        : 'web';
  const url = normalizeBuiltInBrowserUrl(
    payload.url || (kind === 'flow' ? 'https://flow.google.com/?hl=en' : 'http://127.0.0.1:5173/'),
  );
  const reuseKind = payload.reuseKind !== false && kind === 'flow';

  if (reuseKind) {
    const existingFlow = browserTabs.find(
      (t) => t.kind === 'flow' && t.view && !t.view.webContents.isDestroyed(),
    );
    if (existingFlow) {
      if (payload.activate !== false) {
        activeBrowserTabId = existingFlow.id;
      }
      const curUrl = existingFlow.view.webContents.getURL() || '';
      if (!curUrl || curUrl === 'about:blank') {
        void existingFlow.view.webContents.loadURL(url).catch(() => undefined);
      }
      applyBuiltInBrowserLayout();
      broadcastBuiltInBrowserState();
      return serializeBuiltInBrowserState();
    }
  }

  const view = new WebContentsView({
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  const wc = view.webContents;
  wc.setUserAgent(cleanChromeUserAgent(wc.getUserAgent()));

  const id = `btab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const tab = {
    id,
    view,
    kind,
    pinned: payload.pinned !== undefined ? Boolean(payload.pinned) : kind === 'flow',
    title: payload.title || (kind === 'flow' ? 'Google Flow (内置保活)' : '新标签页'),
    url,
    attachedToWindow: false,
    attachedWindow: null,
  };

  wc.setWindowOpenHandler(({ url: popupUrl, disposition }) => {
    if (!/^https?:\/\//i.test(popupUrl)) {
      return { action: 'deny' };
    }
    // Allow OAuth / Google Sign-In popup windows in same defaultSession so window.opener postMessage works!
    if (
      /accounts\.google\.com|oauth|auth|login|signin/i.test(popupUrl) ||
      disposition === 'new-window'
    ) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 540,
          height: 700,
          autoHideMenuBar: true,
          title: 'Ospec 内置浏览器安全登录',
        },
      };
    }
    // Regular target="_blank" links open as a new tab inside Ospec Built-in Browser
    setTimeout(() => {
      openBuiltInBrowserTab({ url: popupUrl, kind: 'web', activate: true });
    }, 0);
    return { action: 'deny' };
  });

  const onNavUpdate = () => {
    tab.url = wc.getURL() || tab.url;
    tab.title = wc.getTitle() || tab.title;
    broadcastBuiltInBrowserState();
  };
  wc.on('did-start-loading', onNavUpdate);
  wc.on('did-stop-loading', onNavUpdate);
  wc.on('did-navigate', onNavUpdate);
  wc.on('did-navigate-in-page', onNavUpdate);
  wc.on('page-title-updated', onNavUpdate);

  browserTabs.push(tab);
  if (payload.activate !== false || !activeBrowserTabId) {
    activeBrowserTabId = tab.id;
  }

  applyBuiltInBrowserLayout();
  void wc.loadURL(url).catch(() => undefined);
  broadcastBuiltInBrowserState();
  return serializeBuiltInBrowserState();
}

function getTargetBrowserTab(tabId) {
  const id = tabId || activeBrowserTabId;
  return browserTabs.find((t) => t.id === id && t.view && !t.view.webContents.isDestroyed()) || null;
}

function closeBuiltInBrowserTab(payload = {}) {
  const idx = browserTabs.findIndex((t) => t.id === payload.tabId);
  if (idx < 0) return { ...serializeBuiltInBrowserState(), parkedInsteadOfClosed: false };
  const tab = browserTabs[idx];

  // Never accidentally kill the pinned Google Flow tab unless explicitly force-closed!
  if (tab.kind === 'flow' && tab.pinned && !payload.force) {
    const fallback = browserTabs.find((t) => t.id !== tab.id);
    if (fallback) {
      activeBrowserTabId = fallback.id;
    } else {
      browserViewportVisible = false;
    }
    applyBuiltInBrowserLayout();
    broadcastBuiltInBrowserState();
    return { ...serializeBuiltInBrowserState(), parkedInsteadOfClosed: true };
  }

  browserTabs.splice(idx, 1);
  try {
    if (mainWindow && !mainWindow.isDestroyed() && tab.attachedToWindow) {
      mainWindow.contentView.removeChildView(tab.view);
    }
    if (!tab.view.webContents.isDestroyed()) {
      tab.view.webContents.close();
    }
  } catch {
    // ignore
  }
  if (activeBrowserTabId === tab.id) {
    const nextTab = browserTabs[Math.min(idx, browserTabs.length - 1)] || null;
    activeBrowserTabId = nextTab ? nextTab.id : null;
  }
  applyBuiltInBrowserLayout();
  broadcastBuiltInBrowserState();
  return { ...serializeBuiltInBrowserState(), parkedInsteadOfClosed: false };
}

const gotSingleLock = app.requestSingleInstanceLock();
if (!gotSingleLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  function isTrustedIpcSender(evt) {
    try {
      const frameUrl = (evt && evt.senderFrame && evt.senderFrame.url) || '';
      if (!frameUrl) return false;
      const parsed = new URL(frameUrl);
      if (
        parsed.hostname === '127.0.0.1' ||
        parsed.hostname === 'localhost' ||
        parsed.hostname === '[::1]'
      ) {
        return true;
      }
      if (desktopConfig.cloudUrl && parsed.origin === new URL(desktopConfig.cloudUrl).origin) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  app.whenReady().then(async () => {
    configureNativeMenu();
    installFlowEnglishLocaleWebRequestHooks();

    // Auto-integrate Ospec CLI shim & 4-provider AI Skills silently on launch!
    void autoIntegrateOspecToolchain();

    ipcMain.handle('ospec:pick-folder', async (evt) => {
      if (!isTrustedIpcSender(evt) || !mainWindow || mainWindow.isDestroyed()) return null;
      const res = await dialog.showOpenDialog(mainWindow, {
        title: '选择本地项目文件夹 · 接入 Ospec',
        properties: ['openDirectory'],
      });
      if (res.canceled || !res.filePaths || res.filePaths.length === 0) return null;
      return res.filePaths[0];
    });

    ipcMain.handle('ospec:open-external-url', async (evt, rawUrl) => {
      if (!isTrustedIpcSender(evt)) return false;
      const url = String(rawUrl || '').trim();
      if (/^https?:\/\//i.test(url)) {
        await shell.openExternal(url);
        return true;
      }
      return false;
    });

    ipcMain.handle('ospec:open-logs', async (evt) => {
      if (!isTrustedIpcSender(evt)) return null;
      const logDir = path.join(getOspecHomeDir(), 'logs');
      fs.mkdirSync(logDir, { recursive: true });
      await shell.openPath(logDir);
      return logDir;
    });

    ipcMain.handle('ospec:sync-toolchain', async (evt) => {
      if (!isTrustedIpcSender(evt)) return null;
      return autoIntegrateOspecToolchain();
    });

    ipcMain.handle('ospec:pair-relay-server', async (evt, payload) => {
      if (!isTrustedIpcSender(evt)) throw new Error('Untrusted IPC origin');
      return pairWithRelayServer(payload || {});
    });

    ipcMain.handle('ospec:toggle-lan-access', async (evt, payload) => {
      if (!isTrustedIpcSender(evt)) throw new Error('Untrusted IPC origin');
      const enabled = Boolean(payload && payload.enabled);
      desktopConfig.allowLanAccess = enabled;
      writeDesktopConfig(desktopConfig);
      const port = desktopConfig.port || DEFAULT_LOCAL_PORT;
      if (embeddedServerChild) {
        await ensureLocalWorkbenchServer(port, true);
      }
      return {
        allowLanAccess: enabled,
        lanUrls: listLocalNetworkUrls(port),
      };
    });

    ipcMain.handle('ospec:get-status', async (evt) => {
      if (!isTrustedIpcSender(evt)) throw new Error('Untrusted IPC origin');
      const bridgeModPath = resolveBundledCliDistFile('commands', 'BridgeCommand.js');
      let bridgeRunning = false;
      if (bridgeModPath) {
        try {
          const bridgeMod = require(bridgeModPath);
          const st = bridgeMod.getPersonalBridgeStatus();
          bridgeRunning = Boolean(st && st.running);
        } catch {
          bridgeRunning = false;
        }
      }
      const port = desktopConfig.port || DEFAULT_LOCAL_PORT;
      return {
        mode: desktopConfig.mode,
        port,
        allowLanAccess: desktopConfig.allowLanAccess !== false,
        lanUrls: listLocalNetworkUrls(port),
        localUrl: `http://127.0.0.1:${port}`,
        cloudUrl: desktopConfig.cloudUrl,
        pairedMemberName: desktopConfig.pairedMemberName || null,
        pairedMemberRole: desktopConfig.pairedMemberRole || null,
        bridgeRunning,
        minimizeToTray: desktopConfig.minimizeToTray !== false,
        launchAtLogin: Boolean(desktopConfig.launchAtLogin),
        logDir: path.join(getOspecHomeDir(), 'logs'),
        builtInBrowser: {
          cdpPort: BUILTIN_CDP_PORT,
          cdpUrl: `http://127.0.0.1:${BUILTIN_CDP_PORT}`,
          tabCount: browserTabs.length,
          flowTabReady: browserTabs.some((t) => t.kind === 'flow'),
        },
        toolchain: toolchainState,
      };
    });

    // Built-in Multi-Tab Persistent Chromium Browser IPC Handlers
    ipcMain.handle('ospec:browser-get-state', async (evt) => {
      if (!isTrustedIpcSender(evt)) throw new Error('Untrusted IPC origin');
      return serializeBuiltInBrowserState();
    });

    ipcMain.handle('ospec:browser-open-tab', async (evt, payload) => {
      if (!isTrustedIpcSender(evt)) throw new Error('Untrusted IPC origin');
      return openBuiltInBrowserTab(payload || {});
    });

    ipcMain.handle('ospec:browser-activate-tab', async (evt, tabId) => {
      if (!isTrustedIpcSender(evt)) throw new Error('Untrusted IPC origin');
      const target = getTargetBrowserTab(tabId);
      if (target) {
        activeBrowserTabId = target.id;
        applyBuiltInBrowserLayout();
        broadcastBuiltInBrowserState();
      }
      return serializeBuiltInBrowserState();
    });

    ipcMain.handle('ospec:browser-close-tab', async (evt, payload) => {
      if (!isTrustedIpcSender(evt)) throw new Error('Untrusted IPC origin');
      return closeBuiltInBrowserTab(payload || {});
    });

    ipcMain.handle('ospec:browser-navigate', async (evt, payload) => {
      if (!isTrustedIpcSender(evt)) throw new Error('Untrusted IPC origin');
      const target = getTargetBrowserTab(payload && payload.tabId);
      const nextUrl = normalizeBuiltInBrowserUrl(payload && payload.url);
      if (!target) {
        return openBuiltInBrowserTab({ url: nextUrl, kind: 'web', activate: true });
      }
      target.url = nextUrl;
      await target.view.webContents.loadURL(nextUrl).catch(() => undefined);
      broadcastBuiltInBrowserState();
      return serializeBuiltInBrowserState();
    });

    ipcMain.handle('ospec:browser-go-back', async (evt, tabId) => {
      if (!isTrustedIpcSender(evt)) throw new Error('Untrusted IPC origin');
      const target = getTargetBrowserTab(tabId);
      if (target) {
        const wc = target.view.webContents;
        if (wc.navigationHistory ? wc.navigationHistory.canGoBack() : wc.canGoBack()) {
          if (wc.navigationHistory) wc.navigationHistory.goBack();
          else wc.goBack();
        }
      }
      return serializeBuiltInBrowserState();
    });

    ipcMain.handle('ospec:browser-go-forward', async (evt, tabId) => {
      if (!isTrustedIpcSender(evt)) throw new Error('Untrusted IPC origin');
      const target = getTargetBrowserTab(tabId);
      if (target) {
        const wc = target.view.webContents;
        if (wc.navigationHistory ? wc.navigationHistory.canGoForward() : wc.canGoForward()) {
          if (wc.navigationHistory) wc.navigationHistory.goForward();
          else wc.goForward();
        }
      }
      return serializeBuiltInBrowserState();
    });

    ipcMain.handle('ospec:browser-reload', async (evt, tabId) => {
      if (!isTrustedIpcSender(evt)) throw new Error('Untrusted IPC origin');
      const target = getTargetBrowserTab(tabId);
      if (target) {
        target.view.webContents.reload();
      }
      return serializeBuiltInBrowserState();
    });

    ipcMain.handle('ospec:browser-toggle-devtools', async (evt, tabId) => {
      if (!isTrustedIpcSender(evt)) return false;
      const target = getTargetBrowserTab(tabId);
      if (!target) return false;
      const wc = target.view.webContents;
      if (wc.isDevToolsOpened()) {
        wc.closeDevTools();
        return false;
      }
      wc.openDevTools({ mode: 'detach' });
      return true;
    });

    ipcMain.handle('ospec:browser-sync-viewport', async (evt, payload) => {
      if (!isTrustedIpcSender(evt)) return;
      browserViewportVisible = Boolean(payload && payload.visible);
      if (payload && payload.bounds && typeof payload.bounds === 'object') {
        const b = payload.bounds;
        if (
          Number.isFinite(b.x) &&
          Number.isFinite(b.y) &&
          Number.isFinite(b.width) &&
          Number.isFinite(b.height)
        ) {
          browserViewportBounds = {
            x: b.x,
            y: b.y,
            width: b.width,
            height: b.height,
          };
        }
      }
      applyBuiltInBrowserLayout();
    });

    ipcMain.handle('ospec:browser-capture-screenshot', async (evt, tabId) => {
      if (!isTrustedIpcSender(evt)) return null;
      const target = getTargetBrowserTab(tabId);
      if (!target) return null;
      try {
        const img = await target.view.webContents.capturePage();
        if (img.isEmpty()) return null;
        return img.toDataURL();
      } catch {
        return null;
      }
    });

    ipcMain.handle('ospec:switch-mode', async (evt, payload) => {
      if (!isTrustedIpcSender(evt)) throw new Error('Untrusted IPC origin');
      return switchMode(payload || {});
    });

    ipcMain.handle('ospec:update-prefs', async (evt, payload) => {
      if (!isTrustedIpcSender(evt)) throw new Error('Untrusted IPC origin');
      return updateDesktopPrefs(payload || {});
    });

    ipcMain.handle('ospec:set-window-theme', async (evt, payload) => {
      if (!isTrustedIpcSender(evt)) return { ok: false, isDark: false };
      const isDark = Boolean(payload && payload.isDark);
      if (desktopConfig.lastIsDark !== isDark) {
        desktopConfig.lastIsDark = isDark;
        writeDesktopConfig(desktopConfig);
      }
      if (mainWindow && !mainWindow.isDestroyed()) {
        try {
          mainWindow.setBackgroundColor(isDark ? '#14171e' : '#f5f7fa');
        } catch {
          // ignore
        }
        if (typeof mainWindow.setTitleBarOverlay === 'function') {
          try {
            mainWindow.setTitleBarOverlay({
              color: '#00000000',
              symbolColor: isDark ? '#cbd5e1' : '#475569',
              height: 45,
            });
          } catch {
            // ignore on macOS / older platforms
          }
        }
      }
      return { ok: true, isDark };
    });

    ipcMain.handle('ospec:notify', async (evt, payload) => {
      if (!isTrustedIpcSender(evt)) return;
      if (Notification.isSupported() && payload && payload.title) {
        const n = new Notification({
          title: String(payload.title),
          body: String(payload.body || ''),
        });
        n.on('click', () => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.show();
            mainWindow.focus();
          }
        });
        n.show();
      }
    });

    try {
      const trayIcon = createTrayIcon();
      if (!trayIcon.isEmpty()) {
        tray = new Tray(trayIcon);
        tray.on('click', () => {
          if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.show();
            mainWindow.focus();
          }
        });
        rebuildTrayMenu();
      }
    } catch {
      // ignore headless environments without system tray
    }

    await createMainWindow();

    // Auto-prewarm background-parked Google Flow tab in Built-in Browser when Flow config exists
    setTimeout(() => {
      if (quitting) return;
      try {
        const flowCfg = path.join(getOspecHomeDir(), 'google-flow.json');
        const claudeCfg = path.join(os.homedir(), '.claude.json');
        const shouldPrewarmFlow =
          fs.existsSync(flowCfg) ||
          (fs.existsSync(claudeCfg) && fs.readFileSync(claudeCfg, 'utf8').includes('"google-flow"'));
        if (shouldPrewarmFlow && !browserTabs.some((t) => t.kind === 'flow')) {
          openBuiltInBrowserTab({
            url: 'https://flow.google.com/?hl=en',
            kind: 'flow',
            pinned: true,
            activate: false,
          });
        }
      } catch {
        // non-blocking
      }
    }, 1500).unref();

    // Supervise personal bridge (in cloud mode) or embedded local server health (in local mode) every 30s
    setInterval(() => {
      if (quitting) return;
      if (desktopConfig.cloudUrl) {
        ensureCloudPersonalBridge(desktopConfig.cloudUrl);
      }
      if (desktopConfig.mode !== 'cloud') {
        const port = desktopConfig.port || DEFAULT_LOCAL_PORT;
        void probeLocalHealth(port).then((healthy) => {
          if (!healthy && !quitting && desktopConfig.mode !== 'cloud') {
            void ensureLocalWorkbenchServer(port);
          }
        });
      }
    }, 30_000).unref();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin' && (quitting || desktopConfig.minimizeToTray === false || !tray)) {
      quitting = true;
      app.quit();
    }
  });

  app.on('activate', () => {
    if (!mainWindow || mainWindow.isDestroyed()) {
      void createMainWindow();
    } else {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.on('before-quit', () => {
    quitting = true;
    stopEmbeddedLocalServer();
  });
}
