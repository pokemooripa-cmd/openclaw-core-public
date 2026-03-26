/**
 * Query Classifier — keyword-set + correction-rule based classification.
 *
 * Returns both queryType (state/governance/timeline/mixed/unknown)
 * and entityType (task/approval/agent/pipeline/...).
 */

import type { QueryType, MemoryEntityType, QueryClassification } from './types';

/* ══════════════════════════════════════════════════════════════════════════
   QUERY TYPE — intent vocabulary sets
   ══════════════════════════════════════════════════════════════════════════ */

const STATE_WORDS = [
  '状態', '現在', '今', '今の', '現況', '稼働', '動作', '動いてる', '動いている',
  '接続', '停滞', 'pending', '承認待ち', '未承認', 'backlog', 'in progress',
  'active', 'status', 'state', 'current', 'running', 'blocked', 'stalled',
  'progress', 'dashboard', 'kpi', 'ダッシュボード', '件数', '何が止まって',
  '何が詰まって', '実行中', '停止', '異常', 'health', 'healthy',
];

const GOVERNANCE_WORDS = [
  '定義', '役割', '権限', '正式', '正本', 'ssot', 'ルール', '規則', '方針',
  '責務', 'authority', 'governance', 'policy', 'role', 'spec', '仕様',
  '承認済み', 'ポリシー', '制約', '契約', 'constitution', 'authoritative',
  'definition', 'responsibility', 'source of truth',
];

const TIMELINE_WORDS = [
  '最新', '更新', '変更', '上書き', '差分', 'いつから', 'いつ', '旧', '新',
  'supersede', 'superseded', 'effective', 'version', '履歴', '前回', '最後',
  'latest', 'newest', 'updated', 'changed', 'when last', 'history', 'old', 'new',
];

/* ── Correction rules: these phrases FORCE a specific queryType ────────── */

const STATE_FORCE: RegExp[] = [
  /承認待ち/,
  /未承認/,
  /接続状態/,
  /稼働状況/,
  /停滞状況/,
  /backlog/i,
  /active\s*tasks/i,
  /open\s*approvals/i,
  /pending/i,
  /今の/,
  /現在の/,
];

const GOVERNANCE_FORCE: RegExp[] = [
  /権限/,
  /役割/,
  /正式定義/,
  /正式な/,
  /正式ですか/,
  /ssot/i,
  /authority/i,
  /role\s*spec/i,
  /policy/i,
  /governance/i,
  /の定義/,
  /とは$/,
  /ルール$/,
  /できますか/,
  /最終承認/,
];

const TIMELINE_FORCE: RegExp[] = [
  /最新定義/,
  /いつ更新/,
  /何が上書き/,
  /差分/,
  /old.new/i,
  /superseded/i,
  /effective\s*from/i,
  /最新の変更/,
];

/* ── queryType classification ──────────────────────────────────────────── */

function wordHitCount(query: string, words: string[]): number {
  const q = query.toLowerCase();
  return words.reduce((count, w) => count + (q.includes(w.toLowerCase()) ? 1 : 0), 0);
}

function forceMatch(query: string, patterns: RegExp[]): boolean {
  return patterns.some((p) => p.test(query));
}

function classifyQueryType(query: string): QueryType {
  // Step 3: correction rules first (override keyword counting)
  if (forceMatch(query, GOVERNANCE_FORCE)) {
    // Check if timeline also forced (e.g. "最新定義")
    if (forceMatch(query, TIMELINE_FORCE)) return 'mixed';
    // Check if state also forced (e.g. "承認待ちの定義" — unlikely but safe)
    if (forceMatch(query, STATE_FORCE)) return 'mixed';
    return 'governance';
  }
  if (forceMatch(query, TIMELINE_FORCE)) {
    if (forceMatch(query, STATE_FORCE)) return 'mixed';
    return 'timeline';
  }
  if (forceMatch(query, STATE_FORCE)) return 'state';

  // Step 1-2: keyword hit counting
  const s = wordHitCount(query, STATE_WORDS);
  const g = wordHitCount(query, GOVERNANCE_WORDS);
  const t = wordHitCount(query, TIMELINE_WORDS);
  const max = Math.max(s, g, t);
  if (max === 0) return 'unknown';

  const hits = [s > 0, g > 0, t > 0].filter(Boolean).length;
  if (hits >= 2) return 'mixed';

  if (s === max) return 'state';
  if (g === max) return 'governance';
  return 'timeline';
}

