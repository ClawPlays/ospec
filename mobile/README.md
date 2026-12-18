# Ospec 4.1 手机与平板客户端（Apple iOS / iPadOS · Android）

[返回英文主文档](../README.md) | [返回中文主文档](../docs/README.zh-CN.md)

Ospec 4.1 同时提供 **零上架免安装原生级全屏 WebApp（iOS Safari / Android PWA）** 与 **Capacitor v6 原生 iOS (`.ipa`) / Android (`.apk`) 客户端工程**，采用 `100dvh` 视口完整适配苹果灵动岛安全区与底部手势栏，支持底部 5 标签导航、双指捏合 2D 无限 DAG 画布、远程多路 AI 对话、手动门禁一键拍板/驳回、彩色 Git Diff 审查与开发机实时预览穿透。

---

## 方式一：iPhone / iPad / Android 10 秒零编译配对安装（推荐日常直接使用）

1. 在电脑端打开 **Ospec 桌面客户端或 Web 工作台**（支持 **macOS Apple Silicon / Intel、Windows、Linux**），按 `⌘/Ctrl + ,` 打开 **全局设置 → 共享与访问**（或直接访问团队 HTTPS 云服务器域名）。
2. 开启局域网访问后，使用 **iPhone / iPad 相机** 或 **Android 浏览器** 扫描页面上的直连二维码，或输入页面生成的 **6 位单次配对 PIN 码**（5 分钟有效、首次验证成功后立即作废防重放）。
3. **iPhone / iPad（iOS / iPadOS）**：点击 Safari 底部分享按钮 → 选择 **「添加到主屏幕 (Add to Home Screen)」** → 从桌面打开 **Ospec** 图标，即进入无地址栏的原生全屏 App 模式。
4. **Android**：点击浏览器或设置中的 **「安装 Ospec 手机应用」** 即可一键生成桌面原生级应用图标。

---

## 方式二：编译原生 Apple iOS (`.ipa` / TestFlight) 与 Android (`.apk`) 安装包

### 1. 构建工作台前端资源并安装移动端工程依赖
在仓库根目录执行前端构建，随后初始化 `mobile/`（也可直接在 `mobile/` 内运行 `npm run build:web`）：
```bash
# 在仓库根目录构建最新前端静态包（输出至 ../dist）
pnpm install && pnpm build

# 进入移动端 Capacitor 工程目录
cd mobile && npm install
```

### 2. Apple iOS / iPadOS（需在 macOS + Xcode 环境下执行）
```bash
npm run ios:init      # 首次生成 ios/ Xcode 工程并自动运行 patch-native.mjs 注入局域网通信与相机扫码权限
npm run sync          # 同步最新前端包至 iOS 原生容器并应用原生补丁
npm run ios:open      # 打开 Xcode，连接 iPhone / iPad 真机签名运行或 Product -> Archive 导出 .ipa / TestFlight
```

### 3. Android（支持 macOS / Windows / Linux + Android Studio）
```bash
npm run android:init  # 首次生成 android/ Gradle 工程并自动开启局域网 HTTP / HTTPS 混合连接支持
npm run sync          # 同步最新前端包至 Android 原生容器
npm run android:open  # 打开 Android Studio，或执行 cd android && ./gradlew assembleRelease 生成 .apk
```

---

## 多开发机书签与安全会话机制

- **多工作站 / 团队云端一键切换**：原生 App 启动后内置「连接个人开发机 / 团队中转服务器」引导页，支持同时保存家里电脑（局域网 IP / Tailscale 异地组网）与公司团队云服务器等多个站点书签；切换站点或账号时自动清空上一站点的本地缓存状态，杜绝跨账号信息残留。
- **跨源免 Cookie 令牌认证（`X-Ospec-Session`）**：采用高熵会话令牌 + `X-Ospec-Session` 请求头直连，彻底绕开 iOS `WKWebView` 对跨源 Cookie 的严格拦截；当后台会话过期或账号权限变更返回 `401` 时，客户端自动平滑跳回登录/配对界面。
