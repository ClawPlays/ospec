# دليل التثبيت

[English](installation.md) | [中文](installation.zh-CN.md) | [日本語](installation.ja.md) | **العربية**

## المتطلبات

- **أداة CLI الأساسية**: Node.js `>= 18.0.0`
- **عميل سطح المكتب ومنصة الويب Ospec 4.1 (`ospec desktop` / `ospec server`)**: Node.js `>= 22.5.0` (تعتمد على `node:sqlite` المدمج بدون تجميع إضافي)
- الأنظمة المدعومة: **macOS** و **Windows** و **Linux** وتطبيق **Apple iOS / Android**

## التثبيت العالمي

```bash
npm install -g @clawplays/ospec-cli
ospec skill install --all
ospec --version
```

لتشغيل عميل سطح المكتب أو منصة الويب محلياً على `http://localhost:3456`:

```bash
ospec desktop
ospec server start
ospec server status
```
