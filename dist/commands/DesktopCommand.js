const __ospecModuleTag = {};
void __ospecModuleTag;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DesktopCommand = void 0;
exports.getDesktopHelpText = getDesktopHelpText;
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync, spawn } = require("child_process");
const { BaseCommand } = require("./BaseCommand");
const { ServerCommand } = require("./ServerCommand");
const { ensurePersonalBridgeDaemon, getPersonalBridgeStatus } = require("./BridgeCommand");
const { getCredentialsPath } = require("../workbench/config");
function getOspecHomeDir() {
    return path.dirname(getCredentialsPath());
}
function getDesktopConfigPath() {
    return path.join(getOspecHomeDir(), "desktop.json");
}
function readDesktopConfig() {
    const defaults = {
        mode: "local",
        port: 3456,
        cloudUrl: null,
        minimizeToTray: true,
        launchAtLogin: false,
    };
    const p = getDesktopConfigPath();
    if (!fs.existsSync(p))
        return defaults;
    try {
        const parsed = JSON.parse(fs.readFileSync(p, "utf8"));
        return { ...defaults, ...parsed };
    }
    catch {
        return defaults;
    }
}
function writeDesktopConfig(cfg) {
    const p = getDesktopConfigPath();
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, `${JSON.stringify(cfg, null, 2)}\n`, "utf8");
}
function parseFlags(args) {
    const flags = {};
    for (let i = 0; i < args.length; i += 1) {
        const arg = args[i];
        if (!arg.startsWith("--"))
            continue;
        const eq = arg.indexOf("=");
        if (eq > 0) {
            flags[arg.slice(2, eq)] = arg.slice(eq + 1);
            continue;
        }
        const key = arg.slice(2);
        const next = args[i + 1];
        if (next && !next.startsWith("--")) {
            flags[key] = next;
            i += 1;
        }
        else {
            flags[key] = true;
        }
    }
    return flags;
}
async function probeLocalHealth(port) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1800);
    try {
        const res = await fetch(`http://127.0.0.1:${port}/api/health`, { signal: ctrl.signal });
        return res.ok;
    }
    catch {
        return false;
    }
    finally {
        clearTimeout(timer);
    }
}
function resolveElectronLauncher() {
    const desktopDirs = [
        path.resolve(__dirname, "..", "..", "desktop"),
        path.resolve(process.cwd(), "desktop"),
    ];
    for (const appDir of desktopDirs) {
        if (!fs.existsSync(path.join(appDir, "main.cjs")))
            continue;
        // 1. Prefer packaged standalone executable if built (Ospec.exe / Ospec.app)
        if (process.platform === "win32") {
            const packedExe = path.join(appDir, "release", "win-unpacked", "Ospec.exe");
            if (fs.existsSync(packedExe)) {
                return { electronBin: packedExe, args: [], cwd: path.dirname(packedExe), kind: "electron-packaged-exe" };
            }
            const distExe = path.join(appDir, "node_modules", "electron", "dist", "electron.exe");
            if (fs.existsSync(distExe)) {
                return { electronBin: distExe, args: [appDir], cwd: appDir, kind: "electron-native" };
            }
        }
        else if (process.platform === "darwin") {
            const macCandidates = [
                path.join(appDir, "release", "mac-arm64", "Ospec.app", "Contents", "MacOS", "Ospec"),
                path.join(appDir, "release", "mac", "Ospec.app", "Contents", "MacOS", "Ospec"),
                "/Applications/Ospec.app/Contents/MacOS/Ospec",
                path.join(os.homedir(), "Applications", "Ospec.app", "Contents", "MacOS", "Ospec"),
            ];
            for (const packedMac of macCandidates) {
                if (fs.existsSync(packedMac)) {
                    return { electronBin: packedMac, args: [], cwd: appDir, kind: "electron-packaged-app" };
                }
            }
            const distMac = path.join(appDir, "node_modules", "electron", "dist", "Electron.app", "Contents", "MacOS", "Electron");
            if (fs.existsSync(distMac)) {
                return { electronBin: distMac, args: [appDir], cwd: appDir, kind: "electron-native" };
            }
        }
        else {
            const linuxCandidates = [
                path.join(appDir, "release", "linux-unpacked", "ospec-desktop"),
                "/opt/Ospec/ospec-desktop",
                "/usr/bin/ospec-desktop",
            ];
            const releaseDir = path.join(appDir, "release");
            if (fs.existsSync(releaseDir)) {
                try {
                    const appImages = fs
                        .readdirSync(releaseDir)
                        .filter((f) => f.endsWith(".AppImage"))
                        .map((f) => path.join(releaseDir, f));
                    linuxCandidates.unshift(...appImages);
                }
                catch {
                    // ignore
                }
            }
            for (const packedLinux of linuxCandidates) {
                if (fs.existsSync(packedLinux)) {
                    return { electronBin: packedLinux, args: [], cwd: appDir, kind: "electron-packaged-linux" };
                }
            }
            const distLinux = path.join(appDir, "node_modules", "electron", "dist", "electron");
            if (fs.existsSync(distLinux)) {
                return { electronBin: distLinux, args: [appDir], cwd: appDir, kind: "electron-native" };
            }
        }
        const binName = process.platform === "win32" ? "electron.cmd" : "electron";
        const localBin = path.join(appDir, "node_modules", ".bin", binName);
        if (fs.existsSync(localBin)) {
            return { electronBin: localBin, args: [appDir], cwd: appDir, kind: "electron-native" };
        }
    }
    return null;
}
function spawnDetachedGuiProcess(bin, args, cwd) {
    const canBreakawayWmi = process.platform === "win32" &&
        !process.env.VITEST &&
        !process.env.NODE_TEST_CONTEXT &&
        !/\.cmd$/i.test(bin);
    if (canBreakawayWmi) {
        try {
            const psQuote = (s) => `'${String(s).replace(/'/g, "''")}'`;
            const cmdQuote = (s) => `"${String(s).replace(/"/g, '\\"')}"`;
            const fullCmdLine = [bin, ...args].map(cmdQuote).join(" ");
            const psScript = [
                "$ErrorActionPreference = 'Stop'",
                "$si = New-CimInstance -ClientOnly -ClassName Win32_ProcessStartup -Property @{ ShowWindow = [uint16]1 }",
                `$res = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = ${psQuote(fullCmdLine)}; CurrentDirectory = ${psQuote(cwd)}; ProcessStartupInformation = $si }`,
                "if ($res.ReturnValue -eq 0 -and $res.ProcessId) { Write-Output $res.ProcessId } else { exit 1 }",
            ].join("; ");
            const encoded = Buffer.from(psScript, "utf16le").toString("base64");
            const out = execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-WindowStyle", "Hidden", "-EncodedCommand", encoded], { encoding: "utf8", timeout: 8000, windowsHide: true, stdio: ["ignore", "pipe", "ignore"] }).trim();
            const parsedPid = Number.parseInt(out, 10);
            if (Number.isInteger(parsedPid) && parsedPid > 0) {
                return parsedPid;
            }
        }
        catch {
            // fallback to standard detached spawn below
        }
    }
    const cleanEnv = { ...process.env };
    delete cleanEnv.ELECTRON_RUN_AS_NODE;
    const child = spawn(bin, args, {
        cwd,
        env: cleanEnv,
        detached: true,
        stdio: "ignore",
        windowsHide: false,
        shell: process.platform === "win32" && /\.cmd$/i.test(bin),
    });
    child.on("error", () => undefined);
    child.unref();
    return child.pid || null;
}
function launchNativeAppWindowFallback(targetUrl) {
    if (process.platform === "win32") {
        const prog = process.env.ProgramFiles || "C:\\Program Files";
        const prog86 = process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)";
        const localApp = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
        const candidates = [
            path.join(prog, "Google", "Chrome", "Application", "chrome.exe"),
            path.join(localApp, "Google", "Chrome", "Application", "chrome.exe"),
            path.join(prog86, "Microsoft", "Edge", "Application", "msedge.exe"),
            path.join(prog, "Microsoft", "Edge", "Application", "msedge.exe"),
        ];
        for (const exe of candidates) {
            if (fs.existsSync(exe)) {
                spawnDetachedGuiProcess(exe, [`--app=${targetUrl}`, "--window-size=1520,940"], os.homedir());
                return `frameless-app (${path.basename(exe)})`;
            }
        }
        const comspec = process.env.ComSpec || "cmd.exe";
        const child = spawn(comspec, ["/c", "start", "", targetUrl], {
            detached: true,
            stdio: "ignore",
            windowsHide: true,
        });
        child.on("error", () => undefined);
        child.unref();
        return "system-browser";
    }
    if (process.platform === "darwin") {
        const macApps = [
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
            "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
        ];
        for (const bin of macApps) {
            if (fs.existsSync(bin)) {
                spawnDetachedGuiProcess(bin, [`--app=${targetUrl}`, "--window-size=1520,940"], os.homedir());
                return `frameless-app (${path.basename(bin)})`;
            }
        }
        const child = spawn("open", [targetUrl], { detached: true, stdio: "ignore" });
        child.on("error", () => undefined);
        child.unref();
        return "macos-open";
    }
    const child = spawn("xdg-open", [targetUrl], { detached: true, stdio: "ignore" });
    child.on("error", () => undefined);
    child.unref();
    return "linux-xdg-open";
}
function getDesktopHelpText() {
    return `
Ospec 4.1 Native Desktop Client:
  ospec desktop [start] [--port 3456] [--cloud <url>] [--no-open] [--json]
                                    - launch Ospec 4.1 Desktop Client (Electron native shell or instant frameless app window)
                                      auto-starting local Workbench daemon or permanent Personal Workstation Bridge
  ospec desktop status [--json]     - inspect Ospec 4.1 Desktop mode, local daemon, personal bridge & shell runtime
  ospec desktop config [--mode local|cloud] [--cloud <url>] [--port 3456] [--json]
                                    - switch Desktop Client between Standalone Local Mode and Team Cloud Mode
`;
}
class DesktopCommand extends BaseCommand {
    async execute(action = "start", ...rest) {
        const effectiveAction = action.startsWith("--") ? "start" : action;
        const effectiveArgs = action.startsWith("--") ? [action, ...rest] : rest;
        if (effectiveAction === "help" ||
            effectiveAction === "--help" ||
            effectiveAction === "-h" ||
            effectiveArgs.includes("--help") ||
            effectiveArgs.includes("-h")) {
            console.log(getDesktopHelpText());
            return;
        }
        switch (effectiveAction) {
            case "start":
            case "open":
            case "launch":
                return this.start(effectiveArgs);
            case "status":
                return this.status(effectiveArgs);
            case "config":
            case "mode":
                return this.configure(effectiveArgs);
            default:
                this.error(`Unknown desktop action: ${effectiveAction}`);
                console.log(getDesktopHelpText());
                process.exitCode = 1;
        }
    }
    async status(args) {
        const flags = parseFlags(args);
        const cfg = readDesktopConfig();
        const port = Number(cfg.port || 3456);
        const localHealthy = await probeLocalHealth(port);
        const bridge = getPersonalBridgeStatus();
        const electronSpec = resolveElectronLauncher();
        const targetUrl = cfg.mode === "cloud" && cfg.cloudUrl
            ? String(cfg.cloudUrl)
            : `http://127.0.0.1:${port}`;
        const payload = {
            version: "4.1.0",
            mode: cfg.mode,
            targetUrl,
            port,
            cloudUrl: cfg.cloudUrl || null,
            localServerRunning: localHealthy,
            bridgeRunning: Boolean(bridge && bridge.running),
            bridgePid: bridge ? bridge.pid : null,
            electronAvailable: Boolean(electronSpec),
            electronBinary: electronSpec ? electronSpec.electronBin : null,
            shellRuntime: electronSpec ? electronSpec.kind : "frameless-app-window",
            configPath: getDesktopConfigPath(),
        };
        if (flags.json) {
            console.log(JSON.stringify(payload, null, 2));
            return;
        }
        console.log(`Ospec 4.1 Desktop Client (${payload.mode === "cloud" ? "☁️ 团队云端协同模式" : "🟢 单人本机直连模式"})`);
        console.log(`  主界面地址:   ${payload.targetUrl}`);
        console.log(`  本机服务状态: ${payload.localServerRunning ? "在线" : "未启动"}`);
        console.log(`  个人开发机桥: ${payload.bridgeRunning ? `在线 (PID ${payload.bridgePid})` : "未运行"}`);
        console.log(`  桌面壳运行时: ${payload.electronAvailable ? `Electron 原生托盘客户端 (${payload.shellRuntime})` : "零下载原生无边框应用窗 (--app)"}`);
        if (payload.electronBinary) {
            console.log(`  客户端可执行: ${payload.electronBinary}`);
        }
        console.log(`  配置文件路径: ${payload.configPath}`);
    }
    async configure(args) {
        const flags = parseFlags(args);
        const cfg = readDesktopConfig();
        if (flags.cloud && typeof flags.cloud === "string") {
            cfg.cloudUrl = String(flags.cloud).trim().replace(/\/+$/, "");
            if (!flags.mode)
                cfg.mode = "cloud";
        }
        if (flags.mode === "local" || flags.mode === "cloud") {
            cfg.mode = flags.mode;
        }
        if (flags.port) {
            cfg.port = Number(flags.port) || 3456;
        }
        writeDesktopConfig(cfg);
        if (flags.json) {
            console.log(JSON.stringify({ updated: true, config: cfg }, null, 2));
            return;
        }
        console.log(`✓ 已更新 Ospec 4.1 桌面客户端配置 (${cfg.mode === "cloud" ? `云端: ${cfg.cloudUrl}` : `本机端口: ${cfg.port}`})`);
    }
    async start(args) {
        const flags = parseFlags(args);
        const cfg = readDesktopConfig();
        if (flags.cloud && typeof flags.cloud === "string") {
            cfg.cloudUrl = String(flags.cloud).trim().replace(/\/+$/, "");
            cfg.mode = "cloud";
            writeDesktopConfig(cfg);
        }
        else if (flags.local) {
            cfg.mode = "local";
            writeDesktopConfig(cfg);
        }
        if (flags.port) {
            cfg.port = Number(flags.port) || 3456;
            writeDesktopConfig(cfg);
        }
        const port = Number(cfg.port || 3456);
        let targetUrl = `http://127.0.0.1:${port}`;
        if (cfg.mode === "cloud" && cfg.cloudUrl) {
            targetUrl = String(cfg.cloudUrl);
            try {
                ensurePersonalBridgeDaemon({ workbenchUrl: targetUrl, allowRunner: true });
            }
            catch {
                // non-fatal if not yet paired
            }
        }
        else {
            const healthy = await probeLocalHealth(port);
            if (!healthy) {
                const srv = new ServerCommand();
                await srv.start(["--port", String(port), ...(flags.json ? ["--json"] : [])]);
            }
        }
        let launchedWith = "skipped (--no-open)";
        let desktopPid = null;
        const isTestEnv = Boolean(process.env.VITEST || process.env.NODE_TEST_CONTEXT);
        if (!flags["no-open"] && !isTestEnv) {
            const electronSpec = resolveElectronLauncher();
            if (electronSpec) {
                desktopPid = spawnDetachedGuiProcess(electronSpec.electronBin, electronSpec.args, electronSpec.cwd);
                launchedWith = electronSpec.kind;
            }
            else {
                launchedWith = launchNativeAppWindowFallback(targetUrl);
            }
        }
        const out = {
            started: true,
            version: "4.1.0",
            mode: cfg.mode,
            targetUrl,
            launchedWith,
            desktopPid,
        };
        if (flags.json) {
            console.log(JSON.stringify(out, null, 2));
            return;
        }
        console.log(`✓ Ospec 4.1 原生桌面客户端已拉起 (${launchedWith}${desktopPid ? ` · PID ${desktopPid}` : ""}) -> ${targetUrl}`);
    }
}
exports.DesktopCommand = DesktopCommand;
