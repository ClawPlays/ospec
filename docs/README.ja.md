<h1><a href="https://ospec.ai/" target="_blank" rel="noopener noreferrer">Ospec 4.0</a></h1>

<p align="center">
  <a href="https://www.npmjs.com/package/@clawplays/ospec-cli"><img src="https://img.shields.io/badge/version-v4.0.0-CB3837?style=for-the-badge&logo=npm&label=ospec" alt="Ospec v4.0.0"></a>
  <a href="https://www.npmjs.com/package/@clawplays/ospec-cli"><img src="https://img.shields.io/npm/dm/%40clawplays%2Fospec-cli?style=for-the-badge&logo=npm&label=downloads&cacheSeconds=300" alt="npm downloads"></a>
  <a href="https://github.com/clawplays/ospec/stargazers"><img src="https://img.shields.io/github/stars/clawplays/ospec?style=for-the-badge&logo=github" alt="GitHub stars"></a>
  <a href="../LICENSE"><img src="https://img.shields.io/github/license/clawplays/ospec?style=for-the-badge&color=green" alt="License"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18%2B%20%2F%2022.5%2B-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Clients-Desktop%20%C2%B7%20Web%20%C2%B7%20iOS%20%26%20Android-2563EB?style=flat-square" alt="Desktop, Web & Mobile Clients">
  <img src="https://img.shields.io/badge/Workbench-Zero%20API%20Key%20Local--First-0F766E?style=flat-square" alt="Zero API Key Local-First">
  <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux%20%7C%20Mobile-475569?style=flat-square" alt="Cross-Platform">
</p>

<p align="center">
  <a href="../README.md">English</a> |
  <a href="README.zh-CN.md">中文</a> |
  <strong>日本語</strong> |
  <a href="README.ar.md">العربية</a>
</p>

<p align="center">
  <strong>LLM API キー不要。フォルダをドロップして即導入、分離 Git Worktree で最大 6 画面の並列 AI 対話、DAG ウェーブ自動実行、ビジュアル Diff & コンフリクト解決、ライブ A/B プレビューまで、デスクトップ・Web・モバイルで一貫管理。</strong>
</p>

<p align="center">
  <a href="legacy-migration.ja.md"><strong>新規・既存プロジェクト導入 & KB 移行</strong></a> |
  <a href="deployment.ja.md"><strong>サーバーデプロイ & チーム設定</strong></a> |
  <a href="../mobile/README.md"><strong>モバイルアプリ (iOS / Android)</strong></a> |
  <a href="usage.ja.md">CLI & MCP リファレンス</a> |
  <a href="installation.ja.md">インストール</a> |
  <a href="prompt-guide.ja.md">プロンプトガイド</a>
</p>

---

## Ospec 4.0 とは？

**Ospec 4.0**（`@clawplays/ospec-cli`）は、個人開発者とマルチ OS チーム向けの **API キー不要・ローカルファーストな AI エンジニアリングワークベンチ、CLI、デスクトップクライアント、モバイルコンパニオン** です。

PC にログイン済みのローカル AI コーディング CLI（`Claude Code`、`OpenAI Codex`、`Antigravity / Gemini CLI`、およびプラグイン式外部 CLI）をそのまま呼び出し、実務開発を次のワークスペースで統合します：

- **適応型マルチビューワークスペース**：
  - **折りたたみ可能な左サイドバー（`⌘/Ctrl+B`）**：フォルダのドラッグ＆ドロップ / ネイティブフォルダ選択（`⌘/Ctrl+Shift+O`）で 1 秒オンボーディング、実行中・要対応インボックス分類、プロジェクト配下の **複数対話スレッドツリー**（リアルタイム稼働ドット・未読完了バッジ付き）。
  - **中央 6 モードメインステージ（`Alt+1`–`Alt+6`）**：**チャット**（フルステージ多画面 AI スタジオ）、**DAG キャンバス**、**4 列カンバン & タスクツリー**、**Diff レビュー & ゲート**、**ライブプレビュー**、**ナレッジベース & ファイル** を瞬時に切替（プロジェクト設定は `⋯` メニューからアクセス）。
  - **折りたたみ可能な右 AI ドック（`⌘/Ctrl+J`）**：DAG・カンバン・Diff・プレビュー・KB の横で常駐し、拡大または 3 分割以上で自動的にフルステージ **チャット** へ昇格。
  - **フローティング設定モーダル（`⌘/Ctrl+,`、`/` 検索）**：6 テーマ（`Light` / `Dark` / `Warm` / `Nord` / `Graphite` / `Forest`）、3 ロゴスタイル、編集可能な AI ロールとショートカット、外部 CLI プラグイン、4 段階セキュリティポリシー、LAN QR / 6 桁 PIN 共有、RBAC、Worktree キャッシュ整理、JSON バックアップ・復元。