/* ══════════════════════════════════════════════════════════════════════════
   ENTITY TYPE — priority-ordered pattern matching
   ══════════════════════════════════════════════════════════════════════════ */

/** Ordered by priority: earlier entries win when scores tie. */
const ENTITY_RULES: [MemoryEntityType, RegExp[]][] = [
  ['integration', [
    /integrat/i, /接続/, /notion接続/, /telegram接続/, /api接続/, /webhook/i,
    /system.*health/i, /システム.*健全/,
  ]],
  ['pipeline', [
    /pipeline/i, /パイプライン/, /flow/i, /フロー/, /stage/i,
    /collector/i, /detector/i, /engine/i, /signal.*collect/i, /notify/i,
    /sync/i, /review.*pipeline/i, /投稿.*ライン/,
  ]],
  ['approval', [
    /approv/i, /承認/, /承認待ち/, /approve/i, /approved/i, /差し戻し/,
    /pending.approval/i, /president.*判断/i, /却下/,
  ]],
  ['agent', [
    /agent/i, /エージェント/, /リンク/, /\blink\b/i, /ボス/, /\bboss\b/i,
    /ワーカー/, /worker/i, /プレジデント/, /president/i, /builder/i,
    /reviewer/i, /influencer/i, /インフルエンサー/, /cfo/i,
    /デバッグ教授/, /構造戦略官/, /知識/, /記録官/,
  ]],
  ['workspace', [
    /workspace/i, /ワークスペース/, /\bsaas\b/i, /influencer.*workspace/i,
    /x.master/i,
  ]],
  ['project', [
    /project/i, /projects/i, /プロジェクト/,
  ]],
  ['task', [
    /task/i, /tasks/i, /タスク/, /案件/, /提案/, /検知/, /分解待ち/,
    /実行中/, /blocked/i, /停滞/, /to.do/i,
  ]],
  ['dashboard', [
    /dashboard/i, /ダッシュボード/, /\bkpi\b/i, /全体.*状況/,
  ]],
  ['governance', [
    /governance/i, /統治/, /constitution/i, /憲法/, /\bssot\b/i,
    /制約/, /constraint/i, /council/i, /評議/,
  ]],
];

/** Agent name patterns for entity correction */
const AGENT_NAME_PATTERN = /リンク|link|ボス|boss|ワーカー|worker|プレジデント|president|インフルエンサー|influencer|デバッグ教授|reviewer|builder|cfo|構造戦略官|strategist|知識|記録官/i;

function classifyEntityType(query: string): MemoryEntityType {
  let best: MemoryEntityType = 'unknown';
  let bestScore = 0;

  for (const [entity, patterns] of ENTITY_RULES) {
    const score = patterns.reduce((s, p) => s + (p.test(query) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      best = entity;
    }
  }

  // Entity correction: if query contains a specific agent name, prefer 'agent'
  // even if 'approval' or 'task' scored higher due to co-occurring words
  if (best !== 'agent' && AGENT_NAME_PATTERN.test(query)) {
    // Check if the query is asking ABOUT the agent (not just mentioning)
    const aboutAgent = /の権限|の役割|の責務|は.*できる|は.*できますか|は.*しない|は.*しません|の定義|のspec/i.test(query);
    if (aboutAgent) best = 'agent';
  }

  return best;
}

/* ══════════════════════════════════════════════════════════════════════════ */

export function classifyQuery(query: string): QueryClassification {
  return {
    queryType: classifyQueryType(query),
    entityType: classifyEntityType(query),
  };
}
