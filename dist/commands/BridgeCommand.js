const __ospecModuleTag = {};
void __ospecModuleTag;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BridgeCommand = void 0;
exports.createLocalFileHandlers = createLocalFileHandlers;
exports.startBackgroundBridgeLoop = startBackgroundBridgeLoop;
exports.ensurePersonalBridgeDaemon = ensurePersonalBridgeDaemon;
exports.autoWakePersonalBridgeIfConfigured = autoWakePersonalBridgeIfConfigured;
exports.getPersonalBridgeStatus = getPersonalBridgeStatus;
exports.stopPersonalBridgeDaemon = stopPersonalBridgeDaemon;
exports.detectGitProxyArgs = detectGitProxyArgs;
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync, spawn } = require("child_process");
const { BaseCommand } = require("./BaseCommand");
const { expandTildePath, getCredentialsPath, lookupLocalProjectPath, registerLocalProjectPath, resolveWorkbenchAuth, } = require("../workbench/config");
const { auditLocalKbCoverage, bootstrapLocalKb, locateLocalKbSlices, migrateExternalWorkflowKb, rebuildLocalLivingIndex, scanLocalFourLayerKb, } = require("../workbench/kb-engine");
const IGNORED_DIRS = new Set([
    ".git",
    ".ospec",
    "node_modules",
    "dist",
    "build",
    "out",
    "coverage",
    ".next",
    ".vite",
    ".turbo",
    "__pycache__",
    ".venv",
    "venv",
    "target",
    "bin",
    "obj",
]);
const IGNORED_FILES = new Set([".skillrc"]);
const FORBIDDEN_PATTERNS = [
    /^\.env($|\.)/i,
    /\.pem$/i,
    /\.key$/i,
    /\.p12$/i,
    /^id_rsa/i,
    /^id_ed25519/i,
    /^credentials\.json$/i,
    /^\.npmrc$/i,
];
const IMAGE_MIMES = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
};
function getPlatformDisplayName() {
    const arch = os.arch();
    if (process.platform === "win32")
        return `Windows (${arch})`;
    if (process.platform === "darwin") {
        return `macOS (${arch === "arm64" ? "Apple Silicon" : arch === "x64" ? "Intel" : arch})`;
    }
    if (process.platform === "freebsd")
        return `FreeBSD (${arch})`;
    if (process.platform === "linux") {
        let isWsl = Boolean(process.env.WSL_DISTRO_NAME || process.env.WSL_INTEROP);
        if (!isWsl) {
            try {
                isWsl = /microsoft|wsl/i.test(fs.readFileSync("/proc/version", "utf8"));
            }
            catch {
                isWsl = false;
            }
        }
        return isWsl ? `Linux (WSL2 · ${arch})` : `Linux (${arch})`;
    }
    return `${process.platform} (${arch})`;
}
function isForeignOsPath(rawPath) {
    const trimmed = String(rawPath || "").trim();
    if (!trimmed)
        return false;
    const looksWin = /^[A-Za-z]:[\\/]/.test(trimmed) || /^\\\\[^\\]+\\/.test(trimmed);
    if (process.platform === "win32") {
        // Pure POSIX root paths like /Users/alice/... or /home/bob/... are foreign on Windows
        return trimmed.startsWith("/") && !trimmed.startsWith("//");
    }
    return looksWin;
}
function detectGitProxyArgs(repoUrl, cwd) {
    if (!repoUrl || !/github\.com|gitlab\.com|bitbucket\.org/i.test(repoUrl))
        return [];
    if (process.env.HTTPS_PROXY ||
        process.env.https_proxy ||
        process.env.HTTP_PROXY ||
        process.env.http_proxy ||
        process.env.ALL_PROXY ||
        process.env.all_proxy) {
        return [];
    }
    try {
        const configured = execFileSync("git", ["config", "--get", "http.proxy"], {
            cwd: cwd && fs.existsSync(cwd) ? cwd : os.homedir(),
            encoding: "utf8",
            timeout: 2000,
            windowsHide: true,
            stdio: ["ignore", "pipe", "ignore"],
        }).trim();
        if (configured)
            return [];
    }
    catch {
        // no explicit git http.proxy configured
    }
    if (process.platform === "win32") {
        try {
            const regOut = execFileSync("reg", ["query", "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings"], { encoding: "utf8", timeout: 3000, windowsHide: true, stdio: ["ignore", "pipe", "ignore"] });
            const enabled = /ProxyEnable\s+REG_DWORD\s+0x1\b/i.test(regOut);
            if (!enabled)
                return [];
            const srvMatch = /ProxyServer\s+REG_SZ\s+([^\r\n]+)/i.exec(regOut);
            if (!srvMatch)
                return [];
            let proxyVal = srvMatch[1].trim();
            if (proxyVal.includes("=")) {
                const httpsPart = proxyVal.split(";").find((s) => s.startsWith("https=") || s.startsWith("http="));
                if (httpsPart)
                    proxyVal = httpsPart.split("=")[1].trim();
            }
            if (!proxyVal)
                return [];
            const proxyUrl = /^[a-zA-Z0-9+.-]+:\/\//.test(proxyVal) ? proxyVal : `http://${proxyVal}`;
            return ["-c", `http.proxy=${proxyUrl}`, "-c", `https.proxy=${proxyUrl}`];
        }
        catch {
            return [];
        }
    }
    if (process.platform === "darwin") {
        try {
            const scOut = execFileSync("scutil", ["--proxy"], {
                encoding: "utf8",
                timeout: 2500,
                stdio: ["ignore", "pipe", "ignore"],
            });
            const readField = (key) => {
                const m = new RegExp(`^\\s*${key}\\s*:\\s*([^\\r\\n]+)`, "m").exec(scOut);
                return m ? m[1].trim() : "";
            };
            if (readField("HTTPSEnable") === "1" && readField("HTTPSProxy") && readField("HTTPSPort")) {
                const p = `http://${readField("HTTPSProxy")}:${readField("HTTPSPort")}`;
                return ["-c", `http.proxy=${p}`, "-c", `https.proxy=${p}`];
            }
            if (readField("HTTPEnable") === "1" && readField("HTTPProxy") && readField("HTTPPort")) {
                const p = `http://${readField("HTTPProxy")}:${readField("HTTPPort")}`;
                return ["-c", `http.proxy=${p}`, "-c", `https.proxy=${p}`];
            }
            if (readField("SOCKSEnable") === "1" && readField("SOCKSProxy") && readField("SOCKSPort")) {
                const p = `socks5h://${readField("SOCKSProxy")}:${readField("SOCKSPort")}`;
                return ["-c", `http.proxy=${p}`, "-c", `https.proxy=${p}`];
            }
        }
        catch {
            return [];
        }
        return [];
    }
    if (process.platform === "linux") {
        try {
            const mode = execFileSync("gsettings", ["get", "org.gnome.system.proxy", "mode"], {
                encoding: "utf8",
                timeout: 2000,
                stdio: ["ignore", "pipe", "ignore"],
            })
                .trim()
                .replace(/^'|'$/g, "");
            if (mode === "manual") {
                const host = execFileSync("gsettings", ["get", "org.gnome.system.proxy.http", "host"], {
                    encoding: "utf8",
                    timeout: 2000,
                    stdio: ["ignore", "pipe", "ignore"],
                })
                    .trim()
                    .replace(/^'|'$/g, "");
                const port = execFileSync("gsettings", ["get", "org.gnome.system.proxy.http", "port"], {
                    encoding: "utf8",
                    timeout: 2000,
                    stdio: ["ignore", "pipe", "ignore"],
                }).trim();
                if (host && Number(port) > 0) {
                    const p = `http://${host}:${port}`;
                    return ["-c", `http.proxy=${p}`, "-c", `https.proxy=${p}`];
                }
            }
        }
        catch {
            return [];
        }
    }
    return [];
}
function getBridgeStatePath() {
    return path.join(path.dirname(getCredentialsPath()), "bridge-daemon.json");
}
function getBridgeLogPath() {
    return path.join(path.dirname(getCredentialsPath()), "logs", "bridge.log");
}
function readBridgeState() {
    const p = getBridgeStatePath();
    if (!fs.existsSync(p))
        return {};
    try {
        return JSON.parse(fs.readFileSync(p, "utf8")) || {};
    }
    catch {
        return {};
    }
}
function writeBridgeState(state) {
    const p = getBridgeStatePath();
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, JSON.stringify(state, null, 2) + "\n", "utf8");
}
function isPidAlive(pid) {
    if (!pid || !Number.isInteger(pid))
        return false;
    try {
        process.kill(pid, 0);
        return true;
    }
    catch {
        return false;
    }
}
function findLatestNvmBinDir(home) {
    const nvmDir = (process.env.NVM_DIR && process.env.NVM_DIR.trim()) || path.join(home, ".nvm");
    const versionsDir = path.join(nvmDir, "versions", "node");
    try {
        if (!fs.existsSync(versionsDir))
            return "";
        const entries = fs
            .readdirSync(versionsDir)
            .filter((n) => /^v?\d+\./.test(n))
            .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
        for (const ver of entries) {
            const binDir = path.join(versionsDir, ver, "bin");
            if (fs.existsSync(binDir))
                return binDir;
        }
    }
    catch {
        // ignore unreadable nvm directory
    }
    return "";
}
function getEnrichedPath() {
    const home = os.homedir();
    const currentPath = process.env.PATH || "";
    const nodeDir = path.dirname(process.execPath);
    const extraDirs = [nodeDir];
    if (process.platform === "win32") {
        extraDirs.push(path.join(home, "AppData", "Roaming", "npm"), path.join(home, "AppData", "Local", "pnpm"), path.join(home, "AppData", "Local", "Microsoft", "WinGet", "Links"));
        if (process.env.APPDATA)
            extraDirs.push(path.join(process.env.APPDATA, "npm"));
        if (process.env.PNPM_HOME)
            extraDirs.push(process.env.PNPM_HOME);
        if (process.env.LOCALAPPDATA) {
            extraDirs.push(path.join(process.env.LOCALAPPDATA, "pnpm"));
            extraDirs.push(path.join(process.env.LOCALAPPDATA, "Microsoft", "WinGet", "Links"));
        }
        if (process.env.FNM_MULTISHELL_PATH)
            extraDirs.push(process.env.FNM_MULTISHELL_PATH);
        if (process.env.NVM_SYMLINK)
            extraDirs.push(process.env.NVM_SYMLINK);
        extraDirs.push(path.join(home, ".volta", "bin"), path.join(home, "scoop", "shims"), path.join(home, ".bun", "bin"), path.join(home, ".cargo", "bin"));
        if (process.env.ProgramFiles) {
            extraDirs.push(path.join(process.env.ProgramFiles, "nodejs"), path.join(process.env.ProgramFiles, "Git", "cmd"));
        }
    }
    else {
        if (process.env.PNPM_HOME)
            extraDirs.push(process.env.PNPM_HOME);
        if (process.env.FNM_MULTISHELL_PATH)
            extraDirs.push(process.env.FNM_MULTISHELL_PATH);
        const nvmBin = findLatestNvmBinDir(home);
        if (nvmBin)
            extraDirs.push(nvmBin);
        extraDirs.push("/opt/homebrew/bin", "/opt/homebrew/sbin", "/usr/local/bin", "/usr/local/sbin", "/opt/local/bin", "/home/linuxbrew/.linuxbrew/bin", "/snap/bin", path.join(home, ".local", "bin"), path.join(home, "Library", "pnpm"), path.join(home, ".local", "share", "pnpm"), path.join(home, ".volta", "bin"), path.join(home, ".asdf", "shims"), path.join(home, ".local", "share", "mise", "shims"), path.join(home, ".yarn", "bin"), path.join(home, ".config", "yarn", "global", "node_modules", ".bin"), path.join(home, ".npm-global", "bin"), path.join(home, ".bun", "bin"), path.join(home, ".cargo", "bin"));
    }
    const normKey = (p) => (process.platform === "win32" ? p.toLowerCase() : p);
    const existing = new Set(currentPath
        .split(path.delimiter)
        .map((s) => s.trim())
        .filter(Boolean)
        .map(normKey));
    const prepended = [];
    for (const d of extraDirs) {
        if (!d)
            continue;
        const k = normKey(d);
        if (existing.has(k))
            continue;
        try {
            if (fs.existsSync(d)) {
                existing.add(k);
                prepended.push(d);
            }
        }
        catch {
            // ignore unreadable entries
        }
    }
    return [...prepended, currentPath].filter(Boolean).join(path.delimiter);
}
function resolveLocalBinary(binName, enrichedPath) {
    const dirs = String(enrichedPath || "")
        .split(path.delimiter)
        .map((d) => d.trim().replace(/^"|"$/g, ""))
        .filter(Boolean);
    const exts = process.platform === "win32"
        ? [".exe", ".cmd", ".bat", ""]
        : [""];
    for (const dir of dirs) {
        for (const ext of exts) {
            const candidate = path.join(dir, ext && binName.toLowerCase().endsWith(ext) ? binName : `${binName}${ext}`);
            try {
                if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
                    return candidate;
                }
            }
            catch {
                // ignore unreadable PATH entries
            }
        }
    }
    return null;
}
function buildSafeCliSpawnSpec(binName, args, enrichedPath) {
    const resolved = resolveLocalBinary(binName, enrichedPath);
    const target = resolved || binName;
    if (process.platform !== "win32" || /\.exe$/i.test(target)) {
        return {
            command: target,
            args,
            shell: false,
            windowsVerbatimArguments: false,
        };
    }
    const comspec = process.env.ComSpec || "cmd.exe";
    const quoteWinToken = (tok) => /[\s"&|<>^()]/.test(tok) ? `"${tok.replace(/"/g, '""')}"` : tok;
    const innerCmd = [`"${target}"`, ...args.map(quoteWinToken)].join(" ");
    return {
        command: comspec,
        args: ["/d", "/s", "/c", `"${innerCmd}"`],
        shell: false,
        windowsVerbatimArguments: true,
    };
}
function listPersonalSkillTargets() {
    const home = os.homedir();
    return [
        {
            provider: "claude-code",
            label: "Claude Code",
            targetDir: path.join(home, ".claude", "skills", "ospec-workbench"),
        },
        {
            provider: "codex",
            label: "OpenAI Codex",
            targetDir: path.join(home, ".codex", "skills", "ospec-workbench"),
        },
        {
            provider: "gemini",
            label: "Gemini / Antigravity",
            targetDir: path.join(home, ".gemini", "config", "skills", "ospec-workbench"),
        },
        {
            provider: "cursor",
            label: "Cursor",
            targetDir: path.join(home, ".cursor", "skills", "ospec-workbench"),
        },
    ];
}
function isSensitive(seg) {
    return seg === ".git" || FORBIDDEN_PATTERNS.some((re) => re.test(seg));
}
function normalizeWinDriveCase(p) {
    if (process.platform === "win32" && /^[a-z]:[\\/]/i.test(p)) {
        return p[0].toUpperCase() + p.slice(1);
    }
    return p;
}
function isInsideRoot(root, target) {
    const rel = path.relative(normalizeWinDriveCase(root), normalizeWinDriveCase(target));
    return !rel || (!rel.startsWith("..") && !path.isAbsolute(rel));
}
function normalizeRel(raw) {
    const norm = String(raw || "").trim().replace(/\\/g, "/").replace(/^\/+/, "");
    if (!norm || norm.includes("\0") || /^[a-zA-Z]:/.test(norm)) {
        throw new Error("Invalid relative path");
    }
    const segs = norm.split("/").filter(Boolean);
    for (const s of segs) {
        if (s === "." || s === ".." || isSensitive(s)) {
            throw new Error(`Blocked path segment: ${s}`);
        }
    }
    return segs.join("/");
}
function classifyKind(fileName) {
    const ext = path.extname(fileName).toLowerCase();
    if (ext === ".md" || ext === ".mdx")
        return { kind: "markdown", mimeType: "text/markdown; charset=utf-8" };
    if (ext === ".csv")
        return { kind: "table", mimeType: "text/csv; charset=utf-8" };
    if (ext === ".tsv")
        return { kind: "table", mimeType: "text/tab-separated-values; charset=utf-8" };
    if (ext === ".xlsx")
        return { kind: "table", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
    if (IMAGE_MIMES[ext])
        return { kind: "image", mimeType: IMAGE_MIMES[ext] };
    if ([".ts", ".tsx", ".js", ".jsx", ".json", ".yaml", ".yml", ".py", ".cs", ".go", ".rs", ".css", ".html", ".sql", ".lua"].includes(ext)) {
        return { kind: "code", mimeType: "text/plain; charset=utf-8" };
    }
    return { kind: "text", mimeType: "text/plain; charset=utf-8" };
}
function parseCsvSimple(text, delimiter) {
    const clean = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
    const rows = [];
    let row = [];
    let cell = "";
    let inQuotes = false;
    for (let i = 0; i < clean.length; i += 1) {
        const ch = clean[i];
        if (inQuotes) {
            if (ch === '"' && clean[i + 1] === '"') {
                cell += '"';
                i += 1;
            }
            else if (ch === '"') {
                inQuotes = false;
            }
            else {
                cell += ch;
            }
        }
        else if (ch === '"') {
            inQuotes = true;
        }
        else if (ch === delimiter) {
            row.push(cell);
            cell = "";
        }
        else if (ch === "\r" || ch === "\n") {
            if (ch === "\r" && clean[i + 1] === "\n")
                i += 1;
            row.push(cell);
            rows.push(row);
            row = [];
            cell = "";
        }
        else {
            cell += ch;
        }
    }
    if (cell.length > 0 || row.length > 0) {
        row.push(cell);
        rows.push(row);
    }
    while (rows.length > 0 && rows[rows.length - 1].every((c) => !c.trim()))
        rows.pop();
    if (rows.length === 0)
        return { format: delimiter === "\t" ? "tsv" : "csv", headers: [], rows: [], totalRows: 0, truncated: false };
    return {
        format: delimiter === "\t" ? "tsv" : "csv",
        headers: rows[0],
        rows: rows.slice(1, 501),
        totalRows: rows.length - 1,
        truncated: rows.length - 1 > 500,
    };
}
const SYSTEM_BLOCKED_PREFIXES_POSIX = [
    "/etc",
    "/private/etc",
    "/system",
    "/proc",
    "/sys",
    "/dev",
    "/boot",
    "/root/.ssh",
    "/var/root/.ssh",
    "/private/var/root/.ssh",
];
function isBlockedSystemDir(absPath) {
    const norm = absPath.toLowerCase();
    if (process.platform === "win32") {
        const winBlocked = [
            process.env.SystemRoot || "c:\\windows",
            process.env.ProgramFiles || "c:\\program files",
            process.env["ProgramFiles(x86)"] || "c:\\program files (x86)",
            process.env.ProgramData || "c:\\programdata",
        ]
            .filter(Boolean)
            .map((s) => String(s).toLowerCase().replace(/\\+$/, ""));
        return winBlocked.some((p) => norm === p || norm.startsWith(p + "\\"));
    }
    if (norm === "/")
        return true;
    return SYSTEM_BLOCKED_PREFIXES_POSIX.some((p) => norm === p || norm.startsWith(p + "/"));
}
function createLocalFileHandlers(projectDir, projectId, options = {}) {
    const expandedInitDir = expandTildePath(projectDir || os.homedir());
    const defaultRoot = fs.existsSync(path.resolve(expandedInitDir))
        ? fs.realpathSync(path.resolve(expandedInitDir))
        : os.homedir();
    const isHostBridge = !projectId || projectId === "*";
    const allowRunner = Boolean(options.allowRunner);
    const SAFE_MODEL_RE = /^[A-Za-z0-9._:/-]{1,80}$/;
    const SAFE_GIT_REF_RE = /^[A-Za-z0-9._/-]{1,120}$/;
    function resolveRoot(params) {
        const targetProjectId = (params && typeof params.projectId === "string" && params.projectId.trim()) ||
            (!isHostBridge ? projectId : "");
        if (isHostBridge) {
            const rawParamPath = params && typeof params.projectLocalPath === "string" ? params.projectLocalPath.trim() : "";
            if (rawParamPath && !isForeignOsPath(rawParamPath)) {
                const candidate = path.resolve(expandTildePath(rawParamPath));
                if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
                    const real = fs.realpathSync(candidate);
                    if (isBlockedSystemDir(real)) {
                        throw new Error(`安全限制：禁止将系统敏感目录作为项目目录 (${real})`);
                    }
                    if (targetProjectId) {
                        registerLocalProjectPath(targetProjectId, real);
                    }
                    return real;
                }
            }
            // Fallback to this workstation's own local project-paths.json registry (mixed-OS team isolation!)
            if (targetProjectId) {
                const registered = lookupLocalProjectPath(targetProjectId);
                if (registered && !isForeignOsPath(registered)) {
                    const candidate = path.resolve(expandTildePath(registered));
                    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
                        const real = fs.realpathSync(candidate);
                        if (!isBlockedSystemDir(real)) {
                            return real;
                        }
                    }
                }
            }
            if (rawParamPath && isForeignOsPath(rawParamPath)) {
                throw new Error(`该项目当前记录的路径 (${rawParamPath}) 属于其他操作系统的协作成员电脑。请在你的电脑 (${os.hostname()} · ${getPlatformDisplayName()}) 上绑定或克隆本机项目目录`);
            }
            if (rawParamPath) {
                throw new Error(`你的电脑上不存在该本地目录: ${path.resolve(expandTildePath(rawParamPath))}`);
            }
            throw new Error("该项目尚未绑定你电脑上的本地目录");
        }
        return defaultRoot;
    }
    function handleEnvStatus() {
        const enrichedPath = getEnrichedPath();
        const claudeBin = resolveLocalBinary("claude", enrichedPath);
        const codexBin = resolveLocalBinary("codex", enrichedPath);
        const agyBin = resolveLocalBinary("agy", enrichedPath);
        const geminiBin = resolveLocalBinary("gemini", enrichedPath);
        const ospecBin = resolveLocalBinary("ospec", enrichedPath);
        const agyResolved = agyBin ? "agy" : geminiBin ? "gemini" : null;
        const agyPath = agyBin || geminiBin || null;
        const runners = [
            {
                id: "claude",
                label: "Claude Code",
                available: Boolean(claudeBin),
                resolvedCommand: claudeBin ? "claude -p" : null,
                binaryPath: claudeBin,
                hint: claudeBin ? "你的电脑已就绪 · 直接复用本地登录态" : "未在你的电脑 PATH 检测到 claude CLI",
            },
            {
                id: "codex",
                label: "OpenAI Codex",
                available: Boolean(codexBin),
                resolvedCommand: codexBin ? "codex exec -" : null,
                binaryPath: codexBin,
                hint: codexBin ? "你的电脑已就绪 · 直接复用本地登录态" : "未在你的电脑 PATH 检测到 codex CLI",
            },
            {
                id: "agy",
                label: "Gemini CLI / Antigravity",
                available: Boolean(agyPath),
                resolvedCommand: agyResolved ? `${agyResolved} -p` : null,
                binaryPath: agyPath,
                fallbackUsed: Boolean(!agyBin && geminiBin),
                hint: agyBin
                    ? "你的电脑已就绪 (agy -p)"
                    : geminiBin
                        ? "你的电脑已就绪 · 自动调用 gemini -p 执行"
                        : "未在你的电脑 PATH 检测到 gemini 或 agy CLI",
            },
            {
                id: "ospec",
                label: "Ospec CLI",
                available: Boolean(ospecBin),
                resolvedCommand: ospecBin ? "ospec" : null,
                binaryPath: ospecBin,
                hint: ospecBin ? "你的电脑已就绪 · 后台个人开发机桥接在线" : "未在你的电脑 PATH 检测到 ospec CLI",
            },
        ];
        const installedSkills = listPersonalSkillTargets().map((t) => ({
            provider: t.provider,
            label: t.label,
            targetDir: t.targetDir,
            installed: fs.existsSync(path.join(t.targetDir, "SKILL.md")),
        }));
        const ospecHome = process.env.OSPEC_HOME?.trim()
            ? path.resolve(process.env.OSPEC_HOME.trim())
            : path.join(os.homedir(), ".ospec");
        const stdEfforts = ["low", "medium", "high", "xhigh", "max"];
        // Discover member workstation's pluggable Agent Providers (OpenCode, Aider, Qwen, Kimi, Goose, Cursor Agent + custom plugins)
        const builtinPlugins = [
            { id: "opencode", name: "OpenCode", description: "开源多模型终端编程 Agent", accentColor: "#6366f1", iconText: "OC", binary: "opencode", baseArgs: ["run"], modelFlag: "--model", effortFlag: null, fullAccessArgs: [], readOnlyArgs: [], promptDelivery: "arg", modelsCommand: ["models"], models: [{ slug: "opencode/deepseek-v4-flash-free", displayName: "DeepSeek V4 Flash", shortLabel: "DS V4 Flash" }, { slug: "opencode/mimo-v2.5-free", displayName: "MiMo v2.5", shortLabel: "MiMo 2.5" }] },
            { id: "aider", name: "Aider", description: "Git 结对编程 CLI Agent", accentColor: "#10b981", iconText: "Ai", binary: "aider", baseArgs: ["--yes-always", "--no-pretty", "--no-auto-commits", "--message"], modelFlag: "--model", effortFlag: "--reasoning-effort", fullAccessArgs: [], readOnlyArgs: ["--chat-mode", "ask"], promptDelivery: "arg", modelsCommand: null, models: [{ slug: "sonnet", displayName: "Aider · Sonnet", shortLabel: "Sonnet" }] },
            { id: "qwen", name: "Qwen Code", description: "通义千问终端编程 Agent", accentColor: "#7c3aed", iconText: "Qw", binary: "qwen", baseArgs: ["-p"], modelFlag: "--model", effortFlag: null, fullAccessArgs: ["--yolo"], readOnlyArgs: [], promptDelivery: "arg", modelsCommand: null, models: [{ slug: "qwen3-coder-plus", displayName: "Qwen3 Coder Plus", shortLabel: "Qwen3 Coder" }] },
            { id: "kimi", name: "Kimi Code CLI", description: "Kimi 终端编程 Agent", accentColor: "#0284c7", iconText: "Km", binary: "kimi", baseArgs: ["--quiet", "-p"], modelFlag: "--model", effortFlag: null, fullAccessArgs: ["--yolo"], readOnlyArgs: [], promptDelivery: "arg", modelsCommand: null, models: [{ slug: "kimi-k2-5", displayName: "Kimi K2.5", shortLabel: "Kimi K2.5" }] },
            { id: "goose", name: "Block Goose", description: "MCP 原生工程 Agent", accentColor: "#d97706", iconText: "Gs", binary: "goose", baseArgs: ["run", "--text"], modelFlag: null, effortFlag: null, fullAccessArgs: [], readOnlyArgs: [], promptDelivery: "arg", modelsCommand: null, models: [{ slug: "default", displayName: "Goose Default", shortLabel: "Goose" }] },
            { id: "cursor-agent", name: "Cursor Agent CLI", description: "Cursor 官方终端无头 Agent", accentColor: "#111216", iconText: "Cu", binary: "cursor-agent", baseArgs: ["-p"], modelFlag: "--model", effortFlag: null, fullAccessArgs: ["--force"], readOnlyArgs: [], promptDelivery: "arg", modelsCommand: null, models: [{ slug: "auto", displayName: "Cursor Auto", shortLabel: "Cursor Auto" }] },
        ];
        const storedPluginMap = new Map();
        try {
            const pluginsCfgPath = path.join(ospecHome, "agent-plugins.json");
            if (fs.existsSync(pluginsCfgPath)) {
                const parsedCfg = JSON.parse(fs.readFileSync(pluginsCfgPath, "utf8"));
                for (const item of (parsedCfg && parsedCfg.plugins) || []) {
                    if (item && typeof item.id === "string") {
                        storedPluginMap.set(item.id.toLowerCase(), item);
                    }
                }
            }
        }
        catch { /* ignore */ }
        const agentPlugins = [];
        for (const preset of builtinPlugins) {
            const ov = storedPluginMap.get(preset.id);
            storedPluginMap.delete(preset.id);
            const bin = (ov && ov.binary) || preset.binary;
            const resolvedPath = resolveLocalBinary(bin, enrichedPath);
            const available = Boolean(resolvedPath);
            const enabled = ov && ov.explicitEnabled !== undefined ? Boolean(ov.explicitEnabled) : available;
            const plugObj = {
                ...preset,
                ...(ov || {}),
                id: preset.id,
                binary: bin,
                builtinPreset: true,
                enabled,
                available,
                resolvedPath,
            };
            agentPlugins.push(plugObj);
            if (enabled) {
                runners.push({
                    id: plugObj.id,
                    label: plugObj.name,
                    available,
                    resolvedCommand: available ? `${bin} ${(plugObj.baseArgs || []).join(" ")}`.trim() : null,
                    binaryPath: resolvedPath,
                    isPlugin: true,
                    accentColor: plugObj.accentColor,
                    iconText: plugObj.iconText,
                    hint: available ? `你的电脑插件已就绪 (${plugObj.description})` : `未在你的电脑检测到 ${bin} CLI`,
                });
            }
        }
        for (const custom of storedPluginMap.values()) {
            const cid = String(custom.id || "").toLowerCase();
            if (!cid || ["claude", "codex", "agy", "ospec", "custom"].includes(cid))
                continue;
            const bin = String(custom.binary || cid);
            const resolvedPath = resolveLocalBinary(bin, enrichedPath);
            const available = Boolean(resolvedPath);
            const enabled = custom.explicitEnabled !== false;
            const plugObj = {
                id: cid,
                name: custom.name || cid,
                description: custom.description || `自定义 CLI Agent (${bin})`,
                accentColor: custom.accentColor || "#334155",
                iconText: custom.iconText || String(custom.name || cid).slice(0, 2).toUpperCase(),
                binary: bin,
                baseArgs: Array.isArray(custom.baseArgs) ? custom.baseArgs : [],
                modelFlag: custom.modelFlag !== undefined ? custom.modelFlag : "--model",
                effortFlag: custom.effortFlag || null,
                fullAccessArgs: Array.isArray(custom.fullAccessArgs) ? custom.fullAccessArgs : [],
                readOnlyArgs: Array.isArray(custom.readOnlyArgs) ? custom.readOnlyArgs : [],
                promptDelivery: custom.promptDelivery || "arg",
                modelsCommand: Array.isArray(custom.modelsCommand) ? custom.modelsCommand : null,
                models: Array.isArray(custom.models) && custom.models.length > 0
                    ? custom.models
                    : [{ slug: "default", displayName: "默认模型 (Default)", shortLabel: "Default" }],
                builtinPreset: false,
                enabled,
                available,
                resolvedPath,
            };
            agentPlugins.push(plugObj);
            if (enabled) {
                runners.push({
                    id: plugObj.id,
                    label: plugObj.name,
                    available,
                    resolvedCommand: available ? `${bin} ${(plugObj.baseArgs || []).join(" ")}`.trim() : null,
                    binaryPath: resolvedPath,
                    isPlugin: true,
                    accentColor: plugObj.accentColor,
                    iconText: plugObj.iconText,
                    hint: available ? `你的电脑插件已就绪 (${plugObj.description})` : `未在你的电脑检测到 ${bin} CLI`,
                });
            }
        }
        const discoveredModels = [];
        const seenModels = new Set();
        const pushDiscovered = (opt) => {
            const key = `${opt.runner}:${String(opt.slug || "").toLowerCase()}`;
            if (!opt.slug || !/^[A-Za-z0-9._:/-]{1,96}$/.test(opt.slug) || seenModels.has(key))
                return;
            seenModels.add(key);
            discoveredModels.push(opt);
        };
        let upstreamModelsSyncedAt = null;
        try {
            const upstreamCachePath = path.join(ospecHome, "upstream-models-cache.json");
            if (fs.existsSync(upstreamCachePath)) {
                const upParsed = JSON.parse(fs.readFileSync(upstreamCachePath, "utf8"));
                if (upParsed && typeof upParsed.syncedAt === "string") {
                    upstreamModelsSyncedAt = upParsed.syncedAt;
                }
                const byProv = (upParsed && upParsed.modelsByProvider) || {};
                for (const list of Object.values(byProv)) {
                    if (Array.isArray(list)) {
                        for (const m of list)
                            pushDiscovered(m);
                    }
                }
            }
        }
        catch { /* ignore */ }
        try {
            const codexCachePath = path.join(os.homedir(), ".codex", "models_cache.json");
            if (fs.existsSync(codexCachePath)) {
                const parsed = JSON.parse(fs.readFileSync(codexCachePath, "utf8"));
                for (const m of (parsed && parsed.models) || []) {
                    const slug = String((m && m.slug) || "").trim();
                    if (!slug)
                        continue;
                    const displayName = String((m && m.display_name) || slug).trim();
                    const shortLabel = displayName.replace(/^(OpenAI|GPT)[-\s]+/i, "").replace(/-/g, " ").trim() || displayName;
                    const efforts = ((m && m.supported_reasoning_levels) || [])
                        .map((x) => String((x && x.effort) || "").toLowerCase())
                        .filter((v) => ["low", "medium", "high", "xhigh", "max", "ultra"].includes(v));
                    pushDiscovered({
                        runner: "codex",
                        slug,
                        displayName,
                        shortLabel,
                        visibility: /auto-review/i.test(slug) ? "hide" : "list",
                        defaultReasoning: (m && m.default_reasoning_level) || "medium",
                        supportedReasoning: efforts.length > 0 ? efforts : stdEfforts,
                        supportsCyberAccess: true,
                    });
                }
            }
        }
        catch { /* ignore */ }
        for (const p of [
            { runner: "codex", slug: "gpt-6-luna", displayName: "GPT-6-Luna", shortLabel: "6 Luna", visibility: "list", supportsCyberAccess: true },
            { runner: "codex", slug: "gpt-5.6-luna", displayName: "GPT-5.6-Luna", shortLabel: "5.6 Luna", visibility: "list", supportsCyberAccess: true },
            { runner: "codex", slug: "gpt-5.6-terra", displayName: "GPT-5.6-Terra", shortLabel: "5.6 Terra", visibility: "list", supportsCyberAccess: true },
            { runner: "codex", slug: "gpt-5.4", displayName: "GPT-5.4", shortLabel: "5.4", visibility: "list", supportsCyberAccess: true },
            { runner: "claude", slug: "claude-opus-5-5", displayName: "Claude Opus 5.5", shortLabel: "Opus 5.5", visibility: "list" },
            { runner: "claude", slug: "claude-fable-5-2", displayName: "Claude Fable 5.2", shortLabel: "Fable 5.2", visibility: "list" },
            { runner: "claude", slug: "claude-sonnet-5-5", displayName: "Claude Sonnet 5.5", shortLabel: "Sonnet 5.5", visibility: "list" },
            { runner: "claude", slug: "claude-haiku-5-5", displayName: "Claude Haiku 5.5", shortLabel: "Haiku 5.5", visibility: "list" },
            { runner: "claude", slug: "claude-opus-4-6", displayName: "Claude Opus 4.6", shortLabel: "Opus 4.6", visibility: "list" },
            { runner: "claude", slug: "claude-sonnet-4-6", displayName: "Claude Sonnet 4.6", shortLabel: "Sonnet 4.6", visibility: "list" },
            { runner: "agy", slug: "gemini-4-neon", displayName: "Gemini 4 Neon", shortLabel: "4 Neon", visibility: "list" },
            { runner: "agy", slug: "gemini-4-carbon", displayName: "Gemini 4 Carbon", shortLabel: "4 Carbon", visibility: "list" },
            { runner: "agy", slug: "gemini-4-hydrogen", displayName: "Gemini 4 Hydrogen", shortLabel: "4 Hydrogen", visibility: "list" },
            { runner: "agy", slug: "orchestrator-neon", displayName: "Orchestrator (Neon)", shortLabel: "Orch Neon", visibility: "list" },
            { runner: "agy", slug: "orchestrator-carbon", displayName: "Orchestrator (Carbon)", shortLabel: "Orch Carbon", visibility: "list" },
            { runner: "agy", slug: "orchestrator-argon", displayName: "Orchestrator (Argon)", shortLabel: "Orch Argon", visibility: "list" },
            { runner: "agy", slug: "claude-opus-5-5", displayName: "Claude Opus 5.5", shortLabel: "Opus 5.5", visibility: "list" },
            { runner: "agy", slug: "claude-sonnet-5-5", displayName: "Claude Sonnet 5.5", shortLabel: "Sonnet 5.5", visibility: "list" },
            { runner: "agy", slug: "gemini-3.8-pro", displayName: "Gemini 3.8 Pro", shortLabel: "3.8 Pro", visibility: "list" },
            { runner: "agy", slug: "gemini-3.8-flash", displayName: "Gemini 3.8 Flash", shortLabel: "3.8 Flash", visibility: "list" },
            { runner: "agy", slug: "gemini-2.5-pro", displayName: "Gemini 2.5 Pro", shortLabel: "2.5 Pro", visibility: "list" },
            { runner: "agy", slug: "gemini-2.5-flash", displayName: "Gemini 2.5 Flash", shortLabel: "2.5 Flash", visibility: "list" },
        ]) {
            pushDiscovered({ ...p, defaultReasoning: "medium", supportedReasoning: stdEfforts });
        }
        for (const plug of agentPlugins) {
            if (!plug.enabled)
                continue;
            for (const m of plug.models || []) {
                pushDiscovered({
                    runner: plug.id,
                    slug: m.slug,
                    displayName: m.displayName || m.slug,
                    shortLabel: m.shortLabel || m.slug,
                    visibility: "list",
                    defaultReasoning: "medium",
                    supportedReasoning: stdEfforts,
                });
            }
        }
        return {
            checkedAt: new Date().toISOString(),
            bridgePlatform: getPlatformDisplayName(),
            agentPlugins,
            upstreamModelsSyncedAt,
            runners,
            ospecCliAvailable: Boolean(ospecBin),
            ospecBinaryPath: ospecBin,
            localCredentialReady: true,
            discoveredModels,
            installedSkills,
        };
    }
    function handleEnvSyncSkills(params) {
        const targets = listPersonalSkillTargets();
        const localBundledSkillCandidates = [
            path.resolve(__dirname, "..", "workbench-app", "skills", "ospec-workbench", "SKILL.md"),
            path.resolve(__dirname, "..", "..", "assets", "global-skills", "codex", "ospec-workbench", "SKILL.md"),
            path.resolve(__dirname, "..", "..", ".skills", "ospec-workbench", "SKILL.md"),
            path.resolve(__dirname, "..", "..", "skills", "ospec-workbench", "SKILL.md"),
        ];
        let skillContent = "";
        for (const c of localBundledSkillCandidates) {
            if (fs.existsSync(c)) {
                try {
                    skillContent = fs.readFileSync(c, "utf8").trim();
                    if (skillContent)
                        break;
                }
                catch { /* ignore */ }
            }
        }
        if (!skillContent && params && typeof params.skillMarkdown === "string") {
            skillContent = params.skillMarkdown.trim();
        }
        if (!skillContent) {
            throw new Error("未找到可同步的 ospec-workbench SKILL.md 模板");
        }
        const results = targets.map((t) => {
            try {
                fs.mkdirSync(t.targetDir, { recursive: true });
                fs.writeFileSync(path.join(t.targetDir, "SKILL.md"), `${skillContent}\n`, "utf8");
                return {
                    provider: t.provider,
                    label: t.label,
                    targetDir: t.targetDir,
                    ok: true,
                    message: "已同步至你的电脑",
                };
            }
            catch (err) {
                return {
                    provider: t.provider,
                    label: t.label,
                    targetDir: t.targetDir,
                    ok: false,
                    message: err instanceof Error ? err.message : "写入失败",
                };
            }
        });
        const okCount = results.filter((r) => r.ok).length;
        return {
            synced: okCount > 0,
            localCredentialReady: true,
            targets: results,
            message: `已在你的电脑 (${os.hostname()}) 同步 ${okCount}/${results.length} 个 AI 客户端 Skill`,
        };
    }
    function handleFsBrowse(params) {
        const rawDir = params && typeof params.dir === "string" ? params.dir.trim() : "";
        // On Windows, support virtual "::drives" root so users can switch between C:\, D:\, E:\, F:\
        if (process.platform === "win32" && rawDir === "::drives") {
            const entries = [];
            for (const code of "CDEFGHIJKLMNOPQRSTUVWXYZ") {
                const drive = `${code}:\\`;
                if (fs.existsSync(drive)) {
                    entries.push({ name: `${code}: 盘 (${drive})`, path: drive, hasGit: false, hasOspec: false });
                }
            }
            return {
                currentPath: "我的电脑 (磁盘列表)",
                parentPath: null,
                rootRestricted: false,
                entries,
            };
        }
        const fallback = os.homedir();
        let targetDir = rawDir ? path.resolve(expandTildePath(rawDir)) : fallback;
        if (!fs.existsSync(targetDir))
            targetDir = fallback;
        try {
            if (!fs.statSync(targetDir).isDirectory())
                targetDir = path.dirname(targetDir);
        }
        catch {
            targetDir = fallback;
        }
        const canonicalCurrent = fs.realpathSync(targetDir);
        const parsed = path.parse(canonicalCurrent);
        const isDriveRoot = canonicalCurrent === parsed.root;
        const parentPath = isDriveRoot
            ? (process.platform === "win32" ? "::drives" : null)
            : path.dirname(canonicalCurrent);
        const entries = [];
        let dirItems = [];
        try {
            dirItems = fs.readdirSync(canonicalCurrent, { withFileTypes: true });
        }
        catch {
            dirItems = [];
        }
        for (const item of dirItems) {
            if (!item.isDirectory())
                continue;
            if (item.name.startsWith(".") || item.name === "node_modules" || item.name === "$RECYCLE.BIN" || item.name === "System Volume Information") {
                continue;
            }
            const full = path.join(canonicalCurrent, item.name);
            let hasGit = false;
            let hasOspec = false;
            try {
                hasGit = fs.existsSync(path.join(full, ".git"));
                hasOspec = fs.existsSync(path.join(full, ".ospec"));
            }
            catch { /* ignore */ }
            entries.push({ name: item.name, path: full, hasGit, hasOspec });
            if (entries.length >= 120)
                break;
        }
        entries.sort((a, b) => {
            const aScore = (a.hasOspec ? 2 : 0) + (a.hasGit ? 1 : 0);
            const bScore = (b.hasOspec ? 2 : 0) + (b.hasGit ? 1 : 0);
            if (bScore !== aScore)
                return bScore - aScore;
            return a.name.localeCompare(b.name);
        });
        return {
            currentPath: canonicalCurrent,
            parentPath,
            rootRestricted: false,
            entries,
        };
    }
    function handleTree(params) {
        const canonicalRoot = resolveRoot(params);
        let totalFiles = 0;
        let truncated = false;
        function walk(dir, prefix, depth) {
            if (depth > 6 || truncated)
                return [];
            let items = [];
            try {
                items = fs.readdirSync(dir, { withFileTypes: true });
            }
            catch {
                return [];
            }
            const dirs = [];
            const files = [];
            for (const entry of items) {
                if (totalFiles >= 500) {
                    truncated = true;
                    break;
                }
                if (isSensitive(entry.name))
                    continue;
                const full = path.join(dir, entry.name);
                const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
                let real;
                let st;
                try {
                    real = fs.realpathSync(full);
                    if (!isInsideRoot(canonicalRoot, real))
                        continue;
                    st = fs.statSync(real);
                }
                catch {
                    continue;
                }
                if (st.isDirectory()) {
                    if (IGNORED_DIRS.has(entry.name))
                        continue;
                    dirs.push({ name: entry.name, path: rel, type: "dir", children: walk(real, rel, depth + 1) });
                }
                else if (st.isFile()) {
                    if (IGNORED_FILES.has(entry.name))
                        continue;
                    totalFiles += 1;
                    files.push({
                        name: entry.name,
                        path: rel,
                        type: "file",
                        kind: classifyKind(entry.name).kind,
                        sizeBytes: st.size,
                        updatedAt: st.mtime.toISOString(),
                    });
                }
            }
            dirs.sort((a, b) => a.name.localeCompare(b.name));
            files.sort((a, b) => a.name.localeCompare(b.name));
            return [...dirs, ...files];
        }
        const tree = walk(canonicalRoot, "", 0);
        return {
            projectId,
            localPath: canonicalRoot,
            bound: true,
            exists: true,
            totalFiles,
            truncated,
            tree,
        };
    }
    function handleKbList(params) {
        const canonicalRoot = resolveRoot(params);
        return scanLocalFourLayerKb(projectId, canonicalRoot);
    }
    function handleKbLocate(params) {
        const canonicalRoot = resolveRoot(params);
        return locateLocalKbSlices(projectId, canonicalRoot, params || {});
    }
    function handleKbAudit(params) {
        const canonicalRoot = resolveRoot(params);
        return auditLocalKbCoverage(projectId, canonicalRoot);
    }
    function handleKbReindex(params) {
        assertRunnerAllowed();
        const canonicalRoot = resolveRoot(params);
        const projName = (params && params.projectName) || path.basename(canonicalRoot);
        return rebuildLocalLivingIndex(projectId, projName, canonicalRoot);
    }
    function handleKbBootstrap(params) {
        assertRunnerAllowed();
        const canonicalRoot = resolveRoot(params);
        const projName = (params && params.projectName) || path.basename(canonicalRoot);
        const res = bootstrapLocalKb(projectId, projName, canonicalRoot, {
            force: Boolean(params && params.force),
            scanModules: params && params.scanModules === false ? false : true,
        });
        const refreshed = scanLocalFourLayerKb(projectId, canonicalRoot);
        return { ...res, entries: refreshed.entries };
    }
    function handleKbMigrate(params) {
        assertRunnerAllowed();
        const canonicalRoot = resolveRoot(params);
        const projName = (params && params.projectName) || path.basename(canonicalRoot);
        const res = migrateExternalWorkflowKb(projectId, projName, canonicalRoot, {
            apply: Boolean(params && params.apply),
            source: params && typeof params.source === "string" ? params.source : "auto",
            scanModules: params && params.scanModules === false ? false : true,
        });
        const refreshed = scanLocalFourLayerKb(projectId, canonicalRoot);
        return { ...res, entries: refreshed.entries };
    }
    function handleContent(params) {
        const canonicalRoot = resolveRoot(params);
        const rel = normalizeRel(params.path);
        const abs = path.resolve(canonicalRoot, ...rel.split("/"));
        if (!fs.existsSync(abs))
            throw new Error(`File not found: ${rel}`);
        const real = fs.realpathSync(abs);
        if (!isInsideRoot(canonicalRoot, real))
            throw new Error("Path escape blocked");
        const st = fs.statSync(real);
        const { kind, mimeType } = classifyKind(rel);
        const ext = path.extname(rel).toLowerCase();
        if (kind === "image") {
            return {
                projectId,
                path: rel,
                name: path.basename(rel),
                kind,
                mimeType,
                sizeBytes: st.size,
                updatedAt: st.mtime.toISOString(),
                editable: false,
                content: null,
                table: null,
                rawUrl: `/api/projects/${encodeURIComponent(projectId)}/files/raw?source=bridge&path=${encodeURIComponent(rel)}`,
            };
        }
        const buf = fs.readFileSync(real);
        if (buf.includes(0))
            throw new Error("Binary file preview not supported via bridge");
        const content = buf.toString("utf8");
        const table = kind === "table" && (ext === ".csv" || ext === ".tsv")
            ? parseCsvSimple(content, ext === ".tsv" ? "\t" : ",")
            : null;
        return {
            projectId,
            path: rel,
            name: path.basename(rel),
            kind,
            mimeType,
            sizeBytes: st.size,
            updatedAt: st.mtime.toISOString(),
            editable: allowRunner && (kind === "markdown" || kind === "code" || kind === "text"),
            content,
            table,
            rawUrl: null,
        };
    }
    function handleSaveFile(params, requireMarkdown = false) {
        assertRunnerAllowed();
        const canonicalRoot = resolveRoot(params);
        const rel = normalizeRel(params.path);
        if (requireMarkdown && !/\.md$/i.test(rel)) {
            throw new Error("项目知识库仅支持 .md 文档");
        }
        const abs = path.resolve(canonicalRoot, ...rel.split("/"));
        if (!isInsideRoot(canonicalRoot, abs))
            throw new Error("Path escape blocked");
        const parentDir = path.dirname(abs);
        if (!fs.existsSync(parentDir)) {
            fs.mkdirSync(parentDir, { recursive: true });
        }
        const realParent = fs.realpathSync(parentDir);
        if (!isInsideRoot(canonicalRoot, realParent))
            throw new Error("Symlink path escape blocked");
        fs.writeFileSync(abs, String(params.content ?? ""), "utf8");
        return handleContent({ ...params, path: rel });
    }
    function handleRaw(params) {
        const canonicalRoot = resolveRoot(params);
        const rel = normalizeRel(params.path);
        const abs = path.resolve(canonicalRoot, ...rel.split("/"));
        const real = fs.realpathSync(abs);
        if (!isInsideRoot(canonicalRoot, real))
            throw new Error("Path escape blocked");
        const { kind, mimeType } = classifyKind(rel);
        if (kind !== "image")
            throw new Error("Image only");
        const buf = fs.readFileSync(real);
        return { base64: buf.toString("base64"), mimeType, isSvg: mimeType === "image/svg+xml" };
    }
    const activeRunners = new Map();
    function safeGitIn(cwd, args) {
        try {
            return execFileSync("git", args, {
                cwd,
                encoding: "utf8",
                timeout: 12000,
                maxBuffer: 4 * 1024 * 1024,
                windowsHide: true,
                stdio: ["ignore", "pipe", "pipe"],
            });
        }
        catch {
            return null;
        }
    }
    function handleGitDiff(params) {
        const canonicalRoot = resolveRoot(params);
        const isRepo = safeGitIn(canonicalRoot, ["rev-parse", "--is-inside-work-tree"]);
        if (!isRepo || isRepo.trim() !== "true") {
            return {
                source: "bridge",
                branch: null,
                commitSha: null,
                clean: true,
                truncated: false,
                files: [],
                diffText: "",
                message: "桥接目录尚未初始化 Git 仓库",
            };
        }
        const requestedBranch = params && typeof params.branchName === "string" ? params.branchName.trim() : "";
        if (requestedBranch && SAFE_GIT_REF_RE.test(requestedBranch)) {
            const hasBranch = safeGitIn(canonicalRoot, ["rev-parse", "--verify", requestedBranch]);
            if (hasBranch) {
                const headBranch = safeGitIn(canonicalRoot, ["rev-parse", "--abbrev-ref", "HEAD"])?.trim() || "HEAD";
                const commitSha = safeGitIn(canonicalRoot, ["rev-parse", "--short", requestedBranch])?.trim() || null;
                let branchIntegration = null;
                if (requestedBranch !== headBranch) {
                    const lrRaw = (safeGitIn(canonicalRoot, ["rev-list", "--left-right", "--count", `HEAD...${requestedBranch}`]) || "").trim();
                    const [behindStr, aheadStr] = lrRaw.split(/\s+/);
                    const behindCount = Number.parseInt(behindStr || "0", 10) || 0;
                    const aheadCount = Number.parseInt(aheadStr || "0", 10) || 0;
                    branchIntegration = {
                        branchName: requestedBranch,
                        targetBranch: headBranch,
                        aheadCount,
                        behindCount,
                        alreadyMerged: aheadCount === 0,
                        canMerge: aheadCount > 0,
                    };
                }
                const nameStatus = safeGitIn(canonicalRoot, ["diff", "--name-status", `HEAD...${requestedBranch}`]) || "";
                const files = [];
                for (const line of nameStatus.split(/\r?\n/)) {
                    if (!line.trim())
                        continue;
                    const parts = line.split("\t");
                    const st = parts[0]?.trim() || "M";
                    const fp = (parts[parts.length - 1] || "").trim().replace(/\\/g, "/");
                    if (!fp || isSensitive(path.basename(fp)))
                        continue;
                    files.push({ status: st, path: fp, additions: 0, deletions: 0 });
                }
                let diffText = safeGitIn(canonicalRoot, ["diff", "--no-color", "--unified=3", `HEAD...${requestedBranch}`]) || "";
                let truncated = false;
                if (diffText.length > 160000) {
                    diffText = diffText.slice(0, 160000) + "\n... [Diff truncated]";
                    truncated = true;
                }
                if (files.length > 0 || diffText.trim().length > 0) {
                    return { source: "bridge", branch: requestedBranch, commitSha, clean: files.length === 0, truncated, files, diffText, branchIntegration };
                }
            }
        }
        const branch = safeGitIn(canonicalRoot, ["rev-parse", "--abbrev-ref", "HEAD"])?.trim() || null;
        const commitSha = safeGitIn(canonicalRoot, ["rev-parse", "--short", "HEAD"])?.trim() || null;
        const statusRaw = safeGitIn(canonicalRoot, ["status", "--porcelain=v1"]) || "";
        const files = [];
        for (const line of statusRaw.split(/\r?\n/)) {
            if (!line || line.length < 4)
                continue;
            const status = line.slice(0, 2).trim() || "M";
            const filePath = line.slice(3).trim().replace(/^"|"$/g, "").replace(/\\/g, "/");
            if (!filePath || isSensitive(path.basename(filePath)))
                continue;
            files.push({ status, path: filePath, additions: 0, deletions: 0 });
        }
        let diffText = "";
        const tracked = files.filter((f) => f.status !== "??").map((f) => f.path).slice(0, 50);
        if (tracked.length > 0) {
            diffText =
                safeGitIn(canonicalRoot, ["diff", "--no-color", "--unified=3", "HEAD", "--", ...tracked]) ||
                    safeGitIn(canonicalRoot, ["diff", "--no-color", "--unified=3", "--", ...tracked]) ||
                    "";
        }
        else if (files.length === 0 && commitSha) {
            diffText = safeGitIn(canonicalRoot, ["show", "--no-color", "--unified=3", "--stat", "--patch", "-n", "1", "HEAD"]) || "";
        }
        let truncated = false;
        if (diffText.length > 160000) {
            diffText = diffText.slice(0, 160000) + "\n... [Diff truncated]";
            truncated = true;
        }
        return { source: "bridge", branch, commitSha, clean: files.length === 0, truncated, files, diffText };
    }
    function handleGitMerge(params) {
        assertRunnerAllowed();
        const canonicalRoot = resolveRoot(params);
        const branchName = String(params.branchName || "").trim();
        if (!branchName || !SAFE_GIT_REF_RE.test(branchName) || branchName.startsWith("-")) {
            throw new Error("非法的待合入 Git 分支名");
        }
        const strategy = params.strategy === "squash" ? "squash" : "no-ff";
        const commitMsg = String(params.commitMessage || `feat(ospec): merge ${branchName}`).trim();
        const targetBranch = safeGitIn(canonicalRoot, ["rev-parse", "--abbrev-ref", "HEAD"])?.trim() || "HEAD";
        if (branchName === targetBranch) {
            throw new Error("目标分支与待合入分支相同");
        }
        let dirtyRaw = safeGitIn(canonicalRoot, ["status", "--porcelain=v1", "--untracked-files=no"]) || "";
        if (dirtyRaw.trim()) {
            const dirtyPaths = dirtyRaw
                .split(/\r?\n/)
                .filter((l) => l.trim().length > 0)
                .map((l) => l.replace(/^\s*[MADRCU?!]+\s+/, "").trim().replace(/^"|"$/g, "").replace(/\\/g, "/"))
                .filter(Boolean);
            const onlyOspecKb = dirtyPaths.length > 0 &&
                dirtyPaths.every((p) => p.startsWith(".ospec/") || p === "docs/project/feature-catalog.md");
            if (onlyOspecKb) {
                safeGitIn(canonicalRoot, ["add", "--", ...dirtyPaths]);
                safeGitIn(canonicalRoot, [
                    "-c",
                    "user.name=OSpec Workbench",
                    "-c",
                    "user.email=workbench@ospec.local",
                    "commit",
                    "-m",
                    "chore(ospec): sync living knowledge base before branch merge",
                ]);
                dirtyRaw = safeGitIn(canonicalRoot, ["status", "--porcelain=v1", "--untracked-files=no"]) || "";
            }
        }
        if (dirtyRaw.trim()) {
            throw new Error(`你电脑上的主分支 (${targetBranch}) 存在未提交改动，请先提交或暂存后再合入任务分支`);
        }
        const ahead = Number.parseInt((safeGitIn(canonicalRoot, ["rev-list", "--count", `HEAD..${branchName}`]) || "0").trim(), 10) || 0;
        if (ahead > 0) {
            try {
                if (strategy === "squash") {
                    execFileSync("git", ["merge", "--squash", branchName], { cwd: canonicalRoot, stdio: "pipe", timeout: 15000, windowsHide: true });
                    execFileSync("git", ["-c", "user.name=OSpec Workbench", "-c", "user.email=workbench@ospec.local", "commit", "-m", commitMsg], {
                        cwd: canonicalRoot,
                        stdio: "pipe",
                        timeout: 15000,
                        windowsHide: true,
                    });
                }
                else {
                    execFileSync("git", ["-c", "user.name=OSpec Workbench", "-c", "user.email=workbench@ospec.local", "merge", "--no-ff", "-m", commitMsg, branchName], {
                        cwd: canonicalRoot,
                        stdio: "pipe",
                        timeout: 15000,
                        windowsHide: true,
                    });
                }
            }
            catch {
                safeGitIn(canonicalRoot, strategy === "squash" ? ["reset", "--hard", "HEAD"] : ["merge", "--abort"]);
                throw new Error(`合入分支 ${branchName} 发生冲突，已自动安全回滚主分支`);
            }
        }
        const mergeCommitSha = safeGitIn(canonicalRoot, ["rev-parse", "--short", "HEAD"])?.trim() || null;
        let branchDeleted = false;
        if (params.deleteBranch !== false) {
            branchDeleted = safeGitIn(canonicalRoot, ["branch", "-D", branchName]) !== null;
        }
        return { targetBranch, mergeCommitSha, branchDeleted };
    }
    function handleGitClone(params) {
        assertRunnerAllowed();
        const repoUrl = String(params.repoUrl || "").trim();
        if (!repoUrl || (!/^https?:\/\//i.test(repoUrl) && !/^git@/i.test(repoUrl))) {
            throw new Error("非法的远端 Git 仓库 URL");
        }
        const branch = params.branch ? String(params.branch).trim() : "";
        if (branch && (!SAFE_GIT_REF_RE.test(branch) || branch.startsWith("-"))) {
            throw new Error("非法的分支名");
        }
        const rawRepoName = String(params.repoName || repoUrl.replace(/\.git$/i, "").split(/[/:]/).pop() || "repo")
            .replace(/[^A-Za-z0-9._-]/g, "-")
            .slice(0, 64);
        const targetDir = params.targetDir && String(params.targetDir).trim()
            ? path.resolve(expandTildePath(String(params.targetDir).trim()))
            : path.resolve(os.homedir(), "ospec-projects", rawRepoName);
        if (isBlockedSystemDir(targetDir)) {
            throw new Error(`安全限制：禁止克隆至系统目录 (${targetDir})`);
        }
        const proxyArgs = detectGitProxyArgs(repoUrl);
        if (!fs.existsSync(path.join(targetDir, ".git"))) {
            fs.mkdirSync(path.dirname(targetDir), { recursive: true });
            const cloneArgs = [...proxyArgs, "clone"];
            if (branch)
                cloneArgs.push("--branch", branch);
            cloneArgs.push(repoUrl, targetDir);
            execFileSync("git", cloneArgs, {
                stdio: "pipe",
                timeout: 120000,
                windowsHide: true,
            });
        }
        if (params.projectId) {
            registerLocalProjectPath(params.projectId, targetDir);
        }
        if (params.projectId && params.workbenchUrl) {
            const ospecDir = path.join(targetDir, ".ospec");
            fs.mkdirSync(ospecDir, { recursive: true });
            fs.writeFileSync(path.join(ospecDir, "project.json"), JSON.stringify({
                ospecVersion: "4.0",
                protocolVersion: "1.0.0",
                workbenchUrl: params.workbenchUrl,
                projectId: params.projectId,
                projectCode: params.projectCode || null,
                projectName: params.projectName || rawRepoName,
                industry: params.industry || "saas",
                localPath: targetDir,
                gitRemoteUrl: repoUrl,
                boundAt: new Date().toISOString(),
            }, null, 2), "utf8");
        }
        const activeBranch = safeGitIn(targetDir, ["rev-parse", "--abbrev-ref", "HEAD"])?.trim() || branch || "main";
        const commitSha = safeGitIn(targetDir, ["rev-parse", "--short", "HEAD"])?.trim() || null;
        return { localPath: targetDir, branch: activeBranch, commitSha };
    }
    function handleGitPull(params) {
        assertRunnerAllowed();
        const canonicalRoot = resolveRoot(params);
        const remoteOrigin = safeGitIn(canonicalRoot, ["remote", "get-url", "origin"])?.trim() || "";
        const proxyArgs = detectGitProxyArgs(remoteOrigin);
        const out = execFileSync("git", [...proxyArgs, "pull", "--ff-only"], {
            cwd: canonicalRoot,
            encoding: "utf8",
            stdio: ["ignore", "pipe", "pipe"],
            timeout: 60000,
            windowsHide: true,
        }).trim();
        const branch = safeGitIn(canonicalRoot, ["rev-parse", "--abbrev-ref", "HEAD"])?.trim() || null;
        const commitSha = safeGitIn(canonicalRoot, ["rev-parse", "--short", "HEAD"])?.trim() || null;
        return { localPath: canonicalRoot, branch, commitSha, summary: out || "Already up to date." };
    }
    function assertRunnerAllowed() {
        if (!allowRunner) {
            throw new Error("安全限制：本机 Bridge 默认处于只读安全模式（仅开放文件预览与 Git Diff）。如需允许远端工作台拉起本机 AI CLI，请在本地显式执行 ospec bridge --allow-runner");
        }
    }
    function pruneBridgeRunners() {
        if (activeRunners.size <= 30)
            return;
        for (const [id, rec] of activeRunners.entries()) {
            if (activeRunners.size <= 30)
                break;
            if (rec.status !== "running") {
                activeRunners.delete(id);
            }
        }
    }
    const DEFAULT_SHARED_DIRS = ["node_modules", ".venv", "venv", "vendor", "client/node_modules", "server/node_modules", "web/node_modules", "workbench/node_modules"];
    const DEFAULT_COPY_FILES = [".env", ".env.local", ".env.development", ".env.development.local", ".npmrc"];
    function provisionBridgeWorktree(repoRoot, wtPath) {
        let sharedDirs = [...DEFAULT_SHARED_DIRS];
        let copyFiles = [...DEFAULT_COPY_FILES];
        const recipeFile = path.join(repoRoot, ".ospec", "worktree.json");
        if (fs.existsSync(recipeFile)) {
            try {
                const parsed = JSON.parse(fs.readFileSync(recipeFile, "utf8"));
                if (Array.isArray(parsed.sharedDirs))
                    sharedDirs = parsed.sharedDirs;
                if (Array.isArray(parsed.copyFiles))
                    copyFiles = parsed.copyFiles;
            }
            catch { /* ignore */ }
        }
        const wtInclude = path.join(repoRoot, ".worktreeinclude");
        if (fs.existsSync(wtInclude)) {
            try {
                for (const line of fs.readFileSync(wtInclude, "utf8").split(/\r?\n/)) {
                    const t = line.trim();
                    if (t && !t.startsWith("#"))
                        copyFiles.push(t);
                }
            }
            catch { /* ignore */ }
        }
        const linkedDirs = [];
        const copiedFiles = [];
        for (const rawRel of sharedDirs) {
            const rel = String(rawRel || "").trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
            if (!rel || rel.includes("..") || rel.includes(".git"))
                continue;
            const src = path.resolve(repoRoot, ...rel.split("/"));
            const dst = path.resolve(wtPath, ...rel.split("/"));
            if (!isInsideRoot(repoRoot, src) || !isInsideRoot(wtPath, dst))
                continue;
            if (!fs.existsSync(src) || fs.existsSync(dst))
                continue;
            try {
                if (!fs.statSync(src).isDirectory())
                    continue;
                fs.mkdirSync(path.dirname(dst), { recursive: true });
                fs.symlinkSync(src, dst, process.platform === "win32" ? "junction" : "dir");
                linkedDirs.push(rel);
            }
            catch { /* ignore */ }
        }
        for (const rawRel of copyFiles) {
            const rel = String(rawRel || "").trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
            if (!rel || rel.includes("..") || rel.includes(".git"))
                continue;
            const src = path.resolve(repoRoot, ...rel.split("/"));
            const dst = path.resolve(wtPath, ...rel.split("/"));
            if (!isInsideRoot(repoRoot, src) || !isInsideRoot(wtPath, dst))
                continue;
            if (!fs.existsSync(src) || fs.existsSync(dst))
                continue;
            try {
                const st = fs.lstatSync(src);
                if (!st.isFile() || st.isSymbolicLink() || st.size > 512 * 1024)
                    continue;
                fs.mkdirSync(path.dirname(dst), { recursive: true });
                fs.copyFileSync(src, dst);
                copiedFiles.push(rel);
            }
            catch { /* ignore */ }
        }
        try {
            if (linkedDirs.length > 0) {
                fs.writeFileSync(`${wtPath}..ospec-worktree-links.json`, JSON.stringify({ linkedDirs, copiedFiles }), "utf8");
            }
        }
        catch { /* ignore */ }
        return { linkedDirs, copiedFiles };
    }
    function teardownBridgeWorktree(wtPath) {
        if (!wtPath)
            return;
        const sidecar = `${wtPath}..ospec-worktree-links.json`;
        let tracked = [...DEFAULT_SHARED_DIRS];
        if (fs.existsSync(sidecar)) {
            try {
                const p = JSON.parse(fs.readFileSync(sidecar, "utf8"));
                if (Array.isArray(p.linkedDirs))
                    tracked = Array.from(new Set([...tracked, ...p.linkedDirs]));
            }
            catch { /* ignore */ }
        }
        if (fs.existsSync(wtPath)) {
            for (const rel of tracked) {
                const clean = String(rel || "").trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
                if (!clean || clean.includes(".."))
                    continue;
                const dst = path.resolve(wtPath, ...clean.split("/"));
                if (!isInsideRoot(wtPath, dst))
                    continue;
                try {
                    if (fs.lstatSync(dst).isSymbolicLink()) {
                        try {
                            fs.unlinkSync(dst);
                        }
                        catch {
                            if (process.platform === "win32") {
                                fs.rmdirSync(dst);
                            }
                        }
                    }
                }
                catch { /* ignore */ }
            }
        }
        if (fs.existsSync(sidecar)) {
            try {
                fs.unlinkSync(sidecar);
            }
            catch { /* ignore */ }
        }
    }
    function handleRunnerSpawn(params) {
        assertRunnerAllowed();
        const runnerId = params.runnerId || `brgrun-${Date.now().toString(36)}`;
        const runner = params.runner || "claude";
        if (runner === "custom" || params.customCommand) {
            throw new Error("安全限制：本机 Bridge 永久禁止执行远端下发的 custom 自定义 Shell 命令");
        }
        const isCoreRunner = ["claude", "codex", "agy"].includes(runner);
        const pluginSpec = !isCoreRunner && params.pluginSpec && typeof params.pluginSpec === "object"
            ? params.pluginSpec
            : null;
        if (!isCoreRunner && !pluginSpec) {
            throw new Error(`不支持的受管 AI CLI 类型: ${runner}`);
        }
        const canonicalRoot = resolveRoot(params);
        let prompt = String(params.prompt || "");
        const model = params.model ? String(params.model).trim() : "";
        if (model && (!SAFE_MODEL_RE.test(model) || model.startsWith("-"))) {
            throw new Error("模型参数包含非法字符");
        }
        const enrichedPath = getEnrichedPath();
        let workingDir = canonicalRoot;
        let worktreePath = null;
        let branchName = null;
        let provisionSummary = null;
        if (params.useWorktree && safeGitIn(canonicalRoot, ["rev-parse", "--is-inside-work-tree"])?.trim() === "true") {
            const safeTask = String(params.taskCode || "task").toLowerCase().replace(/[^a-z0-9-]+/g, "-");
            const labelSlug = params.branchLabel
                ? String(params.branchLabel).toLowerCase().replace(/[^a-z0-9-]+/g, "-").slice(0, 14)
                : "";
            const suffix = Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 4);
            const dirTag = labelSlug ? `${safeTask}-${labelSlug}-${suffix}` : `${safeTask}-${suffix}`;
            let canonicalTmp = os.tmpdir();
            try {
                canonicalTmp = fs.realpathSync(canonicalTmp);
            }
            catch { /* keep default tmpdir */ }
            const wtBase = path.join(canonicalTmp, "ospec-worktrees");
            fs.mkdirSync(wtBase, { recursive: true });
            const candidateWt = path.join(wtBase, dirTag);
            const reuseBranch = params.reuseBranch ? String(params.reuseBranch).trim() : "";
            let reused = false;
            if (reuseBranch && SAFE_GIT_REF_RE.test(reuseBranch) && !reuseBranch.startsWith("-")) {
                if (safeGitIn(canonicalRoot, ["rev-parse", "--verify", reuseBranch])) {
                    safeGitIn(canonicalRoot, ["worktree", "prune"]);
                    // Check if `reuseBranch` is already mounted at an existing worktree directory on disk
                    const wtListPorcelain = safeGitIn(canonicalRoot, ["worktree", "list", "--porcelain"]) || "";
                    let existingMountedWt = "";
                    const targetRef = `refs/heads/${reuseBranch}`;
                    for (const block of wtListPorcelain.trim().split(/\r?\n\r?\n+/)) {
                        let bPath = "";
                        let bRef = "";
                        for (const line of block.split(/\r?\n/)) {
                            if (line.startsWith("worktree "))
                                bPath = line.slice(9).trim();
                            else if (line.startsWith("branch "))
                                bRef = line.slice(7).trim();
                        }
                        if (bRef === targetRef &&
                            bPath &&
                            path.resolve(bPath).toLowerCase() !== path.resolve(canonicalRoot).toLowerCase() &&
                            fs.existsSync(bPath)) {
                            existingMountedWt = path.resolve(bPath);
                            break;
                        }
                    }
                    if (existingMountedWt) {
                        workingDir = existingMountedWt;
                        worktreePath = existingMountedWt;
                        branchName = reuseBranch;
                        reused = true;
                    }
                    else {
                        const out = safeGitIn(canonicalRoot, ["worktree", "add", candidateWt, reuseBranch]);
                        if (out !== null && fs.existsSync(candidateWt)) {
                            workingDir = candidateWt;
                            worktreePath = candidateWt;
                            branchName = reuseBranch;
                            reused = true;
                        }
                    }
                }
            }
            if (!reused) {
                const candidateBranch = `ospec/${dirTag}`;
                const added = safeGitIn(canonicalRoot, ["worktree", "add", "-b", candidateBranch, candidateWt, "HEAD"]);
                if (added !== null && fs.existsSync(candidateWt)) {
                    workingDir = candidateWt;
                    worktreePath = candidateWt;
                    branchName = candidateBranch;
                }
            }
            if (worktreePath) {
                const prov = provisionBridgeWorktree(canonicalRoot, worktreePath);
                const notes = [];
                if (reused)
                    notes.push(`复用原任务分支 ${branchName}`);
                if (prov.linkedDirs.length > 0)
                    notes.push(`零拷贝共享依赖 [${prov.linkedDirs.join(", ")}]`);
                if (prov.copiedFiles.length > 0)
                    notes.push(`同步配置 [${prov.copiedFiles.join(", ")}]`);
                if (notes.length > 0)
                    provisionSummary = notes.join(" · ");
            }
        }
        const rawEffort = String((params && params.reasoningEffort) || "").trim().toLowerCase();
        const effort = ["low", "medium", "high", "xhigh", "max", "ultra"].includes(rawEffort) ? rawEffort : "";
        const rawPerm = String((params && params.permissionMode) || "").trim().toLowerCase();
        const permMode = ["full_access", "supervised_auto", "workspace_write", "read_only"].includes(rawPerm) ? rawPerm : "";
        const rawCyber = String((params && params.cyberAccess) || "").trim().toLowerCase();
        const cyberAccess = ["standard", "daybreak_blue", "daybreak_red"].includes(rawCyber) ? rawCyber : "";
        if (permMode === "read_only") {
            prompt = `【只读规划模式 (Read-Only Plan Mode)：严禁创建、修改或删除任何项目文件，仅进行只读分析与方案输出】\n\n${prompt}`;
        }
        const lastMsgPath = runner === "codex" ? path.join(os.tmpdir(), `ospec-bridge-reply-${runnerId}.md`) : null;
        let binName = "claude";
        let cliArgs = ["-p"];
        let useStdinPrompt = true;
        if (runner === "codex") {
            binName = "codex";
            cliArgs = ["exec"];
            if (model)
                cliArgs.push("--model", model);
            if (effort)
                cliArgs.push("-c", `model_reasoning_effort="${effort}"`);
            if (cyberAccess && cyberAccess !== "standard")
                cliArgs.push("--cyber-access-program", cyberAccess);
            if (permMode === "read_only")
                cliArgs.push("-s", "read-only");
            else if (permMode === "workspace_write")
                cliArgs.push("-s", "workspace-write");
            else if (permMode === "supervised_auto")
                cliArgs.push("-s", "workspace-write", "--approve-for-me");
            else if (permMode === "full_access")
                cliArgs.push("--dangerously-bypass-approvals-and-sandbox");
            if (lastMsgPath)
                cliArgs.push("-o", lastMsgPath);
            cliArgs.push("-");
        }
        else if (runner === "agy") {
            const hasAgy = Boolean(resolveLocalBinary("agy", enrichedPath));
            const hasGemini = Boolean(resolveLocalBinary("gemini", enrichedPath));
            binName = hasAgy ? "agy" : hasGemini ? "gemini" : "agy";
            cliArgs = ["-p"];
            if (model)
                cliArgs.push("--model", model);
            if (binName === "agy") {
                if (effort)
                    cliArgs.push("--effort", effort === "ultra" ? "max" : effort);
                if (permMode === "full_access")
                    cliArgs.push("--dangerously-skip-permissions");
                else if (permMode === "supervised_auto")
                    cliArgs.push("--mode", "auto", "--sandbox");
                else if (permMode === "workspace_write")
                    cliArgs.push("--mode", "accept-edits", "--sandbox");
                else if (permMode === "read_only")
                    cliArgs.push("--mode", "plan", "--sandbox");
            }
            else if (binName === "gemini") {
                if (permMode === "full_access")
                    cliArgs.push("-y");
                else if (permMode === "supervised_auto" || permMode === "workspace_write")
                    cliArgs.push("--approval-mode", "auto_edit", "--sandbox");
                else if (permMode === "read_only")
                    cliArgs.push("--sandbox");
            }
        }
        else if (runner === "claude") {
            if (model)
                cliArgs.push("--model", model);
            if (effort)
                cliArgs.push("--effort", effort === "ultra" ? "max" : effort);
            if (permMode === "read_only")
                cliArgs.push("--permission-mode", "plan");
            else if (permMode === "workspace_write")
                cliArgs.push("--permission-mode", "acceptEdits");
            else if (permMode === "supervised_auto")
                cliArgs.push("--permission-mode", "auto");
            else if (permMode === "full_access")
                cliArgs.push("--dangerously-skip-permissions");
        }
        else if (pluginSpec) {
            const safeBinRe = /^[A-Za-z0-9._-]{1,64}$/;
            const safeTokRe = /^[A-Za-z0-9._:/=,{}+@-]{1,96}$/;
            const safeFlagRe = /^-[A-Za-z0-9-]{1,32}$/;
            const candidateBin = String(pluginSpec.binary || "").trim();
            if (!candidateBin || !safeBinRe.test(candidateBin)) {
                throw new Error("非法插件 CLI 命令名");
            }
            binName = candidateBin;
            const filterTokens = (arr) => Array.isArray(arr)
                ? arr.map((x) => String(x || "").trim()).filter((x) => x && safeTokRe.test(x))
                : [];
            cliArgs = [...filterTokens(pluginSpec.baseArgs)];
            if (pluginSpec.modelFlag && safeFlagRe.test(pluginSpec.modelFlag) && model && model !== "default") {
                cliArgs.push(pluginSpec.modelFlag, model);
            }
            if (pluginSpec.effortFlag && safeFlagRe.test(pluginSpec.effortFlag) && effort) {
                cliArgs.push(pluginSpec.effortFlag, effort === "ultra" ? "max" : effort);
            }
            if (permMode === "full_access")
                cliArgs.push(...filterTokens(pluginSpec.fullAccessArgs));
            else if (permMode === "read_only")
                cliArgs.push(...filterTokens(pluginSpec.readOnlyArgs));
            if (pluginSpec.promptDelivery === "stdin") {
                useStdinPrompt = true;
            }
            else {
                useStdinPrompt = false;
                cliArgs.push(prompt);
            }
        }
        const spawnSpec = buildSafeCliSpawnSpec(binName, cliArgs, enrichedPath);
        const state = {
            status: "running",
            exitCode: null,
            finishedAt: null,
            repoRoot: canonicalRoot,
            workingDir,
            worktreePath,
            branchName,
            changedFiles: [],
            assistantReplyMd: null,
            stdoutBuf: "",
            logs: [
                {
                    ts: new Date().toISOString(),
                    stream: "system",
                    text: `在你的电脑 (${os.hostname()} · ${getPlatformDisplayName()}) 启动 ${binName}，目录：${workingDir}${branchName ? ` (隔离分支 ${branchName})` : ""}${provisionSummary ? ` · ${provisionSummary}` : ""}`,
                },
            ],
            child: null,
        };
        const pushLog = (stream, text) => {
            for (const line of String(text).split(/\r?\n/)) {
                if (!line)
                    continue;
                state.logs.push({ ts: new Date().toISOString(), stream, text: line.slice(0, 1500) });
                if (state.logs.length > 250)
                    state.logs.shift();
            }
        };
        const child = spawn(spawnSpec.command, spawnSpec.args, {
            cwd: workingDir,
            shell: spawnSpec.shell,
            windowsVerbatimArguments: spawnSpec.windowsVerbatimArguments,
            windowsHide: true,
            detached: process.platform !== "win32",
            stdio: [useStdinPrompt ? "pipe" : "ignore", "pipe", "pipe"],
            env: { ...process.env, PATH: enrichedPath },
        });
        state.child = child;
        if (useStdinPrompt && child.stdin) {
            child.stdin.on("error", () => undefined);
            child.stdin.end(prompt, "utf8");
        }
        child.stdout?.on("data", (d) => {
            const s = d.toString("utf8");
            if (state.stdoutBuf.length < 22000)
                state.stdoutBuf += s;
            pushLog("stdout", s);
        });
        child.stderr?.on("data", (d) => pushLog("stderr", d.toString("utf8")));
        child.on("error", (err) => {
            pushLog("stderr", err.message);
            state.status = "failed";
            state.exitCode = -1;
            state.finishedAt = new Date().toISOString();
        });
        child.on("close", (code) => {
            if (state.status === "running")
                state.status = code === 0 ? "completed" : "failed";
            state.exitCode = code ?? 0;
            state.finishedAt = new Date().toISOString();
            try {
                const porcelain = safeGitIn(workingDir, ["status", "--porcelain=v1"]) || "";
                const changed = [];
                for (const line of porcelain.split(/\r?\n/)) {
                    if (!line || line.length < 4)
                        continue;
                    const fp = line.slice(3).trim().replace(/^"|"$/g, "").replace(/\\/g, "/").replace(/\/+$/, "");
                    const isSharedDep = fp === "node_modules" || fp === ".venv" || fp === "venv" || fp.endsWith("/node_modules");
                    if (fp && !isSensitive(path.basename(fp)) && !isSharedDep)
                        changed.push(fp);
                }
                if (worktreePath && branchName && changed.length > 0) {
                    safeGitIn(worktreePath, ["add", "--", ...changed]);
                    safeGitIn(worktreePath, [
                        "-c",
                        "user.name=OSpec Bridge",
                        "-c",
                        "user.email=bridge@ospec.local",
                        "commit",
                        "-m",
                        `feat(${params.taskCode || "ospec"}): automated changes via ${binName}`,
                    ]);
                }
                if (worktreePath && code === 0) {
                    teardownBridgeWorktree(worktreePath);
                    safeGitIn(canonicalRoot, ["worktree", "remove", "--force", worktreePath]);
                    safeGitIn(canonicalRoot, ["worktree", "prune"]);
                    if (fs.existsSync(worktreePath)) {
                        teardownBridgeWorktree(worktreePath);
                        try {
                            fs.rmSync(worktreePath, { recursive: true, force: true });
                        }
                        catch { /* ignore */ }
                    }
                }
                state.changedFiles = changed;
                let md = "";
                if (lastMsgPath && fs.existsSync(lastMsgPath)) {
                    try {
                        md = fs.readFileSync(lastMsgPath, "utf8").trim();
                    }
                    catch { /* ignore */ }
                    try {
                        fs.rmSync(lastMsgPath, { force: true });
                    }
                    catch { /* ignore */ }
                }
                if (!md && state.stdoutBuf) {
                    md = String(state.stdoutBuf).replace(/\u001B\[[0-9;]*[A-Za-z]/g, "").trim();
                }
                if (md) {
                    state.assistantReplyMd = md.slice(0, 18000);
                }
            }
            catch { /* ignore */ }
        });
        activeRunners.set(runnerId, state);
        pruneBridgeRunners();
        return {
            runnerId,
            commandPreview: `${binName} ${cliArgs.join(" ")} <stdin:${prompt.length} chars>`.slice(0, 120),
            workingDir,
            worktreePath,
            branchName,
            provisionSummary,
        };
    }
    function handleRunnerLogs(params) {
        assertRunnerAllowed();
        const rec = activeRunners.get(params.runnerId);
        if (!rec)
            return { status: "completed", exitCode: 0, finishedAt: new Date().toISOString(), logs: [], changedFiles: [] };
        return {
            status: rec.status,
            exitCode: rec.exitCode,
            finishedAt: rec.finishedAt,
            logs: rec.logs,
            changedFiles: rec.changedFiles || [],
            assistantReplyMd: rec.assistantReplyMd || null,
        };
    }
    function handleRunnerStop(params) {
        assertRunnerAllowed();
        const rec = activeRunners.get(params.runnerId);
        if (rec && rec.child && rec.child.pid) {
            try {
                if (process.platform === "win32") {
                    execFileSync("taskkill", ["/PID", String(rec.child.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true });
                }
                else {
                    process.kill(-rec.child.pid, "SIGTERM");
                }
            }
            catch {
                try {
                    rec.child.kill("SIGTERM");
                }
                catch { /* ignore */ }
            }
            rec.status = "stopped";
            rec.finishedAt = new Date().toISOString();
        }
        if (params && params.snapshotBeforeStop && rec && rec.worktreePath && fs.existsSync(rec.worktreePath)) {
            try {
                const porcelain = safeGitIn(rec.worktreePath, ["status", "--porcelain=v1"]) || "";
                const changed = [];
                for (const line of porcelain.split(/\r?\n/)) {
                    if (!line || line.length < 4)
                        continue;
                    const fp = line.slice(3).trim().replace(/^"|"$/g, "").replace(/\\/g, "/").replace(/\/+$/, "");
                    const isSharedDep = fp === "node_modules" || fp === ".venv" || fp === "venv" || fp.endsWith("/node_modules");
                    if (fp && !isSensitive(path.basename(fp)) && !isSharedDep)
                        changed.push(fp);
                }
                if (rec.branchName && changed.length > 0) {
                    safeGitIn(rec.worktreePath, ["add", "--", ...changed]);
                    safeGitIn(rec.worktreePath, [
                        "-c",
                        "user.name=OSpec Bridge",
                        "-c",
                        "user.email=bridge@ospec.local",
                        "commit",
                        "-m",
                        "chore(ospec): pre-steer snapshot via personal bridge",
                    ]);
                }
                const repoRoot = rec.repoRoot || defaultRoot;
                teardownBridgeWorktree(rec.worktreePath);
                safeGitIn(repoRoot, ["worktree", "remove", "--force", rec.worktreePath]);
                safeGitIn(repoRoot, ["worktree", "prune"]);
                if (fs.existsSync(rec.worktreePath)) {
                    teardownBridgeWorktree(rec.worktreePath);
                    try {
                        fs.rmSync(rec.worktreePath, { recursive: true, force: true });
                    }
                    catch { /* ignore */ }
                }
            }
            catch { /* ignore */ }
        }
        return { stopped: true, branchName: rec ? rec.branchName : null };
    }
    function handleProjectOnboard(params) {
        assertRunnerAllowed();
        const rawDir = String((params && params.localPath) || "").trim();
        if (!rawDir) {
            throw new Error("请提供要导入的本机项目目录路径");
        }
        const resolved = path.resolve(expandTildePath(rawDir));
        if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) {
            throw new Error(`你的电脑上不存在该文件夹: ${resolved}`);
        }
        const canonicalPath = fs.realpathSync(resolved);
        if (isBlockedSystemDir(canonicalPath)) {
            throw new Error(`安全限制：禁止导入系统敏感目录 (${canonicalPath})`);
        }
        const projName = (params && typeof params.projectName === "string" && params.projectName.trim()) ||
            path.basename(canonicalPath) ||
            "Ospec Project";
        const autoInitKb = params && params.autoInitKb === false ? false : true;
        const gitRemoteUrl = safeGitIn(canonicalPath, ["remote", "get-url", "origin"])?.trim() || null;
        let kbAction = "none";
        let detectedWorkflows = [];
        let writtenFiles = [];
        const initialAudit = auditLocalKbCoverage(projectId, canonicalPath);
        let kbCoveragePercent = initialAudit.coveragePercent;
        if (autoInitKb) {
            const migPreview = migrateExternalWorkflowKb(projectId, projName, canonicalPath, {
                apply: false,
                source: "auto",
                scanModules: true,
            });
            if (migPreview.itemCount > 0 && initialAudit.coveragePercent < 100) {
                const mig = migrateExternalWorkflowKb(projectId, projName, canonicalPath, {
                    apply: true,
                    source: "auto",
                    scanModules: true,
                });
                kbAction = "migrated";
                detectedWorkflows = mig.detectedWorkflows || [];
                kbCoveragePercent = mig.coveragePercent;
                writtenFiles = mig.writtenFiles || [];
            }
            else if (initialAudit.coveragePercent === 100) {
                kbAction = "existing";
                kbCoveragePercent = 100;
            }
            else {
                const boot = bootstrapLocalKb(projectId, projName, canonicalPath, {
                    force: false,
                    scanModules: true,
                });
                kbAction = "bootstrapped";
                kbCoveragePercent = boot.coverageAfter;
                writtenFiles = boot.createdFiles || [];
            }
        }
        const refreshed = scanLocalFourLayerKb(projectId, canonicalPath);
        return {
            canonicalPath,
            projectName: projName,
            gitRemoteUrl,
            kbAction,
            detectedWorkflows,
            kbCoveragePercent,
            writtenFiles,
            entries: refreshed.entries,
        };
    }
    function handleIdeOpen(params) {
        assertRunnerAllowed();
        const target = String((params && params.target) || "").trim();
        if (!["cursor", "vscode", "windsurf", "explorer", "terminal"].includes(target)) {
            throw new Error(`不支持的本机编辑器目标: ${target}`);
        }
        let dirToOpen = "";
        if (params && typeof params.worktreePath === "string" && params.worktreePath.trim()) {
            const wtCandidate = path.resolve(expandTildePath(params.worktreePath.trim()));
            if (fs.existsSync(wtCandidate)) {
                dirToOpen = fs.realpathSync(wtCandidate);
            }
        }
        if (!dirToOpen) {
            dirToOpen = resolveRoot(params);
            if (params && typeof params.subPath === "string" && params.subPath.trim()) {
                const cleanSub = params.subPath.trim().replace(/\\/g, "/").replace(/^\/+/, "");
                if (!cleanSub.includes("..")) {
                    const subCandidate = path.resolve(dirToOpen, ...cleanSub.split("/"));
                    if (fs.existsSync(subCandidate) && isInsideRoot(dirToOpen, subCandidate)) {
                        const st = fs.statSync(subCandidate);
                        dirToOpen = st.isDirectory() ? fs.realpathSync(subCandidate) : fs.realpathSync(path.dirname(subCandidate));
                    }
                }
            }
        }
        if (isBlockedSystemDir(dirToOpen)) {
            throw new Error(`安全限制：禁止打开系统目录 (${dirToOpen})`);
        }
        const enrichedPath = getEnrichedPath();
        const launchDetached = (cmd, args, verbatim = false) => {
            if (!isAutomatedTestEnv()) {
                const child = spawn(cmd, args, {
                    cwd: dirToOpen,
                    detached: true,
                    stdio: "ignore",
                    shell: false,
                    windowsHide: target !== "terminal",
                    windowsVerbatimArguments: verbatim,
                    env: { ...process.env, PATH: enrichedPath },
                });
                child.on("error", () => undefined);
                child.unref();
            }
            return `${path.basename(cmd)} ${args.join(" ")}`.trim();
        };
        if (target === "explorer") {
            if (process.platform === "win32")
                return { opened: true, openedPath: dirToOpen, command: launchDetached("explorer.exe", [dirToOpen]) };
            if (process.platform === "darwin")
                return { opened: true, openedPath: dirToOpen, command: launchDetached("open", [dirToOpen]) };
            return { opened: true, openedPath: dirToOpen, command: launchDetached("xdg-open", [dirToOpen]) };
        }
        if (target === "terminal") {
            if (process.platform === "win32") {
                const wt = resolveLocalBinary("wt", enrichedPath);
                if (wt)
                    return { opened: true, openedPath: dirToOpen, command: launchDetached(wt, ["-d", dirToOpen]) };
                const comspec = process.env.ComSpec || "cmd.exe";
                return { opened: true, openedPath: dirToOpen, command: launchDetached(comspec, ["/c", "start", '""', "/D", dirToOpen, "cmd.exe"]) };
            }
            if (process.platform === "darwin") {
                const appName = fs.existsSync("/Applications/iTerm.app") ? "iTerm" : "Terminal";
                return { opened: true, openedPath: dirToOpen, command: launchDetached("open", ["-a", appName, dirToOpen]) };
            }
            for (const term of ["x-terminal-emulator", "gnome-terminal", "konsole", "xfce4-terminal"]) {
                const bin = resolveLocalBinary(term, enrichedPath);
                if (bin) {
                    const args = term === "gnome-terminal" ? [`--working-directory=${dirToOpen}`] : term === "konsole" ? ["--workdir", dirToOpen] : [];
                    return { opened: true, openedPath: dirToOpen, command: launchDetached(bin, args) };
                }
            }
            throw new Error("未在你的电脑上检测到可用的图形终端程序");
        }
        const cliName = target === "vscode" ? "code" : target;
        let bin = resolveLocalBinary(cliName, enrichedPath);
        if (!bin && process.platform === "win32") {
            const home = os.homedir();
            const localApp = process.env.LOCALAPPDATA || path.join(home, "AppData", "Local");
            const prog = process.env.ProgramFiles || "C:\\Program Files";
            const winCandidates = target === "cursor"
                ? [path.join(localApp, "Programs", "cursor", "Cursor.exe"), path.join(prog, "Cursor", "Cursor.exe")]
                : target === "vscode"
                    ? [path.join(localApp, "Programs", "Microsoft VS Code", "Code.exe"), path.join(prog, "Microsoft VS Code", "Code.exe")]
                    : [path.join(localApp, "Programs", "windsurf", "Windsurf.exe"), path.join(prog, "Windsurf", "Windsurf.exe")];
            for (const c of winCandidates) {
                if (fs.existsSync(c)) {
                    bin = c;
                    break;
                }
            }
        }
        if (bin) {
            const spec = buildSafeCliSpawnSpec(bin, [dirToOpen], enrichedPath);
            return { opened: true, openedPath: dirToOpen, command: launchDetached(spec.command, spec.args, spec.windowsVerbatimArguments) };
        }
        if (process.platform === "darwin") {
            const appName = target === "cursor" ? "Cursor" : target === "vscode" ? "Visual Studio Code" : "Windsurf";
            if (fs.existsSync(`/Applications/${appName}.app`)) {
                return { opened: true, openedPath: dirToOpen, command: launchDetached("open", ["-a", appName, dirToOpen]) };
            }
        }
        throw new Error(`未在你的电脑上检测到已安装的 ${target === "vscode" ? "VS Code" : target} 编辑器`);
    }
    function handleRunnerCleanupWorktree(params) {
        assertRunnerAllowed();
        const rec = activeRunners.get(params.runnerId);
        const wtPath = (rec && rec.worktreePath) || (params && params.worktreePath);
        const repoRoot = (rec && rec.repoRoot) || defaultRoot;
        if (wtPath && fs.existsSync(wtPath)) {
            teardownBridgeWorktree(wtPath);
            safeGitIn(repoRoot, ["worktree", "remove", "--force", wtPath]);
            safeGitIn(repoRoot, ["worktree", "prune"]);
            if (fs.existsSync(wtPath)) {
                teardownBridgeWorktree(wtPath);
                try {
                    fs.rmSync(wtPath, { recursive: true, force: true });
                }
                catch { /* ignore */ }
            }
        }
        return { cleaned: true };
    }
    function handleEvaluatorRun(params) {
        assertRunnerAllowed();
        const runner = params.runner || "claude";
        if (!["claude", "codex", "agy"].includes(runner)) {
            throw new Error(`不支持的独立审查 CLI 引擎: ${runner}`);
        }
        const canonicalRoot = resolveRoot(params);
        let prompt = String(params.prompt || "");
        const enrichedPath = getEnrichedPath();
        let binName = "claude";
        let cliArgs = ["-p"];
        if (runner === "codex") {
            binName = "codex";
            cliArgs = ["exec", "--sandbox", "read-only", "-"];
        }
        else if (runner === "agy") {
            const hasAgy = Boolean(resolveLocalBinary("agy", enrichedPath));
            const hasGemini = Boolean(resolveLocalBinary("gemini", enrichedPath));
            binName = hasAgy ? "agy" : hasGemini ? "gemini" : "agy";
            cliArgs = ["-p"];
        }
        const spawnSpec = buildSafeCliSpawnSpec(binName, cliArgs, enrichedPath);
        return new Promise((resolve) => {
            let out = "";
            let done = false;
            const finish = (val) => {
                if (done)
                    return;
                done = true;
                resolve({ output: val });
            };
            let child;
            try {
                child = spawn(spawnSpec.command, spawnSpec.args, {
                    cwd: canonicalRoot,
                    shell: spawnSpec.shell,
                    windowsVerbatimArguments: spawnSpec.windowsVerbatimArguments,
                    windowsHide: true,
                    stdio: ["pipe", "pipe", "pipe"],
                    env: { ...process.env, PATH: enrichedPath },
                });
            }
            catch {
                finish(null);
                return;
            }
            const timer = setTimeout(() => {
                try {
                    child.kill("SIGTERM");
                }
                catch { /* ignore */ }
                finish(null);
            }, 35000);
            if (child.stdin) {
                child.stdin.on("error", () => undefined);
                child.stdin.end(prompt, "utf8");
            }
            child.stdout?.on("data", (d) => {
                if (out.length < 32000)
                    out += d.toString("utf8");
            });
            child.on("error", () => {
                clearTimeout(timer);
                finish(null);
            });
            child.on("close", (code) => {
                clearTimeout(timer);
                finish(code === 0 && out.trim() ? out.trim() : null);
            });
        });
    }
    const EXCLUDED_STAGE_RE = /(^|\/)(node_modules|\.ospec\/attachments|playwright-report|test-results|coverage)(\/|$)|\.(webm|trace\.zip)$/i;
    function isSafeBridgeStagePath(relPath) {
        const norm = String(relPath || "").replace(/\\/g, "/").trim();
        if (!norm || norm.startsWith("..") || path.isAbsolute(norm))
            return false;
        if (isSensitive(path.basename(norm)))
            return false;
        if (EXCLUDED_STAGE_RE.test(norm))
            return false;
        return true;
    }
    function parseBridgePorcelainPaths(statusRaw) {
        const out = [];
        const seen = new Set();
        for (const line of String(statusRaw || "").split(/\r?\n/)) {
            if (!line || line.length < 4)
                continue;
            let fp = line.slice(3).trim().replace(/^"|"$/g, "").replace(/\\/g, "/");
            if (fp.includes(" -> "))
                fp = fp.split(" -> ").pop().trim().replace(/^"|"$/g, "");
            if (isSafeBridgeStagePath(fp) && !seen.has(fp)) {
                seen.add(fp);
                out.push(fp);
            }
        }
        return out;
    }
    function handleAttachmentSave(params) {
        assertRunnerAllowed();
        const mime = String((params && params.mimeType) || "").trim().toLowerCase();
        const rawFileName = String((params && params.fileName) || "attachment").trim();
        const rawExt = path.extname(rawFileName).toLowerCase();
        const imgExtMap = {
            "image/png": ".png",
            "image/jpeg": ".jpg",
            "image/jpg": ".jpg",
            "image/webp": ".webp",
            "image/gif": ".gif",
        };
        const textExts = new Set([
            ".md", ".txt", ".json", ".yaml", ".yml", ".csv", ".tsv",
            ".ts", ".tsx", ".js", ".jsx", ".py", ".go", ".rs", ".java",
            ".c", ".cpp", ".h", ".cs", ".vue", ".svelte", ".html", ".css",
            ".scss", ".sql", ".log", ".xml", ".toml", ".ini", ".sh",
        ]);
        const docExts = new Set([".pdf", ".docx", ".xlsx"]);
        let ext = imgExtMap[mime] || "";
        let kind = "image";
        if (!ext) {
            if (textExts.has(rawExt)) {
                ext = rawExt;
                kind = "text";
            }
            else if (docExts.has(rawExt) || mime === "application/pdf") {
                ext = docExts.has(rawExt) ? rawExt : ".pdf";
                kind = "document";
            }
            else if (mime.startsWith("text/") || mime === "application/json") {
                ext = ".txt";
                kind = "text";
            }
            else {
                throw new Error("不支持的附件类型（支持图片、代码/文本/JSON/CSV/日志及 PDF/Office 文档）");
            }
        }
        let b64 = String((params && params.dataBase64) || "").trim();
        const commaIdx = b64.indexOf(",");
        if (b64.startsWith("data:") && commaIdx >= 0) {
            b64 = b64.slice(commaIdx + 1).trim();
        }
        const buf = Buffer.from(b64, "base64");
        if (buf.length === 0 || buf.length > 10 * 1024 * 1024) {
            throw new Error("附件体积不合法（上限 10 MB）");
        }
        let targetDir;
        try {
            const root = resolveRoot(params);
            targetDir = path.join(root, ".ospec", "attachments");
            fs.mkdirSync(targetDir, { recursive: true });
            const gi = path.join(targetDir, ".gitignore");
            if (!fs.existsSync(gi)) {
                fs.writeFileSync(gi, "*\n!.gitignore\n", "utf8");
            }
        }
        catch {
            targetDir = path.join(os.tmpdir(), "ospec-attachments", String(params.projectId || "global"));
            fs.mkdirSync(targetDir, { recursive: true });
        }
        const id = `att-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
        const safeBase = rawFileName
            .replace(/\.[^.]+$/, "")
            .replace(/[^a-zA-Z0-9_-]+/g, "-")
            .replace(/^-+|-+$/g, "")
            .slice(0, 32) || "attachment";
        const fileName = `${safeBase}-${id}${ext}`;
        const localPath = path.join(targetDir, fileName);
        fs.writeFileSync(localPath, buf);
        const textExcerpt = kind === "text"
            ? buf.toString("utf8").replace(/\0/g, "").slice(0, 4000)
            : null;
        return {
            id,
            fileName,
            mimeType: mime || "application/octet-stream",
            sizeBytes: buf.length,
            localPath,
            kind,
            textExcerpt,
        };
    }
    function handleGitCommit(params) {
        assertRunnerAllowed();
        const canonicalRoot = resolveRoot(params);
        const message = String((params && params.message) || "").trim();
        if (!message)
            throw new Error("请填写 Git 提交说明");
        const statusRaw = safeGitIn(canonicalRoot, ["status", "--porcelain=v1", "-uall"]) || "";
        const safePaths = parseBridgePorcelainPaths(statusRaw);
        if (safePaths.length === 0) {
            throw new Error("当前开发机工作区没有可提交的代码变更");
        }
        for (let i = 0; i < safePaths.length; i += 40) {
            execFileSync("git", ["add", "-A", "--", ...safePaths.slice(i, i + 40)], {
                cwd: canonicalRoot,
                stdio: "ignore",
                timeout: 12000,
                windowsHide: true,
            });
        }
        const cfgName = safeGitIn(canonicalRoot, ["config", "user.name"])?.trim() || "";
        const cfgEmail = safeGitIn(canonicalRoot, ["config", "user.email"])?.trim() || "";
        const commitArgs = [];
        if (!cfgName)
            commitArgs.push("-c", "user.name=OSpec Bridge");
        if (!cfgEmail)
            commitArgs.push("-c", "user.email=bridge@ospec.local");
        commitArgs.push("commit", "-m", message);
        execFileSync("git", commitArgs, {
            cwd: canonicalRoot,
            stdio: ["ignore", "pipe", "pipe"],
            timeout: 15000,
            windowsHide: true,
        });
        const commitSha = safeGitIn(canonicalRoot, ["rev-parse", "--short", "HEAD"])?.trim() || null;
        const branch = safeGitIn(canonicalRoot, ["rev-parse", "--abbrev-ref", "HEAD"])?.trim() || null;
        let pushed = false;
        let pushNote = "";
        if (params && params.push) {
            try {
                const remoteOrigin = safeGitIn(canonicalRoot, ["remote", "get-url", "origin"])?.trim() || "";
                const proxyArgs = detectGitProxyArgs(remoteOrigin, canonicalRoot);
                execFileSync("git", [...proxyArgs, "push"], {
                    cwd: canonicalRoot,
                    stdio: ["ignore", "pipe", "pipe"],
                    timeout: 30000,
                    windowsHide: true,
                });
                pushed = true;
            }
            catch (err) {
                const msg = err && err.message ? String(err.message).split(/\r?\n/)[0].slice(0, 120) : "推送未完成";
                pushNote = `（本地已提交，但推送远端未完成：${msg}）`;
            }
        }
        return {
            committed: true,
            pushed,
            commitSha,
            branch,
            filesCommitted: safePaths.length,
            summary: pushed
                ? `已在开发机提交 ${safePaths.length} 个文件至 ${branch || "HEAD"} (${commitSha}) 并推送到远端`
                : `已在开发机提交 ${safePaths.length} 个文件至 ${branch || "HEAD"} (${commitSha})${pushNote}`,
        };
    }
    function handleGitCheckpointsList(params) {
        const canonicalRoot = resolveRoot(params);
        const raw = safeGitIn(canonicalRoot, [
            "for-each-ref",
            "--sort=-creatordate",
            "--format=%(refname:short)|%(*objectname:short)|%(objectname:short)|%(creatordate:iso-strict)|%(contents:subject)",
            "refs/tags/ospec-checkpoint",
        ]);
        if (!raw)
            return [];
        const items = [];
        for (const line of raw.split(/\r?\n/)) {
            const t = line.trim();
            if (!t)
                continue;
            const [tag, derefSha, objSha, createdAt, ...subj] = t.split("|");
            if (!tag || !tag.startsWith("ospec-checkpoint/"))
                continue;
            items.push({
                tag,
                commitSha: (derefSha || objSha || "").trim(),
                createdAt: (createdAt || new Date().toISOString()).trim(),
                label: subj.join("|").trim() || tag.replace(/^ospec-checkpoint\//, ""),
            });
            if (items.length >= 30)
                break;
        }
        return items;
    }
    function handleGitCheckpointCreate(params) {
        assertRunnerAllowed();
        const canonicalRoot = resolveRoot(params);
        const label = String((params && params.label) || "").trim().slice(0, 120) || "手动安全快照";
        const gitDirRaw = safeGitIn(canonicalRoot, ["rev-parse", "--git-dir"])?.trim() || ".git";
        const realGitDir = path.resolve(canonicalRoot, gitDirRaw);
        const realIndex = path.join(realGitDir, "index");
        const tmpIndex = path.join(os.tmpdir(), `ospec-bridge-ckpt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
        let commitSha = "";
        try {
            if (fs.existsSync(realIndex)) {
                fs.copyFileSync(realIndex, tmpIndex);
            }
            const tmpEnv = { ...process.env, GIT_INDEX_FILE: tmpIndex };
            const statusRaw = safeGitIn(canonicalRoot, ["status", "--porcelain=v1", "-uall"]) || "";
            const safePaths = parseBridgePorcelainPaths(statusRaw);
            for (let i = 0; i < safePaths.length; i += 40) {
                execFileSync("git", ["add", "-A", "--", ...safePaths.slice(i, i + 40)], {
                    cwd: canonicalRoot,
                    env: tmpEnv,
                    stdio: "ignore",
                    timeout: 12000,
                    windowsHide: true,
                });
            }
            const treeSha = execFileSync("git", ["write-tree"], {
                cwd: canonicalRoot,
                env: tmpEnv,
                encoding: "utf8",
                timeout: 10000,
                windowsHide: true,
            }).trim();
            const headSha = safeGitIn(canonicalRoot, ["rev-parse", "--verify", "HEAD"])?.trim() || null;
            const ctArgs = ["-c", "user.name=OSpec Checkpoint", "-c", "user.email=checkpoint@ospec.local", "commit-tree", treeSha];
            if (headSha)
                ctArgs.push("-p", headSha);
            ctArgs.push("-m", label);
            commitSha = execFileSync("git", ctArgs, {
                cwd: canonicalRoot,
                env: tmpEnv,
                encoding: "utf8",
                timeout: 10000,
                windowsHide: true,
            }).trim();
        }
        finally {
            try {
                if (fs.existsSync(tmpIndex))
                    fs.rmSync(tmpIndex, { force: true });
            }
            catch { /* ignore */ }
        }
        const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
        const tag = `ospec-checkpoint/${stamp}-${commitSha.slice(0, 6)}`;
        execFileSync("git", ["-c", "user.name=OSpec Checkpoint", "-c", "user.email=checkpoint@ospec.local", "tag", "-a", tag, commitSha, "-m", label], { cwd: canonicalRoot, stdio: "ignore", timeout: 10000, windowsHide: true });
        return {
            tag,
            label,
            commitSha: commitSha.slice(0, 8),
            createdAt: new Date().toISOString(),
        };
    }
    function handleGitCheckpointRestore(params) {
        assertRunnerAllowed();
        const canonicalRoot = resolveRoot(params);
        const tag = String((params && params.tag) || "").trim();
        if (!tag.startsWith("ospec-checkpoint/") || !SAFE_GIT_REF_RE.test(tag)) {
            throw new Error("非法的安全快照标识");
        }
        const targetSha = safeGitIn(canonicalRoot, ["rev-parse", "--verify", `refs/tags/${tag}^{commit}`])?.trim();
        if (!targetSha) {
            throw new Error(`未找到快照: ${tag}`);
        }
        let backupTag = null;
        const dirtyBefore = (safeGitIn(canonicalRoot, ["status", "--porcelain=v1", "-uall"]) || "").trim();
        if (dirtyBefore) {
            try {
                const bk = handleGitCheckpointCreate({
                    ...params,
                    label: `回滚前自动备份 (目标 ${tag.replace(/^ospec-checkpoint\//, "")})`,
                });
                backupTag = bk.tag;
            }
            catch {
                backupTag = null;
            }
        }
        const treeRaw = safeGitIn(canonicalRoot, ["ls-tree", "-r", "--name-only", targetSha]) || "";
        const snapshotFiles = new Set(treeRaw.split(/\r?\n/).map((s) => s.trim().replace(/\\/g, "/")).filter(Boolean));
        if (snapshotFiles.size > 0) {
            execFileSync("git", ["checkout", targetSha, "--", "."], {
                cwd: canonicalRoot,
                stdio: "ignore",
                timeout: 15000,
                windowsHide: true,
            });
        }
        const currentDirty = parseBridgePorcelainPaths(safeGitIn(canonicalRoot, ["status", "--porcelain=v1", "-uall"]) || "");
        for (const relPath of currentDirty) {
            if (!snapshotFiles.has(relPath) && isSafeBridgeStagePath(relPath)) {
                const absTarget = path.resolve(canonicalRoot, relPath);
                if (isInsideRoot(canonicalRoot, absTarget) && fs.existsSync(absTarget)) {
                    try {
                        fs.rmSync(absTarget, { force: true });
                    }
                    catch { /* ignore */ }
                }
            }
        }
        if (safeGitIn(canonicalRoot, ["rev-parse", "--verify", "HEAD"])?.trim()) {
            safeGitIn(canonicalRoot, ["reset", "-q", "HEAD"]);
        }
        return {
            restored: true,
            tag,
            commitSha: targetSha.slice(0, 8),
            backupTag,
            summary: backupTag
                ? `已在开发机无损回滚至快照 ${tag.replace(/^ospec-checkpoint\//, "")}（已自动备份为 ${backupTag.replace(/^ospec-checkpoint\//, "")}）`
                : `已在开发机无损回滚至快照 ${tag.replace(/^ospec-checkpoint\//, "")}`,
        };
    }
    function handleGitPushBranch(params) {
        assertRunnerAllowed();
        const canonicalRoot = resolveRoot(params);
        const branchName = String((params && params.branchName) || "").trim();
        if (!branchName || !SAFE_GIT_REF_RE.test(branchName) || branchName.startsWith("-")) {
            throw new Error("非法的 Git 分支名称");
        }
        if (!safeGitIn(canonicalRoot, ["rev-parse", "--verify", branchName])?.trim()) {
            throw new Error(`未在本地仓库找到分支: ${branchName}`);
        }
        const targetBranch = (params && params.targetBranch && String(params.targetBranch).trim()) ||
            safeGitIn(canonicalRoot, ["rev-parse", "--abbrev-ref", "HEAD"])?.trim() ||
            "main";
        const remoteUrl = safeGitIn(canonicalRoot, ["remote", "get-url", "origin"])?.trim() || "";
        if (!remoteUrl) {
            throw new Error("开发机本地仓库尚未配置 git remote origin 地址");
        }
        let pushed = false;
        let pushNote = "";
        if (!(params && params.dryRun)) {
            try {
                const proxyArgs = detectGitProxyArgs(remoteUrl, canonicalRoot);
                execFileSync("git", [...proxyArgs, "push", "-u", "origin", branchName], {
                    cwd: canonicalRoot,
                    stdio: ["ignore", "pipe", "pipe"],
                    timeout: 30000,
                    windowsHide: true,
                });
                pushed = true;
            }
            catch (err) {
                const msg = err && err.message ? String(err.message).split(/\r?\n/)[0].slice(0, 120) : "推送未完成";
                pushNote = `（远端推送未完成：${msg}）`;
            }
        }
        return {
            pushed,
            branchName,
            targetBranch,
            remoteUrl,
            pushNote,
        };
    }
    function handleGitWorktreesList(params) {
        const canonicalRoot = resolveRoot(params);
        const listRaw = safeGitIn(canonicalRoot, ["worktree", "list", "--porcelain"]);
        if (!listRaw)
            return [];
        const activeWtPaths = new Set();
        for (const rec of activeRunners.values()) {
            if (rec.status === "running" && rec.worktreePath) {
                activeWtPaths.add(path.resolve(rec.worktreePath).toLowerCase());
            }
        }
        const blocks = listRaw.trim().split(/\r?\n\r?\n+/);
        const out = [];
        for (let idx = 0; idx < blocks.length; idx += 1) {
            const block = blocks[idx];
            let wtPath = "";
            let headSha = null;
            let branchName = null;
            for (const line of block.split(/\r?\n/)) {
                if (line.startsWith("worktree "))
                    wtPath = line.slice(9).trim();
                else if (line.startsWith("HEAD "))
                    headSha = line.slice(5).trim().slice(0, 8);
                else if (line.startsWith("branch "))
                    branchName = line.slice(7).trim().replace(/^refs\/heads\//, "");
            }
            if (!wtPath)
                continue;
            const resolvedWt = path.resolve(wtPath);
            if (idx === 0 || resolvedWt.toLowerCase() === canonicalRoot.toLowerCase())
                continue;
            let dirtyFilesCount = 0;
            if (fs.existsSync(resolvedWt)) {
                const stRaw = safeGitIn(resolvedWt, ["status", "--porcelain=v1"]) || "";
                dirtyFilesCount = parseBridgePorcelainPaths(stRaw).length;
            }
            out.push({
                worktreePath: resolvedWt,
                branchName,
                headSha,
                isMain: false,
                isDirty: dirtyFilesCount > 0,
                dirtyFilesCount,
                hasActiveRun: activeWtPaths.has(resolvedWt.toLowerCase()),
            });
        }
        return out;
    }
    function handleGitWorktreesPrune(params) {
        assertRunnerAllowed();
        const canonicalRoot = resolveRoot(params);
        safeGitIn(canonicalRoot, ["worktree", "prune"]);
        const secondary = handleGitWorktreesList(params);
        const targetNorm = params && params.worktreePath ? path.resolve(String(params.worktreePath)).toLowerCase() : null;
        const candidates = targetNorm
            ? secondary.filter((w) => path.resolve(w.worktreePath).toLowerCase() === targetNorm)
            : secondary;
        const removedPaths = [];
        let skippedDirtyCount = 0;
        for (const wt of candidates) {
            if (wt.hasActiveRun)
                continue;
            if (wt.isDirty && !(params && params.includeDirty)) {
                skippedDirtyCount += 1;
                continue;
            }
            teardownBridgeWorktree(wt.worktreePath);
            const rmArgs = params && params.includeDirty
                ? ["worktree", "remove", "--force", wt.worktreePath]
                : ["worktree", "remove", wt.worktreePath];
            const ok = safeGitIn(canonicalRoot, rmArgs);
            if (ok === null && fs.existsSync(wt.worktreePath)) {
                if (params && params.includeDirty) {
                    try {
                        fs.rmSync(wt.worktreePath, { recursive: true, force: true });
                    }
                    catch {
                        continue;
                    }
                }
                else {
                    continue;
                }
            }
            removedPaths.push(wt.worktreePath);
        }
        safeGitIn(canonicalRoot, ["worktree", "prune"]);
        return {
            removedCount: removedPaths.length,
            removedPaths,
            skippedDirtyCount,
        };
    }
    function handleGitFileAction(params = {}) {
        assertRunnerAllowed();
        const canonicalRoot = resolveRoot(params);
        const rawPath = String(params.filePath || "").trim().replace(/\\/g, "/").replace(/^\/+/, "");
        if (!rawPath || rawPath.includes("\0") || /^[A-Za-z]:/.test(rawPath)) {
            throw new Error("非法的文件相对路径");
        }
        const segs = rawPath.split("/").filter(Boolean);
        if (segs.length === 0 || segs.some((s) => s === "." || s === ".." || s === ".git")) {
            throw new Error("禁止操作上级目录或 .git 元数据文件");
        }
        const cleanFilePath = segs.join("/");
        if (/(^|\/)(\.env($|\..+)|id_rsa|id_ed25519|.*\.(pem|key|p12|pfx|keystore))$/i.test(cleanFilePath)) {
            throw new Error("安全保护：禁止直接采纳或还原敏感密钥文件");
        }
        const absInMain = path.resolve(canonicalRoot, ...segs);
        const relCheck = path.relative(process.platform === "win32" ? canonicalRoot.toLowerCase() : canonicalRoot, process.platform === "win32" ? absInMain.toLowerCase() : absInMain);
        if (!relCheck || relCheck.startsWith("..") || path.isAbsolute(relCheck)) {
            throw new Error("目标文件超出仓库边界");
        }
        const action = params.action;
        const rawBranch = params.branchName ? String(params.branchName).trim() : null;
        if (rawBranch && (!/^[A-Za-z0-9._/-]{1,120}$/.test(rawBranch) || rawBranch.startsWith("-"))) {
            throw new Error("分支名称格式不合法");
        }
        const currentMainBranch = (safeGitIn(canonicalRoot, ["rev-parse", "--abbrev-ref", "HEAD"]) || "HEAD").trim();
        if (action === "apply_to_base") {
            if (!rawBranch || rawBranch === currentMainBranch) {
                throw new Error("请先选择独立 AI 分支后再执行单文件采纳");
            }
            if (safeGitIn(canonicalRoot, ["rev-parse", "--verify", rawBranch]) === null) {
                throw new Error(`未找到分支 ${rawBranch}`);
            }
            const existsOnBranch = safeGitIn(canonicalRoot, ["cat-file", "-e", `${rawBranch}:${cleanFilePath}`]) !== null;
            if (existsOnBranch) {
                safeGitIn(canonicalRoot, ["checkout", rawBranch, "--", cleanFilePath]);
            }
            else {
                safeGitIn(canonicalRoot, ["rm", "-f", "--ignore-unmatch", "--", cleanFilePath]);
                if (fs.existsSync(absInMain))
                    fs.rmSync(absInMain, { force: true });
            }
            const headSha = (safeGitIn(canonicalRoot, ["rev-parse", "--short", "HEAD"]) || "").trim() || null;
            return {
                ok: true,
                action,
                filePath: cleanFilePath,
                branchName: rawBranch,
                commitSha: headSha,
                summary: `已在你的开发机将分支 ${rawBranch} 的 ${cleanFilePath} 采纳至主工作区`,
            };
        }
        if (!rawBranch || rawBranch === currentMainBranch) {
            const tracked = safeGitIn(canonicalRoot, ["cat-file", "-e", `HEAD:${cleanFilePath}`]) !== null;
            if (tracked) {
                safeGitIn(canonicalRoot, ["checkout", "HEAD", "--", cleanFilePath]);
            }
            else {
                safeGitIn(canonicalRoot, ["rm", "-f", "--ignore-unmatch", "--", cleanFilePath]);
                if (fs.existsSync(absInMain))
                    fs.rmSync(absInMain, { force: true });
            }
            const headSha = (safeGitIn(canonicalRoot, ["rev-parse", "--short", "HEAD"]) || "").trim() || null;
            return {
                ok: true,
                action: "revert_file",
                filePath: cleanFilePath,
                branchName: null,
                commitSha: headSha,
                summary: `已在你的开发机将 ${cleanFilePath} 还原至 HEAD`,
            };
        }
        const mergeBase = (safeGitIn(canonicalRoot, ["merge-base", "HEAD", rawBranch]) || "HEAD").trim();
        const secondary = handleGitWorktreesList(params);
        const mounted = secondary.find((w) => w.branchName === rawBranch);
        if (mounted && mounted.hasActiveRun) {
            throw new Error(`分支 ${rawBranch} 正在执行 AI 任务，请等待完成后再还原`);
        }
        let targetWtDir = mounted && fs.existsSync(mounted.worktreePath) ? mounted.worktreePath : "";
        let tempMounted = false;
        if (!targetWtDir) {
            targetWtDir = path.join(os.tmpdir(), `ospec-bridge-surg-${Date.now().toString(36)}`);
            if (safeGitIn(canonicalRoot, ["worktree", "add", targetWtDir, rawBranch]) === null) {
                throw new Error(`无法挂载分支 ${rawBranch}`);
            }
            tempMounted = true;
        }
        let newSha = null;
        try {
            const absInWt = path.resolve(targetWtDir, ...segs);
            const existedAtBase = safeGitIn(targetWtDir, ["cat-file", "-e", `${mergeBase}:${cleanFilePath}`]) !== null;
            if (existedAtBase) {
                safeGitIn(targetWtDir, ["checkout", mergeBase, "--", cleanFilePath]);
                safeGitIn(targetWtDir, ["add", "--", cleanFilePath]);
            }
            else {
                safeGitIn(targetWtDir, ["rm", "-f", "--ignore-unmatch", "--", cleanFilePath]);
                if (fs.existsSync(absInWt))
                    fs.rmSync(absInWt, { force: true });
                safeGitIn(targetWtDir, ["add", "-A", "--", cleanFilePath]);
            }
            const delta = (safeGitIn(targetWtDir, ["status", "--porcelain=v1", "--", cleanFilePath]) || "").trim();
            if (delta) {
                safeGitIn(targetWtDir, [
                    "-c", "user.name=Ospec Reviewer",
                    "-c", "user.email=ospec@local",
                    "commit", "-m", `chore(review): revert ${cleanFilePath} to base`, "--", cleanFilePath
                ]);
            }
            newSha = (safeGitIn(targetWtDir, ["rev-parse", "--short", "HEAD"]) || "").trim() || null;
        }
        finally {
            if (tempMounted) {
                safeGitIn(canonicalRoot, ["worktree", "remove", "--force", targetWtDir]);
                try {
                    fs.rmSync(targetWtDir, { recursive: true, force: true });
                }
                catch { /* ignore */ }
                safeGitIn(canonicalRoot, ["worktree", "prune"]);
            }
        }
        return {
            ok: true,
            action: "revert_file",
            filePath: cleanFilePath,
            branchName: rawBranch,
            commitSha: newSha,
            summary: `已在你的开发机将分支 ${rawBranch} 中的 ${cleanFilePath} 还原回基线`,
        };
    }
    function handleEnvUsageQuota(params = {}) {
        const homeDir = params && typeof params.homeDir === "string" && params.homeDir.trim()
            ? path.resolve(params.homeDir)
            : os.homedir();
        const nowMs = Date.now();
        const MS_5H = 5 * 3600 * 1000;
        const MS_24H = 24 * 3600 * 1000;
        const MS_7D = 7 * 86400 * 1000;
        const MS_30D = 30 * 86400 * 1000;
        const MAX_TAIL = 2 * 1024 * 1024;
        const emptyRoll = () => ({
            inputTokens: 0,
            cachedTokens: 0,
            outputTokens: 0,
            reasoningTokens: 0,
            totalTokens: 0,
            estimatedCostUsd: 0,
            turnsCount: 0,
        });
        const addRoll = (b, d) => {
            b.inputTokens += d.input;
            b.cachedTokens += d.cached;
            b.outputTokens += d.output;
            b.reasoningTokens += d.reasoning;
            b.totalTokens += d.input + d.cached + d.output;
            b.estimatedCostUsd = Number((b.estimatedCostUsd + d.costUsd).toFixed(4));
            b.turnsCount += 1;
        };
        const readTail = (fp, sz) => {
            if (sz <= MAX_TAIL)
                return fs.readFileSync(fp, "utf8");
            const fd = fs.openSync(fp, "r");
            try {
                const buf = Buffer.alloc(MAX_TAIL);
                const read = fs.readSync(fd, buf, 0, MAX_TAIL, sz - MAX_TAIL);
                const s = buf.subarray(0, read).toString("utf8");
                const nl = s.indexOf("\n");
                return nl >= 0 ? s.slice(nl + 1) : s;
            }
            finally {
                fs.closeSync(fd);
            }
        };
        const collectJsonl = (dir, cutoff, maxD, d = 0, out = []) => {
            if (!fs.existsSync(dir) || d > maxD)
                return out;
            let ents = [];
            try {
                ents = fs.readdirSync(dir, { withFileTypes: true });
            }
            catch {
                return out;
            }
            for (const e of ents) {
                const full = path.join(dir, e.name);
                if (e.isDirectory())
                    collectJsonl(full, cutoff, maxD, d + 1, out);
                else if (e.name.endsWith(".jsonl") && e.name !== "transcript_full.jsonl") {
                    try {
                        const st = fs.statSync(full);
                        if (st.size > 0 && st.mtimeMs >= cutoff)
                            out.push({ full, mtimeMs: st.mtimeMs, size: st.size });
                    }
                    catch { /* ignore */ }
                }
            }
            return out;
        };
        const topModelsFrom = (m) => Array.from(m.entries())
            .map(([model, v]) => ({ model, totalTokens: v.totalTokens, outputTokens: v.outputTokens, turnsCount: v.turnsCount }))
            .sort((a, b) => b.totalTokens - a.totalTokens)
            .slice(0, 4);
        const epochIso = (raw) => {
            const n = Number(raw);
            if (!Number.isFinite(n) || n <= 0)
                return null;
            return new Date(n > 1e11 ? n : n * 1000).toISOString();
        };
        const fmtWinLabel = (mins, primary) => {
            const m = Number(mins);
            if (!m || !Number.isFinite(m))
                return primary ? "主配额窗口" : "次级限频窗口";
            if (m <= 360)
                return `${Math.round((m / 60) * 10) / 10} 小时限频窗口`;
            if (m <= 1440)
                return "24 小时日配额";
            if (m <= 10800)
                return `${Math.round(m / 1440)} 天周配额`;
            return `${Math.round(m / 1440)} 天周期配额`;
        };
        // 1. Codex
        const codex5h = emptyRoll(), codex24h = emptyRoll(), codex7d = emptyRoll();
        const codexModels = new Map();
        let codexLastMs = 0, latestRlTs = 0, latestRl = null;
        const codexFiles = collectJsonl(path.join(homeDir, ".codex", "sessions"), nowMs - MS_30D, 4)
            .sort((a, b) => b.mtimeMs - a.mtimeMs)
            .slice(0, 40);
        for (const f of codexFiles) {
            let txt = "";
            try {
                txt = readTail(f.full, f.size);
            }
            catch {
                continue;
            }
            const truncated = f.size > MAX_TAIL;
            let seeded = false;
            let sModel = "codex";
            let prev = { input: 0, cached: 0, output: 0, reasoning: 0 };
            for (const line of txt.split(/\r?\n/)) {
                if (!line)
                    continue;
                if (line.includes('"turn_context"') || line.includes('"session_meta"')) {
                    try {
                        const meta = JSON.parse(line);
                        const m = meta?.payload?.model || meta?.payload?.collaboration_mode?.settings?.model;
                        if (typeof m === "string" && m)
                            sModel = m;
                    }
                    catch { /* ignore */ }
                    continue;
                }
                if (!line.includes('"token_count"'))
                    continue;
                try {
                    const obj = JSON.parse(line);
                    if (obj?.payload?.type !== "token_count")
                        continue;
                    const ts = obj.timestamp ? Date.parse(obj.timestamp) : f.mtimeMs;
                    if (Number.isFinite(ts) && ts > codexLastMs)
                        codexLastMs = ts;
                    if (obj.payload.rate_limits && ts >= latestRlTs) {
                        latestRlTs = ts;
                        latestRl = obj.payload.rate_limits;
                    }
                    const tot = obj.payload.info?.total_token_usage;
                    const last = obj.payload.info?.last_token_usage;
                    let dIn = 0, dCa = 0, dOut = 0, dRe = 0;
                    if (tot) {
                        const cIn = Number(tot.input_tokens) || 0, cCa = Number(tot.cached_input_tokens) || 0;
                        const cOut = Number(tot.output_tokens) || 0, cRe = Number(tot.reasoning_output_tokens) || 0;
                        if (truncated && !seeded) {
                            seeded = true;
                            prev = { input: cIn, cached: cCa, output: cOut, reasoning: cRe };
                            dIn = Number(last?.input_tokens) || 0;
                            dCa = Number(last?.cached_input_tokens) || 0;
                            dOut = Number(last?.output_tokens) || 0;
                            dRe = Number(last?.reasoning_output_tokens) || 0;
                        }
                        else {
                            dIn = Math.max(0, cIn - prev.input);
                            dCa = Math.max(0, cCa - prev.cached);
                            dOut = Math.max(0, cOut - prev.output);
                            dRe = Math.max(0, cRe - prev.reasoning);
                            prev = { input: cIn, cached: cCa, output: cOut, reasoning: cRe };
                        }
                    }
                    else if (last) {
                        dIn = Number(last.input_tokens) || 0;
                        dCa = Number(last.cached_input_tokens) || 0;
                        dOut = Number(last.output_tokens) || 0;
                        dRe = Number(last.reasoning_output_tokens) || 0;
                    }
                    const unc = Math.max(0, dIn - dCa);
                    if (unc === 0 && dCa === 0 && dOut === 0)
                        continue;
                    const age = nowMs - ts;
                    const delta = { input: unc, cached: dCa, output: dOut, reasoning: dRe, costUsd: (unc * 2.5 + dCa * 0.25 + dOut * 10) / 1e6 };
                    if (age <= MS_7D) {
                        addRoll(codex7d, delta);
                        const cm = codexModels.get(sModel) || { totalTokens: 0, outputTokens: 0, turnsCount: 0 };
                        cm.totalTokens += unc + dCa + dOut;
                        cm.outputTokens += dOut;
                        cm.turnsCount += 1;
                        codexModels.set(sModel, cm);
                    }
                    if (age <= MS_24H)
                        addRoll(codex24h, delta);
                    if (age <= MS_5H)
                        addRoll(codex5h, delta);
                }
                catch { /* ignore */ }
            }
        }
        const codexQuotas = [];
        let codexPlan = null, codexCredits = null;
        if (latestRl) {
            if (typeof latestRl.plan_type === "string" && latestRl.plan_type.trim())
                codexPlan = `Codex ${latestRl.plan_type.toUpperCase()}`;
            if (latestRl.credits?.unlimited)
                codexCredits = "Unlimited";
            else if (latestRl.credits?.balance !== undefined && latestRl.credits?.balance !== null) {
                const n = Number(latestRl.credits.balance);
                if (Number.isFinite(n))
                    codexCredits = n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            }
            if (latestRl.primary && typeof latestRl.primary.used_percent === "number") {
                codexQuotas.push({
                    label: fmtWinLabel(latestRl.primary.window_minutes, true),
                    usedPercent: Math.min(100, Math.max(0, Math.round(latestRl.primary.used_percent))),
                    resetsAt: epochIso(latestRl.primary.resets_at),
                    windowMinutes: latestRl.primary.window_minutes ?? null,
                    exactFromProvider: true,
                });
            }
            if (latestRl.secondary && typeof latestRl.secondary.used_percent === "number") {
                codexQuotas.push({
                    label: fmtWinLabel(latestRl.secondary.window_minutes, false),
                    usedPercent: Math.min(100, Math.max(0, Math.round(latestRl.secondary.used_percent))),
                    resetsAt: epochIso(latestRl.secondary.resets_at),
                    windowMinutes: latestRl.secondary.window_minutes ?? null,
                    exactFromProvider: true,
                });
            }
        }
        // 2. Claude Code
        const claudeRoot = path.join(homeDir, ".claude");
        const claudeJson = path.join(homeDir, ".claude.json");
        let claudePlan = null;
        if (fs.existsSync(claudeJson)) {
            try {
                const cj = JSON.parse(fs.readFileSync(claudeJson, "utf8"));
                if (cj?.hasAvailableSubscription)
                    claudePlan = cj.hasOpusPlanDefault ? "Claude Max / Pro" : "Claude Subscription";
            }
            catch { /* ignore */ }
        }
        const claude5h = emptyRoll(), claude24h = emptyRoll(), claude7d = emptyRoll();
        const claudeModels = new Map();
        let claudeLastMs = 0;
        const claudeFiles = collectJsonl(path.join(claudeRoot, "projects"), nowMs - MS_7D, 3)
            .sort((a, b) => b.mtimeMs - a.mtimeMs)
            .slice(0, 40);
        for (const f of claudeFiles) {
            let txt = "";
            try {
                txt = readTail(f.full, f.size);
            }
            catch {
                continue;
            }
            const snaps = new Map();
            let idx = 0;
            for (const line of txt.split(/\r?\n/)) {
                idx += 1;
                if (!line || !line.includes('"input_tokens"'))
                    continue;
                try {
                    const obj = JSON.parse(line);
                    const u = obj?.message?.usage;
                    if (!u)
                        continue;
                    const model = obj?.message?.model || "claude";
                    if (model === "<synthetic>")
                        continue;
                    const ts = obj.timestamp ? Date.parse(obj.timestamp) : f.mtimeMs;
                    const inp = (Number(u.input_tokens) || 0) + (Number(u.cache_creation_input_tokens) || 0);
                    const ca = Number(u.cache_read_input_tokens) || 0;
                    const out = Number(u.output_tokens) || 0;
                    const th = Number(u.output_tokens_details?.thinking_tokens) || 0;
                    if (inp === 0 && ca === 0 && out === 0)
                        continue;
                    snaps.set(obj?.message?.id || `${f.full}#${idx}`, { ts, model, inp, ca, out, th });
                }
                catch { /* ignore */ }
            }
            for (const s of snaps.values()) {
                if (Number.isFinite(s.ts) && s.ts > claudeLastMs)
                    claudeLastMs = s.ts;
                const age = nowMs - s.ts;
                const delta = { input: s.inp, cached: s.ca, output: s.out, reasoning: s.th, costUsd: (s.inp * 3 + s.ca * 0.3 + s.out * 15) / 1e6 };
                if (age <= MS_7D) {
                    addRoll(claude7d, delta);
                    const cm = claudeModels.get(s.model) || { totalTokens: 0, outputTokens: 0, turnsCount: 0 };
                    cm.totalTokens += s.inp + s.ca + s.out;
                    cm.outputTokens += s.out;
                    cm.turnsCount += 1;
                    claudeModels.set(s.model, cm);
                }
                if (age <= MS_24H)
                    addRoll(claude24h, delta);
                if (age <= MS_5H)
                    addRoll(claude5h, delta);
            }
        }
        // 3. Antigravity / Gemini (agy)
        const agyRoots = new Set([
            path.join(homeDir, ".gemini", "antigravity-cli", "brain"),
            path.join(homeDir, ".gemini", "antigravity", "brain"),
        ]);
        if (path.resolve(homeDir) === path.resolve(os.homedir())) {
            const pCands = [
                path.resolve(process.cwd(), "..", "..", "userdata", "providers", "antigravity"),
                "D:\\Apps\\T3-Extend\\data\\userdata\\providers\\antigravity",
                process.env.APPDATA ? path.join(process.env.APPDATA, "T3-Extend", "userdata", "providers", "antigravity") : "",
                process.env.APPDATA ? path.join(process.env.APPDATA, "T3 Code", "userdata", "providers", "antigravity") : "",
                path.join(homeDir, "Library", "Application Support", "T3 Code", "userdata", "providers", "antigravity"),
            ].filter(Boolean);
            for (const pr of pCands) {
                if (!fs.existsSync(pr))
                    continue;
                try {
                    for (const sub of fs.readdirSync(pr, { withFileTypes: true })) {
                        if (sub.isDirectory()) {
                            const cb = path.join(pr, sub.name, "antigravity-acp", "brain");
                            if (fs.existsSync(cb))
                                agyRoots.add(cb);
                        }
                    }
                }
                catch { /* ignore */ }
            }
        }
        const agyFiles = [];
        let agyAvail = fs.existsSync(path.join(homeDir, ".gemini"));
        for (const br of agyRoots) {
            if (!fs.existsSync(br))
                continue;
            agyAvail = true;
            try {
                for (const c of fs.readdirSync(br, { withFileTypes: true })) {
                    if (!c.isDirectory())
                        continue;
                    const tr = path.join(br, c.name, ".system_generated", "logs", "transcript.jsonl");
                    if (!fs.existsSync(tr))
                        continue;
                    const st = fs.statSync(tr);
                    if (st.size > 0 && st.mtimeMs >= nowMs - MS_7D)
                        agyFiles.push({ full: tr, mtimeMs: st.mtimeMs, size: st.size });
                }
            }
            catch { /* ignore */ }
        }
        agyFiles.sort((a, b) => b.mtimeMs - a.mtimeMs);
        const agy5h = emptyRoll(), agy24h = emptyRoll(), agy7d = emptyRoll();
        const agyModels = new Map();
        let agyLastMs = 0;
        for (const f of agyFiles.slice(0, 50)) {
            let txt = "";
            try {
                txt = readTail(f.full, f.size);
            }
            catch {
                continue;
            }
            for (const line of txt.split(/\r?\n/)) {
                if (!line || !line.includes('"output_tokens"'))
                    continue;
                try {
                    const obj = JSON.parse(line);
                    const unc = Number(obj.input_tokens) || 0;
                    const ca = Number(obj.cache_read_tokens) || 0;
                    const out = Number(obj.output_tokens) || 0;
                    if (unc === 0 && ca === 0 && out === 0)
                        continue;
                    const ts = obj.created_at ? Date.parse(obj.created_at) : f.mtimeMs;
                    if (Number.isFinite(ts) && ts > agyLastMs)
                        agyLastMs = ts;
                    const model = obj.model || "gemini";
                    const age = nowMs - ts;
                    const delta = { input: unc, cached: ca, output: out, reasoning: 0, costUsd: (unc * 1.25 + ca * 0.125 + out * 10) / 1e6 };
                    if (age <= MS_7D) {
                        addRoll(agy7d, delta);
                        const cm = agyModels.get(model) || { totalTokens: 0, outputTokens: 0, turnsCount: 0 };
                        cm.totalTokens += unc + ca + out;
                        cm.outputTokens += out;
                        cm.turnsCount += 1;
                        agyModels.set(model, cm);
                    }
                    if (age <= MS_24H)
                        addRoll(agy24h, delta);
                    if (age <= MS_5H)
                        addRoll(agy5h, delta);
                }
                catch { /* ignore */ }
            }
        }
        const hitPct = (r) => (r.inputTokens + r.cachedTokens > 0 ? Math.round((r.cachedTokens / (r.inputTokens + r.cachedTokens)) * 100) : 0);
        return {
            probedAt: new Date(nowMs).toISOString(),
            executionTarget: "member_bridge",
            bridgeMachineName: os.hostname(),
            providers: [
                {
                    provider: "claude",
                    label: "Claude Code",
                    available: fs.existsSync(claudeRoot) || fs.existsSync(claudeJson),
                    planLabel: claudePlan,
                    creditsBalance: null,
                    quotaWindows: [{
                            label: "5 小时活跃负载 (本地遥测)",
                            usedPercent: claude5h.outputTokens > 0 ? Math.min(95, Math.max(1, Math.round((claude5h.outputTokens / 450000) * 100))) : 0,
                            resetsAt: claude5h.turnsCount > 0 ? new Date(nowMs + MS_5H).toISOString() : null,
                            windowMinutes: 300,
                            exactFromProvider: false,
                        }],
                    cacheHitPercent: hitPct(claude7d),
                    window5h: claude5h,
                    today24h: claude24h,
                    week7d: claude7d,
                    topModels: topModelsFrom(claudeModels),
                    lastActiveAt: claudeLastMs > 0 ? new Date(claudeLastMs).toISOString() : null,
                },
                {
                    provider: "codex",
                    label: "OpenAI Codex",
                    available: fs.existsSync(path.join(homeDir, ".codex")),
                    planLabel: codexPlan,
                    creditsBalance: codexCredits,
                    quotaWindows: codexQuotas,
                    cacheHitPercent: hitPct(codex7d),
                    window5h: codex5h,
                    today24h: codex24h,
                    week7d: codex7d,
                    topModels: topModelsFrom(codexModels),
                    lastActiveAt: codexLastMs > 0 ? new Date(codexLastMs).toISOString() : null,
                },
                {
                    provider: "agy",
                    label: "Antigravity / Gemini (agy)",
                    available: agyAvail,
                    planLabel: agyFiles.length > 0 ? "Google Antigravity" : null,
                    creditsBalance: null,
                    quotaWindows: [{
                            label: "5 小时活跃负载 (本地遥测)",
                            usedPercent: agy5h.outputTokens > 0 ? Math.min(95, Math.max(1, Math.round((agy5h.outputTokens / 1200000) * 100))) : 0,
                            resetsAt: agy5h.turnsCount > 0 ? new Date(nowMs + MS_5H).toISOString() : null,
                            windowMinutes: 300,
                            exactFromProvider: false,
                        }],
                    cacheHitPercent: hitPct(agy7d),
                    window5h: agy5h,
                    today24h: agy24h,
                    week7d: agy7d,
                    topModels: topModelsFrom(agyModels),
                    lastActiveAt: agyLastMs > 0 ? new Date(agyLastMs).toISOString() : null,
                },
            ],
        };
    }
    return {
        dispatch(method, params) {
            if (method === "env.status")
                return handleEnvStatus();
            if (method === "env.syncSkills")
                return handleEnvSyncSkills(params || {});
            if (method === "env.usageQuota")
                return handleEnvUsageQuota(params || {});
            if (method === "fs.browse")
                return handleFsBrowse(params || {});
            if (method === "project.onboard")
                return handleProjectOnboard(params || {});
            if (method === "ide.open")
                return handleIdeOpen(params || {});
            if (method === "files.tree")
                return handleTree(params || {});
            if (method === "kb.list")
                return handleKbList(params || {});
            if (method === "kb.locate")
                return handleKbLocate(params || {});
            if (method === "kb.audit")
                return handleKbAudit(params || {});
            if (method === "kb.reindex")
                return handleKbReindex(params || {});
            if (method === "kb.bootstrap")
                return handleKbBootstrap(params || {});
            if (method === "kb.migrate")
                return handleKbMigrate(params || {});
            if (method === "files.content")
                return handleContent(params || {});
            if (method === "files.save")
                return handleSaveFile(params || {}, false);
            if (method === "kb.save")
                return handleSaveFile(params || {}, true);
            if (method === "files.raw")
                return handleRaw(params || {});
            if (method === "git.diff")
                return handleGitDiff(params || {});
            if (method === "git.merge")
                return handleGitMerge(params || {});
            if (method === "git.fileAction")
                return handleGitFileAction(params || {});
            if (method === "git.commit")
                return handleGitCommit(params || {});
            if (method === "git.checkpoints.list")
                return handleGitCheckpointsList(params || {});
            if (method === "git.checkpoints.create")
                return handleGitCheckpointCreate(params || {});
            if (method === "git.checkpoints.restore")
                return handleGitCheckpointRestore(params || {});
            if (method === "git.pushBranch")
                return handleGitPushBranch(params || {});
            if (method === "git.worktrees.list")
                return handleGitWorktreesList(params || {});
            if (method === "git.worktrees.prune")
                return handleGitWorktreesPrune(params || {});
            if (method === "git.clone")
                return handleGitClone(params || {});
            if (method === "git.pull")
                return handleGitPull(params || {});
            if (method === "attachment.save")
                return handleAttachmentSave(params || {});
            if (method === "runner.spawn")
                return handleRunnerSpawn(params || {});
            if (method === "runner.logs")
                return handleRunnerLogs(params || {});
            if (method === "runner.stop")
                return handleRunnerStop(params || {});
            if (method === "runner.cleanupWorktree")
                return handleRunnerCleanupWorktree(params || {});
            if (method === "evaluator.run")
                return handleEvaluatorRun(params || {});
            throw new Error(`Unsupported bridge method: ${method}`);
        },
    };
}
function startBackgroundBridgeLoop({ workbenchUrl, token, projectId = "*", projectDir = os.homedir(), silent = true, allowRunner = false, }) {
    let stopped = false;
    let bridgeId = null;
    const handlers = createLocalFileHandlers(projectDir, projectId || "*", { allowRunner });
    const base = workbenchUrl.replace(/\/+$/, "");
    const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
    };
    async function loop() {
        while (!stopped) {
            try {
                if (!bridgeId) {
                    const regRes = await fetch(`${base}/api/bridge/register`, {
                        method: "POST",
                        headers,
                        body: JSON.stringify({
                            projectId: projectId || "*",
                            machineName: os.hostname(),
                            platform: getPlatformDisplayName(),
                            localPath: path.resolve(projectDir || os.homedir()),
                        }),
                    });
                    if (!regRes.ok) {
                        await new Promise((r) => setTimeout(r, 5000));
                        continue;
                    }
                    const regJson = await regRes.json();
                    bridgeId = regJson.bridge?.bridgeId || null;
                    if (!silent && bridgeId) {
                        console.log(`✓ 个人开发机桥接已上线：${bridgeId} (${os.hostname()} · ${getPlatformDisplayName()}) -> ${base}`);
                    }
                }
                const pollRes = await fetch(`${base}/api/bridge/poll?bridgeId=${encodeURIComponent(bridgeId)}&timeoutMs=20000`, { headers });
                if (pollRes.status === 404) {
                    bridgeId = null;
                    continue;
                }
                if (!pollRes.ok) {
                    await new Promise((r) => setTimeout(r, 3000));
                    continue;
                }
                const pollJson = await pollRes.json();
                const req = pollJson.request;
                if (!req)
                    continue;
                let reply;
                try {
                    const data = await handlers.dispatch(req.method, req.params);
                    reply = { bridgeId, requestId: req.requestId, ok: true, data };
                }
                catch (err) {
                    reply = {
                        bridgeId,
                        requestId: req.requestId,
                        ok: false,
                        error: err instanceof Error ? err.message : String(err),
                    };
                }
                await fetch(`${base}/api/bridge/reply`, {
                    method: "POST",
                    headers,
                    body: JSON.stringify(reply),
                });
            }
            catch {
                bridgeId = null;
                await new Promise((r) => setTimeout(r, 4000));
            }
        }
    }
    const promise = loop();
    return {
        stop() {
            stopped = true;
        },
        promise,
    };
}
function getPersonalBridgeStatus() {
    const state = readBridgeState();
    const alive = isPidAlive(state.pid);
    return {
        running: alive,
        pid: state.pid || null,
        workbenchUrl: state.workbenchUrl || null,
        machineName: os.hostname(),
        platform: getPlatformDisplayName(),
        allowRunner: Boolean(state.allowRunner),
        startedAt: state.startedAt || null,
        logFile: getBridgeLogPath(),
    };
}
function setupBridgeDaemonLogRedirect(explicitLogFile) {
    const logFile = (explicitLogFile && explicitLogFile.trim()) ||
        (process.env.OSPEC_DAEMON_LOG_FILE && process.env.OSPEC_DAEMON_LOG_FILE.trim());
    if (!logFile)
        return;
    try {
        fs.mkdirSync(path.dirname(logFile), { recursive: true });
    }
    catch {
        return;
    }
    const writeLog = (chunk) => {
        try {
            const text = typeof chunk === "string"
                ? chunk
                : Buffer.isBuffer(chunk)
                    ? chunk.toString("utf8")
                    : String(chunk ?? "");
            if (text)
                fs.appendFileSync(logFile, text, "utf8");
        }
        catch {
            // never crash worker on transient log error
        }
    };
    process.stdout.write = ((chunk, encOrCb, cb) => {
        writeLog(chunk);
        const fn = typeof encOrCb === "function" ? encOrCb : typeof cb === "function" ? cb : null;
        if (fn)
            fn();
        return true;
    });
    process.stderr.write = ((chunk, encOrCb, cb) => {
        writeLog(chunk);
        const fn = typeof encOrCb === "function" ? encOrCb : typeof cb === "function" ? cb : null;
        if (fn)
            fn();
        return true;
    });
    process.on("uncaughtException", (err) => {
        writeLog(`[${new Date().toISOString()}] [bridge:uncaughtException] ${err?.stack || err}\n`);
    });
    process.on("unhandledRejection", (reason) => {
        writeLog(`[${new Date().toISOString()}] [bridge:unhandledRejection] ${String(reason)}\n`);
    });
}
function isAutomatedTestEnv() {
    return Boolean(process.env.VITEST ||
        process.env.NODE_TEST_CONTEXT ||
        String(process.env.CODEX_HOME || "").includes("ospec-release-smoke"));
}
function resolveStableNodeBinary() {
    if (process.platform === "win32") {
        const candidates = [
            process.env.ProgramFiles ? path.join(process.env.ProgramFiles, "nodejs", "node.exe") : "",
            "C:\\Program Files\\nodejs\\node.exe",
        ].filter(Boolean);
        for (const c of candidates) {
            try {
                if (fs.existsSync(c) && fs.statSync(c).isFile())
                    return c;
            }
            catch {
                // ignore
            }
        }
    }
    return process.execPath;
}
function getWinAutostartVbsPath() {
    return path.join(path.dirname(getCredentialsPath()), "autostart-bridge.vbs");
}
function getMacLaunchAgentPlistPath() {
    return path.join(os.homedir(), "Library", "LaunchAgents", "com.ospec.bridge.plist");
}
function getLinuxSystemdUserUnitPath() {
    return path.join(os.homedir(), ".config", "systemd", "user", "ospec-bridge.service");
}
function installBridgeOsAutostart(nodeBin, workerArgs, logPath) {
    if (isAutomatedTestEnv())
        return null;
    try {
        if (process.platform === "win32") {
            const vbsPath = getWinAutostartVbsPath();
            fs.mkdirSync(path.dirname(vbsPath), { recursive: true });
            const vbsEscape = (s) => `""${String(s).replace(/"/g, '""')}""`;
            const innerCmd = [nodeBin, ...workerArgs].map(vbsEscape).join(" ");
            const vbsContent = [
                "On Error Resume Next",
                'Set WshShell = CreateObject("WScript.Shell")',
                `WshShell.CurrentDirectory = "${os.homedir().replace(/"/g, '""')}"`,
                `WshShell.Run "${innerCmd}", 0, False`,
                "",
            ].join("\r\n");
            fs.writeFileSync(vbsPath, vbsContent, "utf8");
            execFileSync("reg", [
                "add",
                "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run",
                "/v",
                "OspecPersonalBridge",
                "/t",
                "REG_SZ",
                "/d",
                `wscript.exe //B //Nologo "${vbsPath}"`,
                "/f",
            ], { stdio: "ignore", timeout: 4000, windowsHide: true });
            return "windows-hkcu-run";
        }
        if (process.platform === "darwin") {
            const plistPath = getMacLaunchAgentPlistPath();
            fs.mkdirSync(path.dirname(plistPath), { recursive: true });
            const xmlEsc = (s) => String(s)
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;");
            const argsXml = [nodeBin, ...workerArgs]
                .map((a) => `      <string>${xmlEsc(a)}</string>`)
                .join("\n");
            const plist = [
                '<?xml version="1.0" encoding="UTF-8"?>',
                '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
                '<plist version="1.0">',
                "<dict>",
                "  <key>Label</key>",
                "  <string>com.ospec.bridge</string>",
                "  <key>ProgramArguments</key>",
                "  <array>",
                argsXml,
                "  </array>",
                "  <key>WorkingDirectory</key>",
                `  <string>${xmlEsc(os.homedir())}</string>`,
                "  <key>RunAtLoad</key>",
                "  <true/>",
                "  <key>KeepAlive</key>",
                "  <true/>",
                "  <key>StandardOutPath</key>",
                `  <string>${xmlEsc(logPath)}</string>`,
                "  <key>StandardErrorPath</key>",
                `  <string>${xmlEsc(logPath)}</string>`,
                "</dict>",
                "</plist>",
                "",
            ].join("\n");
            fs.writeFileSync(plistPath, plist, "utf8");
            try {
                execFileSync("launchctl", ["unload", plistPath], { stdio: "ignore", timeout: 3000 });
            }
            catch { /* ignore */ }
            try {
                execFileSync("launchctl", ["load", "-w", plistPath], { stdio: "ignore", timeout: 4000 });
                return "macos-launchagent-active";
            }
            catch {
                return "macos-launchagent-file";
            }
        }
        if (process.platform === "linux") {
            const unitPath = getLinuxSystemdUserUnitPath();
            fs.mkdirSync(path.dirname(unitPath), { recursive: true });
            const systemdQuote = (s) => `"${String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
            const execStart = [nodeBin, ...workerArgs].map(systemdQuote).join(" ");
            const unit = [
                "[Unit]",
                "Description=Ospec Personal Workstation Bridge Daemon",
                "After=network-online.target",
                "",
                "[Service]",
                "Type=simple",
                `WorkingDirectory=${os.homedir()}`,
                `Environment="OSPEC_DAEMON_LOG_FILE=${logPath}"`,
                `ExecStart=${execStart}`,
                "Restart=always",
                "RestartSec=5",
                "",
                "[Install]",
                "WantedBy=default.target",
                "",
            ].join("\n");
            fs.writeFileSync(unitPath, unit, "utf8");
            try {
                execFileSync("systemctl", ["--user", "daemon-reload"], { stdio: "ignore", timeout: 4000 });
                execFileSync("systemctl", ["--user", "enable", "--now", "ospec-bridge.service"], {
                    stdio: "ignore",
                    timeout: 5000,
                });
                return "linux-systemd-user-active";
            }
            catch {
                return "linux-systemd-user-file";
            }
        }
    }
    catch {
        // best-effort autostart registration
    }
    return null;
}
function removeBridgeOsAutostart() {
    if (isAutomatedTestEnv())
        return;
    try {
        if (process.platform === "win32") {
            try {
                execFileSync("reg", ["delete", "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run", "/v", "OspecPersonalBridge", "/f"], { stdio: "ignore", timeout: 4000, windowsHide: true });
            }
            catch { /* ignore if not present */ }
            const vbsPath = getWinAutostartVbsPath();
            if (fs.existsSync(vbsPath)) {
                try {
                    fs.unlinkSync(vbsPath);
                }
                catch { /* ignore */ }
            }
            return;
        }
        if (process.platform === "darwin") {
            const plistPath = getMacLaunchAgentPlistPath();
            if (fs.existsSync(plistPath)) {
                try {
                    execFileSync("launchctl", ["unload", "-w", plistPath], { stdio: "ignore", timeout: 4000 });
                }
                catch { /* ignore */ }
                try {
                    fs.unlinkSync(plistPath);
                }
                catch { /* ignore */ }
            }
            return;
        }
        if (process.platform === "linux") {
            const unitPath = getLinuxSystemdUserUnitPath();
            try {
                execFileSync("systemctl", ["--user", "disable", "--now", "ospec-bridge.service"], {
                    stdio: "ignore",
                    timeout: 4000,
                });
            }
            catch { /* ignore */ }
            if (fs.existsSync(unitPath)) {
                try {
                    fs.unlinkSync(unitPath);
                }
                catch { /* ignore */ }
            }
        }
    }
    catch {
        // best-effort cleanup
    }
}
/**
 * Spawns the background bridge worker completely outside any parent AI client's Windows Job Object
 * (`KILL_ON_JOB_CLOSE` in T3 Code / Claude Code / Codex / Cursor) via WMI `Win32_Process.Create`
 * (`ShowWindow = 0` invisible), falling back cleanly to detached `spawn`.
 */
function spawnDetachedBreakawayBridgeWorker(nodeBin, workerArgs, logPath) {
    if (process.platform === "win32" && !isAutomatedTestEnv()) {
        try {
            const psQuote = (s) => `'${String(s).replace(/'/g, "''")}'`;
            const cmdQuote = (s) => `"${String(s).replace(/"/g, '\\"')}"`;
            const fullCmdLine = [nodeBin, ...workerArgs].map(cmdQuote).join(" ");
            const psScript = [
                "$ErrorActionPreference = 'Stop'",
                "$si = New-CimInstance -ClientOnly -ClassName Win32_ProcessStartup -Property @{ ShowWindow = [uint16]0 }",
                `$res = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = ${psQuote(fullCmdLine)}; CurrentDirectory = ${psQuote(os.homedir())}; ProcessStartupInformation = $si }`,
                "if ($res.ReturnValue -eq 0 -and $res.ProcessId) { Write-Output $res.ProcessId } else { exit 1 }",
            ].join("; ");
            const encoded = Buffer.from(psScript, "utf16le").toString("base64");
            const out = execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-WindowStyle", "Hidden", "-EncodedCommand", encoded], { encoding: "utf8", timeout: 8000, windowsHide: true, stdio: ["ignore", "pipe", "ignore"] }).trim();
            const wmiPid = Number.parseInt(out, 10);
            if (Number.isInteger(wmiPid) && wmiPid > 0) {
                return wmiPid;
            }
        }
        catch {
            // fall back to standard detached spawn below
        }
    }
    const child = spawn(nodeBin, workerArgs, {
        cwd: os.homedir(),
        detached: true,
        windowsHide: true,
        stdio: "ignore",
        env: { ...process.env, OSPEC_DAEMON_LOG_FILE: logPath },
    });
    child.unref();
    return child.pid || null;
}
function stopPersonalBridgeDaemon(options) {
    if (!options?.keepAutostart) {
        removeBridgeOsAutostart();
    }
    const state = readBridgeState();
    if (state.pid && isPidAlive(state.pid)) {
        try {
            if (process.platform === "win32") {
                execFileSync("taskkill", ["/PID", String(state.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true });
            }
            else {
                try {
                    process.kill(-state.pid, "SIGTERM");
                }
                catch {
                    process.kill(state.pid, "SIGTERM");
                }
            }
        }
        catch {
            try {
                process.kill(state.pid);
            }
            catch { /* ignore */ }
        }
    }
    writeBridgeState({ ...state, running: false, pid: null, autostart: options?.keepAutostart ? state.autostart : null, stoppedAt: new Date().toISOString() });
    return { stopped: true, previousPid: state.pid || null };
}
function ensurePersonalBridgeDaemon({ workbenchUrl, allowRunner = true }) {
    const current = readBridgeState();
    const normalizedUrl = String(workbenchUrl || "").replace(/\/+$/, "");
    const cliEntry = path.resolve(__dirname, "..", "cli.js");
    const logPath = getBridgeLogPath();
    fs.mkdirSync(path.dirname(logPath), { recursive: true });
    const nodeBin = resolveStableNodeBinary();
    const workerArgs = [cliEntry, "bridge", "--daemon-worker", "--url", normalizedUrl, "--log-file", logPath];
    if (allowRunner) {
        workerArgs.push("--allow-runner");
    }
    if (current.pid &&
        isPidAlive(current.pid) &&
        current.workbenchUrl === normalizedUrl &&
        Boolean(current.allowRunner) === Boolean(allowRunner)) {
        if (!current.autostart) {
            const autostart = installBridgeOsAutostart(nodeBin, workerArgs, logPath);
            if (autostart) {
                writeBridgeState({ ...current, autostart });
            }
        }
        return {
            running: true,
            reused: true,
            pid: current.pid,
            workbenchUrl: normalizedUrl,
            autostart: current.autostart || null,
            logFile: logPath,
        };
    }
    if (current.pid && isPidAlive(current.pid)) {
        stopPersonalBridgeDaemon({ keepAutostart: true });
    }
    const autostartMode = installBridgeOsAutostart(nodeBin, workerArgs, logPath);
    // If macOS launchctl or Linux systemd --user already launched the worker directly, wait briefly for it to write its PID
    let workerPid = null;
    if (autostartMode === "macos-launchagent-active" || autostartMode === "linux-systemd-user-active") {
        for (let i = 0; i < 12; i += 1) {
            const refreshed = readBridgeState();
            if (refreshed.pid && isPidAlive(refreshed.pid) && refreshed.workbenchUrl === normalizedUrl) {
                workerPid = refreshed.pid;
                break;
            }
            Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 80);
        }
    }
    if (!workerPid) {
        workerPid = spawnDetachedBreakawayBridgeWorker(nodeBin, workerArgs, logPath);
    }
    const nextState = {
        running: true,
        pid: workerPid,
        workbenchUrl: normalizedUrl,
        machineName: os.hostname(),
        platform: getPlatformDisplayName(),
        allowRunner: Boolean(allowRunner),
        autostart: autostartMode,
        startedAt: new Date().toISOString(),
        logFile: logPath,
    };
    writeBridgeState(nextState);
    return { ...nextState, reused: false };
}
function autoWakePersonalBridgeIfConfigured(projectDir) {
    if (process.env.VITEST || process.env.NODE_TEST_CONTEXT) {
        return null;
    }
    if (String(process.env.CODEX_HOME || "").includes("ospec-release-smoke")) {
        return null;
    }
    try {
        const auth = resolveWorkbenchAuth(projectDir || process.cwd());
        if (!auth || !auth.workbenchUrl || !auth.token) {
            return null;
        }
        const isLocalTarget = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/i.test(auth.workbenchUrl);
        if (isLocalTarget) {
            return null;
        }
        const current = readBridgeState();
        // Respect explicit manual stop (`ospec bridge stop` sets running: false)
        if (current && current.running === false) {
            return null;
        }
        if (current && current.pid && isPidAlive(current.pid) && current.workbenchUrl === auth.workbenchUrl) {
            return { running: true, reused: true, pid: current.pid };
        }
        return ensurePersonalBridgeDaemon({
            workbenchUrl: auth.workbenchUrl,
            allowRunner: current && typeof current.allowRunner === "boolean" ? current.allowRunner : true,
        });
    }
    catch {
        return null;
    }
}
class BridgeCommand extends BaseCommand {
    async execute(args = []) {
        const sub = args[0] && !args[0].startsWith("--") ? args[0] : "";
        const asJson = args.includes("--json");
        if (sub === "status") {
            const st = getPersonalBridgeStatus();
            if (asJson) {
                console.log(JSON.stringify(st, null, 2));
            }
            else if (st.running) {
                this.success(`个人开发机后台桥接运行中 (PID ${st.pid}) -> ${st.workbenchUrl}`);
                this.info(`  机器: ${st.machineName} (${st.platform}) · AI 执行授权: ${st.allowRunner ? "已开启" : "只读"}`);
                this.info(`  日志: ${st.logFile}`);
            }
            else {
                this.info("个人开发机后台桥接未运行（可执行 ospec bridge start 启动）");
            }
            return st;
        }
        if (sub === "stop" || sub === "down") {
            const res = stopPersonalBridgeDaemon();
            if (asJson) {
                console.log(JSON.stringify(res, null, 2));
            }
            else {
                this.success("已停止个人开发机后台桥接守护进程");
            }
            return res;
        }
        let projectDir = process.cwd();
        let explicitPath = false;
        let allowRunner = !args.includes("--read-only") && (args.includes("--allow-runner") || sub === "start" || sub === "up" || args.includes("--daemon") || args.includes("--daemon-worker"));
        let explicitUrl;
        let explicitLogFile;
        for (let i = 0; i < args.length; i += 1) {
            if (args[i] === "--path" && args[i + 1]) {
                projectDir = path.resolve(expandTildePath(args[i + 1]));
                explicitPath = true;
                i += 1;
            }
            else if (args[i] === "--url" && args[i + 1]) {
                explicitUrl = args[i + 1];
                i += 1;
            }
            else if (args[i] === "--log-file" && args[i + 1]) {
                explicitLogFile = path.resolve(expandTildePath(args[i + 1]));
                i += 1;
            }
            else if (args[i] === "--allow-runner") {
                allowRunner = true;
            }
            else if (args[i] === "--read-only") {
                allowRunner = false;
            }
        }
        const auth = resolveWorkbenchAuth(projectDir, { workbenchUrl: explicitUrl });
        if (!auth.workbenchUrl || !auth.token) {
            throw new Error("尚未配对远端工作台账号。请先执行：ospec connect <workbench-url> --member <账号> --password <密码>");
        }
        if ((sub === "start" || sub === "up" || args.includes("--daemon")) && !args.includes("--daemon-worker")) {
            const daemon = ensurePersonalBridgeDaemon({
                workbenchUrl: auth.workbenchUrl,
                allowRunner,
            });
            if (asJson) {
                console.log(JSON.stringify(daemon, null, 2));
            }
            else {
                this.success(daemon.reused
                    ? `个人开发机后台桥接已在运行 (PID ${daemon.pid}) -> ${daemon.workbenchUrl}`
                    : `已启动个人开发机后台常驻桥接 (PID ${daemon.pid}) -> ${daemon.workbenchUrl}`);
                this.info(`  日志文件: ${daemon.logFile}`);
            }
            return daemon;
        }
        const effectiveProjectId = explicitPath && auth.projectId ? auth.projectId : (args.includes("--daemon-worker") ? "*" : (auth.projectId || "*"));
        const effectiveDir = effectiveProjectId === "*" ? os.homedir() : projectDir;
        if (args.includes("--daemon-worker")) {
            setupBridgeDaemonLogRedirect(explicitLogFile || getBridgeLogPath());
            const prev = readBridgeState();
            writeBridgeState({
                ...prev,
                running: true,
                pid: process.pid,
                workbenchUrl: auth.workbenchUrl.replace(/\/+$/, ""),
                machineName: os.hostname(),
                platform: getPlatformDisplayName(),
                allowRunner: Boolean(allowRunner),
                startedAt: new Date().toISOString(),
                logFile: explicitLogFile || getBridgeLogPath(),
            });
            console.log(`\n[${new Date().toISOString()}] [bridge] Personal workstation daemon online (PID ${process.pid} · ${os.hostname()} · ${getPlatformDisplayName()}) -> ${auth.workbenchUrl}`);
        }
        else {
            this.info(`正在将你的开发机 (${os.hostname()} · ${getPlatformDisplayName()}) 桥接到工作台 ${auth.workbenchUrl} (${allowRunner ? "已授权调用本机 AI CLI" : "只读安全模式"}) ...`);
        }
        const runner = startBackgroundBridgeLoop({
            workbenchUrl: auth.workbenchUrl,
            token: auth.token,
            projectId: effectiveProjectId,
            projectDir: effectiveDir,
            silent: args.includes("--daemon-worker"),
            allowRunner,
        });
        const shutdown = () => {
            runner.stop();
            process.exit(0);
        };
        process.on("SIGINT", shutdown);
        process.on("SIGTERM", shutdown);
        await runner.promise;
    }
}
exports.BridgeCommand = BridgeCommand;