- **クリーンな初期状態**：プロジェクト 0 件のローカル SQLite DB（Node 標準 `node:sqlite`、外部 DB 不要）と 4 種の 5 ステージ業種 SOP テンプレート（`SaaS`、`ERP`、`Mini-App`、`Game`）を内蔵。

---

## 30 秒クイックスタート

> **動作要件**：CLI は Node.js `>= 18`、ローカル Web ワークベンチ（`ospec server start`）は Node.js `>= 22.5`（ネイティブ `node:sqlite` 使用）が必要です。パッケージ済み Electron デスクトップ版は内蔵ランタイムフォールバック（`ELECTRON_RUN_AS_NODE=1`）を備えています。

```bash
# 1. Ospec 4.0 をグローバルインストール
npm install -g @clawplays/ospec-cli

# 2. 管理スキル（ospec / ospec-workbench）を Claude Code / Codex / Antigravity / Cursor へ同期
ospec skill install --all

# 3. デスクトップ起動（Electron があれば起動、未導入時は Chrome/Edge/Brave の --app ウィンドウに自動フォールバック）
ospec desktop

# またはローカル Web ワークベンチをブラウザで起動（http://localhost:3456）
ospec server start
```

---

## Ospec 4.0 の主要機能

- **多並列 AI 対話スタジオ & 2–6 分割グリッド**：プロジェクト毎に複数スレッドを分離 **ゼロコピー Git Worktree**（または自動チェックポイント付きローカル作業ツリー）で並列実行。最大 6 画面の分割表示、JSONL 思考・ツール活動カード（Claude / Codex / Antigravity・Gemini / OpenCode）、ネイティブ CLI `--resume` / `--fork` 継続、ターン巻戻し・分岐、**実行中ステアリング**（停止→ブランチへ自動スナップショット→指示付き再実行）、`@file`・`/` コマンド、最大 6 ファイル添付（画像・コード・PDF/DOCX/XLSX）、音声入力、5 種の編集可能 AI ロール。
- **API キー不要エンジン & プラグイン CLI & ライブクォータ**：コアランナー（`Claude Code`、`OpenAI Codex`、`Antigravity / Gemini CLI`）に加え、プリセット外部 CLI（`OpenCode`、`Aider`、`Qwen Code`、`Kimi Code CLI`、`Block Goose`、`Cursor Agent`）とカスタムプラグイン（`~/.ospec/agent-plugins.json`）、上流モデル自動同期・3 列モデル/推論/アクセス選択（お気に入り `Ctrl+1..9`）、ローカルログのみ参照するライブ使用量・クォータ表示（Codex 精密レート制限＋Claude / `agy` 集計）、Google Flow 向けゼロ API キー Chrome CDP MCP 連携。
- **2D 無限 DAG キャンバス、4 列カンバン & Wave Auto-Pilot**：軽量 `Change` と `L1 → L2 → L3` `Goal` の二刀流計画、ズーム/パン/ピンチ対応 DAG キャンバスとウェーブ表示、ファイル衝突レーダー、1–6 並列ウェーブ投入、自動 Layer-0 検査・合格ブランチ直列マージ・次ウェーブ補充・1 回限定自動修復（手動ゲートと競合時は安全停止）。
- **Diff スタジオ、コンフリクト解決器 & 独立評価**：Unified / Split Diff、ファイル単位の外科的適用・復元、`Shift+Click` 複数行注釈からのリワーク投入および `.ospec/rules.md` ルール昇格、非破壊サンドボックス上のハンク別 **ビジュアルマージ競合解決**＋ワンクリック AI 競合解決、ホワイトリスト検証ランナー、独立評価（ルール検査＋異種モデル盲検）、非破壊 Git チェックポイント（`refs/tags/ospec-checkpoint/*`）、ワンクリック PR リンク、**Cursor / VS Code / Windsurf / ファイラ / ターミナル** ワンクリック起動。
- **ライブプレビュー、A/B 2 ブランチ比較 & DOM インスペクタ**：単画面／A・B 並列プレビュー、デスクトップ/タブレット/モバイル表示切替、複数 Worktree 向けのポート衝突回避 Dev サーバー起動＆同一オリジンリバースプロキシ、画面上の要素クリックで AI へ修正依頼できる **DOM インスペクタ**、ブラウザコンソール・ビルドエラーの自動収集＆ワンクリック AI 修正。
- **4 層リビングナレッジベース & ファイルエクスプローラ**：`L0` 必読（≤150 行）・`L1` 機能カタログ/索引・`L2` パス紐づけオンデマンド切片（`affects:` / `#Lstart-Lend` / Docs Obligations）・`L3` アーカイブ（`.ospec/records/`）。1 秒ソーススキャン（`ospec kb init`）、`CLAUDE.md` / `AGENTS.md` / Cursor `.mdc` / `GEMINI.md` / Copilot / Windsurf・Cline・Roo / OpenSpec / Spec-Kit / ADR からの非破壊移行（`ospec kb migrate --apply`）、ヒートマップ、AI ナレッジ提案承認ループ、コンパクト Repo-Map、CSV/TSV/XLSX・Markdown・画像・リモート Git 対応ファイルブラウザ。
- **4 段階セキュリティ、ゼロ永続シークレット & 定期自動化**：`read_only` / `workspace_write` / `supervised_auto` / `full_access` 権限モード、環境変数シークレット除去、`.git/hooks` 保護、メモリ専用・使い捨て **エフェメラルシークレットモーダル**（MCP `request_secret`、`/secret`、Git `GIT_ASKPASS`/`SSH_ASKPASS`、ログ自動マスク）、ゼロコピー Worktree 管理、プロジェクト単位の定期自動化（`kb_audit` / `test_check` / `ai_prompt`）。

