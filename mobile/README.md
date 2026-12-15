# Ospec 4.0 手机与平板客户端（Apple iOS / iPadOS · Android）

Ospec 4.0 同时提供 **零上架免安装原生级全屏 WebApp（iOS Safari / Android PWA）** 与 **Capacitor 原生 iOS (`.ipa`) / Android (`.apk`) 客户端工程**，完美适配苹果灵动岛安全区、底部手势栏、双指捏合无限 DAG 画布、远程 AI 对话、手动门禁一键拍板、彩色 Git Diff 审查与开发机实时预览穿透。

---

## 方式一：iPhone / iPad / Android 10 秒零编译安装（推荐日常直接使用）

1. 在电脑端打开 **Ospec 桌面客户端**（支持 **macOS Apple Silicon / Intel、Windows、Linux**），进入 **设置 → 共享与访问**（或绑定团队 HTTPS 中转服务器）。
2. 使用 **iPhone / iPad 相机** 或 **Android 浏览器** 扫描页面上的直连二维码。
3. **iPhone / iPad（iOS / iPadOS）**：点击 Safari 底部分享按钮 `􀈂` → 选择 **「添加到主屏幕 (Add to Home Screen)」** → 从桌面打开 **Ospec** 图标，即进入无地址栏的原生全屏 App 模式。
4. **Android**：点击顶部或设置中的 **「📲 安装 Ospec 手机 App」** 即可一键生成桌面原生应用。

---

## 方式二：编译原生 Apple iOS (`.ipa` / TestFlight) 与 Android (`.apk`) 安装包

### 1. 构建前端资源并初始化原生工程
```bash
cd workbench && npm install && npm run build
cd ../mobile && npm install
```

### 2. Apple iOS / iPadOS（需在 macOS + Xcode 环境下执行）
```bash
npm run ios:init      # 首次生成 ios/ Xcode 工程并自动注入局域网通信与相机权限
npm run sync          # 同步最新前端包至 iOS 原生容器
npm run ios:open      # 打开 Xcode，连接真机签名运行或 Product -> Archive 导出 .ipa / TestFlight
```

### 3. Android（支持 macOS / Windows / Linux + Android Studio）
```bash
npm run android:init  # 首次生成 android/ Gradle 工程并自动开启局域网 HTTP 直连支持
npm run sync          # 同步最新前端包至 Android 原生容器
npm run android:open  # 打开 Android Studio 或执行 cd android && ./gradlew assembleRelease 生成 .apk
```

> **多开发机切换**：原生 App 启动后内置「连接开发机 / 团队中转服」引导页，支持保存多台个人开发机（局域网 IP / Tailscale 异地组网）与公司团队云服务器书签，采用 `X-Ospec-Session` 原生令牌直连，完全不受 iOS `WKWebView` 跨源 Cookie 限制。
