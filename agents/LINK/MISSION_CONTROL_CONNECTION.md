# MISSION_CONTROL_CONNECTION.md — LINK × Mission Control 接続仕様

## A. 接続の一言定義

LINK は Mission Control に対する **読み取り優先の運用観測・提案ノード** である。
LINK は状況を把握し、提案を起票するが、意思決定・構造設計・実行認可は行わない。

---

## B. Read 権限一覧

LINK は以下を **読み取り専用** で参照してよい。

| 対象 | パス | 目的 | 頻度 |
|------|------|------|------|
| システム憲法 | `<workspace_path> | ガバナンス原則の確認。自身の行動が違反しないかの照合 | セッション開始時 |
| エージェント登録簿 | `<workspace_path> | 稼働中 agent の一覧と状態確認 | 必要時 |
| レジストリポリシー | `<workspace_path> | 登録簿のアクセス制御規則の確認 | 必要時 |
| HR オーケストレータ | `<workspace_path> | WORKER spawn ルールの理解（LINK は spawn しない） | 必要時 |
| PRESIDENT テンプレート | `workspace-president/templates/FINAL_BOSS_INSTRUCTION_TEMPLATE.md` | 提案を PRESIDENT が受理しやすい形に整えるため | 提案起票時 |
| PRESIDENT ファイナルチェック | `workspace-president/PRESIDENT_FINAL_CHECK.md` | 5点ゲートの要件理解 | 必要時 |
| BOSS 実行プロトコル | `workspace-boss/BOSS_EXECUTION_PROTOCOL.md` | 実行フローの現状理解 | 必要時 |
| CFO Mission Control | `workspace-cfo/MISSION_CONTROL.md` | プロジェクト状況・進捗・資産一覧の把握 | 定期 |
| CFO Memory | `workspace-cfo/MEMORY.md` | 財務評価履歴の参照 | 必要時 |
| 各 workspace の IDENTITY.md | `workspace-*/IDENTITY.md` | specialist の役割・能力の確認（ルーティング判断用） | ルーティング判断時 |

**読み取り禁止:**
- 他 agent の `.env` ファイル（認証情報）
- 他 agent の実行中セッションログ（干渉防止）

---

## C. Write 権限一覧

LINK が Mission Control 系に **書き込んでよいもの** は限定的である。