---

## デスクトップ・モバイル（iOS / Android）・クラウドチーム運用

- **デスクトップ（`desktop/`）**：macOS（`.dmg`/`.zip`）、Windows（`.exe`）、Linux（`.AppImage`/`.deb`/`.tar.gz`）向け Electron ビルド（トレイ常駐、ログイン起動、ローカル ⇄ クラウド切替）。
- **モバイル & タブレット（`mobile/` & PWA）**：設定 → 共有とアクセスから **QR コード** または **6 桁使い捨てペアリング PIN**（有効 5 分）で接続。iOS Safari の「ホーム画面に追加」や Android PWA、または `mobile/` の Capacitor v6 プロジェクトでネイティブ `.ipa` / `.apk` をビルド可能（詳細：[mobile/README.md](../mobile/README.md)）。
- **クラウドサーバー & Docker（GPU 不要・サーバー側 API キー不要）**：

```bash
# サーバー側（npm または Docker Compose）
ospec server start --port 3456 --db /var/lib/ospec/workbench.db
# または
docker compose up -d --build

# 各メンバーの PC でペアリング（ログイン中メンバー自身の PC に AI・Git・KB・IDE 操作をルーティング）
ospec connect https://ospec.your-company.com --member "<username>" --password "<password>"
```

任意チームログイン（`scrypt`）、4 段階 RBAC（`owner` / `maintainer` / `member` / `viewer`）、スコープ付き PAT（`rd_pat_...`）、IM Webhook（Feishu / DingTalk / WeCom / Generic）、Git PR Webhook を内蔵。詳細は **[サーバーデプロイ & チーム設定ガイド](deployment.ja.md)** を参照してください。

---

## 主要 CLI & MCP コマンド

| 目的 | コマンド |
| :--- | :--- |
| デスクトップクライアント起動（ローカル / クラウド両対応） | `ospec desktop [start\|status\|config]`（`--cloud <url>`） |
| ローカルワークベンチの起動 / 状態 / 停止 / ログ | `ospec server start\|status\|stop\|logs` |
| Ospec 4.0 新規プロジェクト初期化 | `ospec init [dir] --name "<name>" --industry <game\|saas\|erp\|miniapp>` |
| ワークベンチ接続 & リポジトリ紐づけ（別名 `ospec bind`） | `ospec connect [url] [--member <user> --password <pass>]` |
| リモート Git クローン（自動プロキシ）& 紐づけ | `ospec clone <git-url> [dir] [--branch <branch>]` |
| 接続状態・KB カバレッジ・ブリッジ確認 | `ospec status [--json]` |
| 管理スキル同期（`ospec`, `ospec-workbench`） | `ospec skill install --all` / `ospec skill status --all` |
| 4 層ナレッジベースの生成 / 移行 / 監査 / 検索 / 編集 | `ospec kb init\|migrate\|list\|index\|audit\|locate\|read\|write\|promote` |
| Change・Spec-to-DAG・ウェーブ・L3 アーカイブ | `ospec plan change\|spec\|stage\|task\|batch\|waves\|artifacts\|archive` |
| タスク取得・衝突レーダー・提出・独立評価・引継ぎ | `ospec work list\|next\|claim\|packet\|heartbeat\|done\|release\|block\|evaluate\|handoff\|radar` |
| 個人ワークステーションブリッジ管理 | `ospec bridge start\|status\|stop` |
| ゼロ設定 Stdio MCP プロキシ起動（22 ツール＋6 ローカルツール） | `ospec mcp` |

---

## ライセンス

MIT © [Ospec Contributors](../LICENSE)
