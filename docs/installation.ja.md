# インストールガイド

[English](installation.md) | [中文](installation.zh-CN.md) | **日本語** | [العربية](installation.ar.md)

## 動作要件

- **CLI コア**: Node.js `>= 18.0.0`
- **Ospec 4.1 デスクトップ & Web ワークベンチ (`ospec desktop` / `ospec server`)**: Node.js `>= 22.5.0`（組み込み `node:sqlite` を使用するためネイティブコンパイル不要）
- 対応 OS: **macOS**（Apple Silicon / Intel）、**Windows**、**Linux**、**Apple iOS / Android モバイルアプリ**

## グローバルインストール

```bash
npm install -g @clawplays/ospec-cli
ospec skill install --all
ospec --version
```

ネイティブデスクトップクライアントまたはローカル Web ワークベンチを起動する場合：

```bash
ospec desktop
# またはバックグラウンド Web デーモン：
ospec server start
ospec server status
```
