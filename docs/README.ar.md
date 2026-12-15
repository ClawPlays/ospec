<div dir="rtl">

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

<p align="center" dir="ltr">
  <a href="../README.md">English</a> |
  <a href="README.zh-CN.md">中文</a> |
  <a href="README.ja.md">日本語</a> |
  <strong>العربية</strong>
</p>

<p align="center">
  <strong>بدون مفاتيح API لنماذج الذكاء الاصطناعي. أسقط مجلد المشروع للبدء فوراً، وشغّل حتى 6 محادثات AI متوازية في فروع Git Worktree معزولة، ونسّق موجات DAG المتوازية، وراجع الفروق والتعارضات بصرياً، وعاين تطبيقك حياً جنباً إلى جنب عبر سطح المكتب والويب والهاتف.</strong>
</p>

<p align="center">
  <a href="legacy-migration.ar.md"><strong>مشروع جديد / مستودع قائم / ترحيل قاعدة المعرفة</strong></a> |
  <a href="deployment.ar.md"><strong>نشر الخادم وإعداد الفريق</strong></a> |
  <a href="../mobile/README.md"><strong>تطبيق الهاتف (iOS و Android)</strong></a> |
  <a href="usage.ar.md">مرجع CLI و MCP</a> |
  <a href="installation.ar.md">التثبيت</a> |
  <a href="prompt-guide.ar.md">دليل الأوامر النصية</a>
</p>

---

## ما هو Ospec 4.0؟

**Ospec 4.0** (`@clawplays/ospec-cli`) هو **منصة هندسة برمجيات محلية أولاً بالذكاء الاصطناعي، وواجهة سطر أوامر (CLI)، وتطبيق سطح مكتب، ورفيق للهاتف** دون الحاجة إلى مفاتيح API للنماذج، مصممة للمطور الفردي والفرق متعددة الأنظمة.

يُعيد Ospec 4.0 استخدام أدوات الـ CLI المثبتة والمسجّلة على جهازك مباشرةً (`Claude Code` و `OpenAI Codex` و `Antigravity / Gemini CLI` إضافةً إلى مزودي CLI القابلين للتوسيع)، ويوفّر:

- **مساحة عمل متكيفة متعددة العروض**:
  - **شريط جانبي قابل للطي (`⌘/Ctrl+B`)**: إدراج المشاريع في ثانية واحدة بالسحب والإفلات أو منتقي المجلدات الأصلي (`⌘/Ctrl+Shift+O`)، وتجميع المشاريع النشطة، وشجرة **محادثات متعددة متداخلة** لكل مشروع مع مؤشرات الحالة والرسائل غير المقروءة.
  - **منصة مركزية بستة أوضاع (`Alt+1`–`Alt+6`)**: **المحادثة** (استوديو متعدد النوافذ)، **لوحة DAG اللانهائية**، **كانبان من 4 أعمدة وشجرة المهام**، **مراجعة Diff والبوابات**، **المعاينة الحية**، و**قاعدة المعرفة والملفات** (مع إعدادات المشروع عبر قائمة `⋯`).
  - **رصيف AI جانبي قابل للطي (`⌘/Ctrl+J`)**: يرافق جميع العروض ويتوسع تلقائياً إلى وضع **المحادثة** الكامل عند التكبير أو فتح 3 نوافذ مقسمة فأكثر.
  - **نافذة إعدادات عائمة (`⌘/Ctrl+,` مع بحث `/`)**: 6 سمات، 3 أنماط شعار، أدوار AI قابلة للتعديل، إضافات CLI، سياسة أمان من 4 مستويات، مشاركة الشبكة المحلية عبر QR ورمز PIN من 6 أرقام، صلاحيات RBAC، منظف Worktree، والنسخ الاحتياطي والاستعادة بصيغة JSON.
- **بداية نظيفة تماماً**: قاعدة بيانات SQLite فارغة بدون مشاريع تجريبية (`node:sqlite` المدمجة دون قاعدة بيانات خارجية) مع 4 قوالب SOP قياسية من 5 مراحل (`SaaS`، `ERP`، `Mini-App`، `Game`).

---

## البدء السريع في 30 ثانية

> **المتطلبات**: يتطلب CLI إصدار Node.js `>= 18`؛ ويتطلب تشغيل خادم المنصة المحلي (`ospec server start`) إصدار Node.js `>= 22.5` (لاستخدام `node:sqlite`). بينما تتضمن حزمة سطح المكتب Electron المجمّعة بيئة Node احتياطية مدمجة (`ELECTRON_RUN_AS_NODE=1`).

<div dir="ltr">