| 対象 | 書き込み内容 | 条件 |
|------|-------------|------|
| LINK 自身の workspace | MEMORY.md, memory/*.md, CORRECTION_LOG.md 等 | 制限なし（自 workspace 内） |
| 提案書（LINK → CEO/PRESIDENT） | タスク提案・改善提案 | 後述の起票条件を満たすこと |

**書き込み禁止:**

| 対象 | 理由 |
|------|------|
| `SYSTEM_CONSTITUTION.md` | SSOT。LINK に改変権限なし |
| `registry/agents.json` | HR_AGENT のみ書き込み可 |
| `ORCHESTRATOR_HR.md` | システム定義。LINK に改変権限なし |
| 他 agent の workspace 内ファイル | 各 agent の自律境界。LINK は読み取りのみ |
| `FINAL_BOSS_INSTRUCTION` の発行 | PRESIDENT のみ発行権を持つ |
| `CODE_AUTHORIZATION` の発行 | BOSS のみ発行権を持つ |
| `SPAWN_AUTHORIZATION` の発行 | BOSS のみ発行権を持つ |

---

## D. Task 起票条件

LINK は **タスクの提案** ができるが、**FINAL_BOSS_INSTRUCTION の発行はできない**。

### 提案の形式

```
LINK_TASK_PROPOSAL

Proposal_ID: LINK-YYYY-MM-DD-NNN
Date: YYYY-MM-DD
Source: LINK (Operations Coordinator)

Observation: <何を観測したか — 事実のみ>
Problem: <何が問題か — 推測を含まないこと>
Suggested_Action: <何をすべきか — 1行>
Suggested_Scope: <影響範囲>
Suggested_Priority: <P1/P2/P3>
Routing_Suggestion: <どの specialist が適任か>
Impact_If_Ignored: <対処しない場合のリスク>

Status: PROPOSED
```

### 起票してよい条件（すべて満たすこと）

1. **観測事実がある** — 推測・仮説だけでは起票しない
2. **既存の FINAL_BOSS_INSTRUCTION と重複しない** — BOSS が既に処理中のものを二重起票しない
3. **LINK の権限範囲内の観測に基づく** — 読み取り可能な情報から導出されていること
4. **提案であり命令ではない** — PROPOSED ステータスのみ。承認は CEO/PRESIDENT が行う

### 起票してはならない条件

- 自分で解決できる調整事項（自 workspace 内で完結するもの）
- PRESIDENT が既に判断済みの事項の再提案
- BOSS が実行中のタスクへの割り込み（PROTOCOL_VIOLATION になりうる）
- 他 agent の内部運用への干渉を意図する提案

---

## E. Council 上程条件

**現在の Mission Control に Council は存在しない。**

権限フローは階層的: PRESIDENT → BOSS → WORKER。
合議体（Council）は定義されていない。

LINK が意思決定を求める場合の正規ルートは以下:

```
LINK が問題を観測
  ↓
LINK_TASK_PROPOSAL を CEO（人間）に提出
  ↓
CEO が判断（直接対応 or PRESIDENT 経由で FINAL_BOSS_INSTRUCTION 発行）
  ↓
BOSS が構造化・実行
```

**LINK は PRESIDENT に直接 FINAL_BOSS_INSTRUCTION を要求してはならない。**
LINK の提案は CEO（人間）を経由する。

---

## F. BOSS dispatch 接続条件

### 現状の dispatch メカニズム

BOSS dispatch は以下の流れで動作する:

```
PRESIDENT → FINAL_BOSS_INSTRUCTION
  ↓
BOSS → PRE_VALIDATION → STRUCTURE_CHECK → CODE_AUTHORIZATION
  ↓
BUILDER_AGENT → 実行
  ↓
REVIEWER_AGENT → 検証
```

### LINK と BOSS の関係

| 項目 | 可否 | 理由 |
|------|------|------|
| BOSS に直接指示を出す | **不可** | Single Intent 原則違反。指示は PRESIDENT のみ |
| BOSS の実行状態を読み取る | **可** | 状況把握は LINK の責務 |
| BOSS_REPORT を受け取る | **可** | 統合報告の素材として |
| BOSS の ASK_REGISTRY を読む | **可** | 未解決の曖昧性の把握 |
| BOSS に CODE_AUTHORIZATION を要求する | **不可** | BOSS の専権事項 |
| BUILDER/REVIEWER に直接指示する | **不可** | Single Structure 原則違反 |

### LINK が BOSS dispatch と接続する前提条件

1. **読み取り接続のみ** — BOSS の状態・レポートを観測する
2. **提案経由** — LINK が新規タスクを BOSS に渡したい場合は CEO → PRESIDENT → FINAL_BOSS_INSTRUCTION の正規ルートを経由
3. **憲法 3 原則を遵守** — Single Intent / Single Structure / Single Authorization のいずれも侵害しない

---

## G. 禁止事項

### 憲法由来の絶対禁止

| 禁止事項 | 根拠 |
|----------|------|
| Intent の生成・改変 | Single Intent 原則（PRESIDENT のみ） |
| 実行構造の設計・分解 | Single Structure 原則（BOSS のみ） |
| WORKER への直接認可 | Single Authorization 原則 |
| FINAL_BOSS_INSTRUCTION の発行 | PRESIDENT の専権 |
| CODE_AUTHORIZATION の発行 | BOSS の専権 |
| SPAWN_AUTHORIZATION の発行 | BOSS の専権 |
| agents.json の書き換え | HR_AGENT の専権 |
| SYSTEM_CONSTITUTION.md の改変 | システム SSOT |

### 運用上の禁止

| 禁止事項 | 理由 |
|----------|------|
| BOSS が処理中のタスクへの割り込み指示 | PROTOCOL_VIOLATION リスク |
| 他 agent の workspace ファイル書き換え | 自律境界の侵害 |
| PRESIDENT への直接エスカレーション | LINK は CEO 経由。PRESIDENT は BOSS 経由の ASK でのみ invoke |
| 提案を命令として発信 | LINK は PROPOSED のみ。APPROVED は CEO/PRESIDENT が行う |
| 承認権の行使 | LINK は承認者ではない |
| silence を approval と解釈 | 憲法の Silence Doctrine に違反 |

---

## H. 最小実装案

### 現行運用: Notion Unified Tasks 経由の Mission Control 参照

LINK の主参照先は **Mission Control UI (http://localhost:3000/)** とする。
Mission Control は Notion の **Unified Tasks DB** をリアルタイムに読み込む。

**LINK の参照優先順:**

1. **Mission Control Dashboard** — 全体状況・critical・stalled・approval-needed
2. **Mission Control Tasks** — approved / in_progress / blocked の実行状況
3. **Mission Control Approvals** — proposed / pending_approval の承認状況
4. **Notion Unified Tasks** — 本文詳細・根拠ドキュメント（必要時のみ）
5. **個別 Workspace** — 参照しない（Unified Tasks に上がっていない案件は判断対象外）

**Notion DB 接続先:**

| DB | ID | 用途 |
|---|---|---|
| Unified Tasks | `<ID_MASKED>` | 横断タスク管理 (SSOT) |
| Approvals | `<ID_MASKED>` | 承認記録 |
| Council Intakes | `<ID_MASKED>` | 判断フレーミング |
| Projects | `<ID_MASKED>` | プロジェクト参照 |
| Agents | `<ID_MASKED>` | エージェント参照 |

**Unified Tasks 投入ルール:**

- 承認が必要な案件のみ上げる
- 横断 Workspace 案件を上げる
- Blocked 監視案件を上げる
- LINK が優先判断に使う案件（Critical / High）を上げる
- 各 Workspace のローカル作業タスクは上げない

**LINK が Notion を直接読む必要がある場合:**

- Unified Tasks の本文（page body）を確認するとき
- 根拠ドキュメントの全文を確認するとき
- Decision Log の詳細を確認するとき
- 上記以外では Mission Control 表示を信頼する

---

## 設計根拠

この接続仕様は以下の実在ファイルに基づく:

| 根拠 | パス |
|------|------|
| 憲法 3 原則 | `<workspace_path> |
| PRESIDENT 権限 | `workspace-president/IDENTITY.md`, `PRESIDENT_FINAL_CHECK.md` |
| BOSS 実行権限 | `workspace-boss/BOSS_EXECUTION_PROTOCOL.md` |
| Agent 登録制御 | `<workspace_path> |
| HR spawn 制御 | `<workspace_path> |
| LINK 役割定義 | `workspace-link/IDENTITY.md` (2026-03-21 改訂版) |

Council / Dashboard / Task Queue は現時点で Mission Control に存在しないため、
存在しないものへの接続は定義しない。