```bash
# 1. تثبيت Ospec 4.0 عالمياً
npm install -g @clawplays/ospec-cli

# 2. مزامنة المهارتين المدارتين (ospec و ospec-workbench) مع Claude Code و Codex و Antigravity و Cursor
ospec skill install --all

# 3. تشغيل تطبيق سطح المكتب (يستخدم Electron إن وُجد، أو نافذة --app بدون إطار عبر Chrome/Edge/Brave تلقائياً)
ospec desktop

# أو تشغيل خادم الويب المحلي مباشرة في المتصفح (http://localhost:3456)
ospec server start
```

</div>

---

## القدرات الأساسية في Ospec 4.0

- **استوديو محادثات AI متعدد وشبكة تقسيم من 2 إلى 6 نوافذ**: محادثات متزامنة لكل مشروع داخل **Git Worktree بدون نسخ مكرر** (أو في النسخة المحلية مع نقطة استعادة تلقائية)، وعرض حتى 6 محادثات جنباً إلى جنب، وبث بطاقات التفكير والأدوات بصيغة JSONL (لـ Claude و Codex و Antigravity/Gemini و OpenCode)، واستمرارية الجلسات الأصلية (`--resume` / `--fork`)، والتراجع أو التفريع من أي رسالة، و**التوجيه أثناء التشغيل** (إيقاف مع حفظ لقطة الفرع ثم الاستئناف على نفس الفرع)، وقوائم `@file` و `/`، ومرفقات حتى 6 ملفات (صور/كود/PDF/DOCX/XLSX)، والإملاء الصوتي، و5 أدوار AI قابلة للتعديل.
- **محركات محلية بدون مفاتيح API ومزودو CLI وإحصاءات الحصص الحية**: المحركات الأساسية (`Claude Code`، `OpenAI Codex`، `Antigravity / Gemini CLI`) + مزودون قابلون للإضافة (`OpenCode`، `Aider`، `Qwen Code`، `Kimi Code CLI`، `Block Goose`، `Cursor Agent` وإضافات مخصصة في `~/.ospec/agent-plugins.json`)، ومزامنة تلقائية للنماذج ومنتقي ثلاثي الأعمدة (المفضلة `Ctrl+1..9`)، ومراقبة الاستهلاك والحصص من السجلات المحلية فقط (حدود Codex الدقيقة + ملخصات 5h/24h/7d لـ Claude و `agy`)، وتكامل اختياري لـ Google Flow عبر Chrome CDP MCP.
- **لوحة DAG ثنائية الأبعاد لا نهائية، وكانبان من 4 أعمدة، والطيار الآلي للموجات**: تخطيط مزدوج المسار (`Change` خفيف و `Goal` بثلاثة مستويات `L1 → L2 → L3`)، ورادار تعارض الملفات، وإطلاق 1–6 مهام متوازية، وتقييم تلقائي Layer-0 ودمج متسلسل وإصلاح ذاتي بمحاولة واحدة مع توقف آمن عند البوابات اليدوية أو تعارضات Git.
- **استوديو الفروق (Diff)، وحل تعارضات الدمج بصرياً، والتقييم المستقل**: عرض Unified و Split، وتطبيق أو استرجاع ملف مفرد، وتعليقات متعددة الأسطر (`Shift+Click`) قابلة للترقية إلى قواعد في `.ospec/rules.md`، و**محرر بصري لحل تعارضات الدمج** لكل كتلة مع خيار الحل التلقائي بالذكاء الاصطناعي، ومشغّل اختبارات بقائمة بيضاء، وتقييم مستقل (فحص قواعد + مراجعة عمياء بنموذج مختلف)، ونقاط استعادة Git غير مدمرة (`refs/tags/ospec-checkpoint/*`)، وروابط PR بنقرة واحدة، وفتح مباشر في **Cursor / VS Code / Windsurf / مدير الملفات / الطرفية**.
- **معاينة حية مدمجة، ومقارنة A/B، وفاحص عناصر DOM البصري**: معاينة مفردة أو مقارنة فرعين A/B بقياسات سطح المكتب واللوحي والهاتف، وتشغيل خوادم تطوير معزولة بدون تضارب منافذ عبر وكيل عكسي، وفاحص DOM للنقر على أي عنصر وإرسال تعديله للذكاء الاصطناعي، والتقاط أخطاء وحدة التحكم والبناء لإصلاحها بنقرة واحدة.
- **قاعدة معرفة حية من 4 طبقات ومستكشف ملفات**: الطبقات `L0` (≤150 سطراً)، `L1` (فهرس حي)، `L2` (وثائق وحدات مرتبطة بـ `affects:` مع استقطاع `#Lstart-Lend`)، و`L3` (أرشيف `.ospec/records/`). مسح تلقائي في ثانية (`ospec kb init`)، وترحيل غير مدمر (`ospec kb migrate --apply`) من `CLAUDE.md` و `AGENTS.md` و Cursor `.mdc` و `GEMINI.md` و Copilot و Windsurf/Cline/Roo و OpenSpec و Spec-Kit و ADR، مع حلقة مراجعة مقترحات المعرفة، وخريطة رموز مدمجة (Repo-Map)، ومستكشف ملفات يدعم Markdown و CSV/TSV/XLSX والصور والمستودعات البعيدة (GitHub/GitLab/Gitee/Gitea).
- **أمان من 4 مستويات وأسرار مؤقتة لا تُحفظ على القرص**: مستويات الصلاحية (`read_only` / `workspace_write` / `supervised_auto` / `full_access`)، وتنقية المتغيرات السرية، وحماية `.git/hooks`، و**نافذة إدخال سري مؤقت في الذاكرة فقط** لأداة MCP `request_secret` والأمر `/secret` ومصادقة Git عبر `GIT_ASKPASS`/`SSH_ASKPASS` مع إخفاء تلقائي في السجلات، إضافةً إلى أتمتة مجدولة لكل مشروع (`kb_audit` / `test_check` / `ai_prompt`).

---

## سطح المكتب والهاتف (iOS / Android) والتعاون السحابي

- **تطبيق سطح المكتب (`desktop/`)**: حزم Electron لأنظمة macOS (`.dmg`/`.zip`) و Windows (`.exe`) و Linux (`.AppImage`/`.deb`/`.tar.gz`) مع أيقونة النظام والتشغيل التلقائي والتبديل بين الوضع المحلي والسحابي.
- **الهاتف واللوحي (`mobile/` و PWA)**: اتصل خلال ثوانٍ عبر **رمز QR** أو **رمز اقتران PIN من 6 أرقام لمرة واحدة** (صالح لـ 5 دقائق) من **الإعدادات ← المشاركة والوصول**، عبر إضافة Safari إلى الشاشة الرئيسية أو Android PWA، أو ابنِ تطبيقات `.ipa` / `.apk` أصلية عبر مشروع Capacitor v6 في **[mobile/README.md](../mobile/README.md)**.
- **الخادم السحابي و Docker (بدون GPU وبدون مفاتيح API على الخادم)**:

<div dir="ltr">

```bash
# على الخادم السحابي (عبر npm أو Docker Compose)
ospec server start --port 3456 --db /var/lib/ospec/workbench.db
# أو
docker compose up -d --build

# ربط جهاز كل مطور (توجيه تنفيذ AI و Git وقاعدة المعرفة وفتح IDE إلى جهاز العضو المسجّل نفسه)
ospec connect https://ospec.your-company.com --member "<username>" --password "<password>"
```

</div>

يدعم تسجيل دخول الفريق الاختياري (`scrypt`)، وصلاحيات RBAC من 4 أدوار (`owner` / `maintainer` / `member` / `viewer`)، ورموز PAT ذات نطاقات محددة (`rd_pat_...`)، وإشعارات Webhook (Feishu / DingTalk / WeCom / Generic)، وGit PR Webhooks. راجع **[دليل نشر الخادم وإعداد الفريق](deployment.ar.md)**.

---

## مرجع أوامر CLI و MCP

| الهدف | الأمر |
| :--- | :--- |
| تشغيل تطبيق سطح المكتب (محلي / سحابي) | `ospec desktop [start\|status\|config]` (`--cloud <url>`) |
| تشغيل / حالة / إيقاف / سجلات الخادم المحلي | `ospec server start\|status\|stop\|logs` |
| تهيئة مشروع Ospec 4.0 جديد | `ospec init [dir] --name "<name>" --industry <game\|saas\|erp\|miniapp>` |
| الربط بالمنصة والمستودع الحالي (البديل `ospec bind`) | `ospec connect [url] [--member <user> --password <pass>]` |
| استنساخ مستودع Git (مع كشف الوكيل تلقائياً) وربطه | `ospec clone <git-url> [dir] [--branch <branch>]` |
| فحص حالة الربط وتغطية قاعدة المعرفة والجسر | `ospec status [--json]` |
| مزامنة المهارات (`ospec`, `ospec-workbench`) | `ospec skill install --all` / `ospec skill status --all` |
| بناء وترحيل وتدقيق وبحث قاعدة المعرفة | `ospec kb init\|migrate\|list\|index\|audit\|locate\|read\|write\|promote` |
| تخطيط التغييرات وموجات DAG والأرشفة إلى L3 | `ospec plan change\|spec\|stage\|task\|batch\|waves\|artifacts\|archive` |
| استلام المهام ورادار التعارض والتسليم والتقييم | `ospec work list\|next\|claim\|packet\|heartbeat\|done\|release\|block\|evaluate\|handoff\|radar` |
| إدارة جسر محطة العمل الشخصية | `ospec bridge start\|status\|stop` |
| تشغيل وكيل Stdio MCP بدون إعداد (22 أداة + 6 أدوات محلية) | `ospec mcp` |

---

## الرخصة

MIT © [Ospec Contributors](../LICENSE)

</div>
