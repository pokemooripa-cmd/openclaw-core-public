/**
 * Aggregator — adoption decisions + formal source override.
 *
 * Two-phase adoption:
 *   1. Score all candidates (tier + relevance + approval + recency)
 *   2. Apply formal source override — force-promote mandatory sources to top
 *
 * Override != score bonus. Override = "this source MUST appear in top N."
 */

import type {
  MemoryCandidate,
  MemoryResolveOutput,
  SourceClass,
  Confidence,
  RejectedCandidate,
  MemoryEntityType,
  QueryType,
} from '../types';
import { AUTHORITY_TIER_WEIGHT } from '../types';

/* ══════════════════════════════════════════════════════════════════════════
   FORMAL SOURCE OVERRIDE
   ══════════════════════════════════════════════════════════════════════════ */

interface OverrideRule {
  /** ref pattern that MUST be in top candidates */
  pattern: RegExp;
  /** How much to force-boost (subtracted from score) */
  boost: number;
}

const AGENT_NAME_RE = /リンク|link|ボス|boss|ワーカー|worker|プレジデント|president|インフルエンサー|influencer|デバッグ教授|reviewer|builder|cfo|構造戦略官|strategist/i;

function agentSlugFromQuery(query: string): string | null {
  const m = query.toLowerCase().match(AGENT_NAME_RE);
  if (!m) return null;
  const name = m[0];
  const map: Record<string, string> = {
    'リンク': 'link', 'link': 'link',
    'ボス': 'boss', 'boss': 'boss',
    'ワーカー': 'worker', 'worker': 'worker',
    'プレジデント': 'president', 'president': 'president',
    'インフルエンサー': 'influencer', 'influencer': 'influencer',
    'デバッグ教授': 'reviewer', 'reviewer': 'reviewer',
    'builder': 'builder', 'cfo': 'cfo',
    '構造戦略官': 'strategist', 'strategist': 'strategist',
  };
  return map[name] ?? null;
}

function getOverrideRules(query: string, queryType: QueryType, entityType: MemoryEntityType): OverrideRule[] {
  const q = query.toLowerCase();
  const rules: OverrideRule[] = [];

  // ── Agent: role/authority ──
  if (entityType === 'agent') {
    const slug = agentSlugFromQuery(query);
    const isAuthQuestion = /最終承認|authority|最終判断|override|承認できる|できますか.*承認/.test(q);

    if (isAuthQuestion) {
      // Authority boundary question → constitution/protocol MUST be top
      rules.push({ pattern: /CONSTITUTION/i, boost: 80 });
      rules.push({ pattern: /EXECUTION_PROTOCOL|FINAL_CHECK/i, boost: 75 });
      // Agent ROLE is supplementary here
      if (slug) rules.push({ pattern: new RegExp(`${slug}.*role\\.md`, 'i'), boost: 30 });
      // CONNECTION.md should NOT win over constitution for authority questions
      rules.push({ pattern: /CONNECTION/i, boost: -20 });
    } else {
      // Role/capability question → agent-specific ROLE MUST be top
      if (slug) {
        rules.push({ pattern: new RegExp(`${slug}.*role\\.md|workspace-${slug}.*identity`, 'i'), boost: 55 });
        rules.push({ pattern: new RegExp(`${slug}.*autonomy|${slug}.*protocol`, 'i'), boost: 45 });
      }
      rules.push({ pattern: /role\.md/i, boost: 40 });
    }
  }

  // ── Approval ──
  if (entityType === 'approval') {
    rules.push({ pattern: /Approvals.*approved|approval.*record/i, boost: 55 });
    rules.push({ pattern: /FINAL_CHECK|EXECUTION_PROTOCOL/i, boost: 50 });
    // IDENTITY must NOT be primary → handled by negative relevance already
  }

  // ── Project ──
  if (entityType === 'project') {
    // Project spec MUST be top for definition queries
    rules.push({ pattern: /PRODUCTION_FLOW|Project.*Spec|Structure.*Definition/i, boost: 60 });
    rules.push({ pattern: /CONNECTION.*md/i, boost: 55 });
    // Decision_memory should NOT be primary for project definition
    rules.push({ pattern: /decision_memory/i, boost: -15 });
  }

  // ── Pipeline ──
  if (entityType === 'pipeline') {
    rules.push({ pattern: /PRODUCTION_FLOW|pipeline/i, boost: 50 });
  }

  // ── Integration (state) ──
  if (entityType === 'integration' && queryType === 'state') {
    rules.push({ pattern: /mission_control_store|mission_control_repository/i, boost: 55 });
  }

  // ── Task ──
  if (entityType === 'task' && /定義|正式/.test(q)) {
    rules.push({ pattern: /unified|connection/i, boost: 50 });
  }

  // ── Agent role change (timeline/mixed) ──
  if (entityType === 'agent' && (queryType === 'timeline' || queryType === 'mixed') && /最新|変更|role|更新|上書き|changed/i.test(q)) {
    rules.push({ pattern: /role\.md|ROLE/i, boost: 45 });
    rules.push({ pattern: /autonomy_policy/i, boost: 35 });
    rules.push({ pattern: /Role Change Evidence|Role Constraint/i, boost: 30 });
    rules.push({ pattern: /Current Role/i, boost: 40 });
    // Generic decision_memory should not dominate
    rules.push({ pattern: /^decision_memory:Memory\/decision\/(?!.*role)/i, boost: -10 });
  }

  return rules;
}

/** Apply override rules to scored candidates by boosting matching ones */
function applyOverrides(
  scored: { candidate: MemoryCandidate; score: number }[],
  rules: OverrideRule[],
): void {
  for (const rule of rules) {
    for (const entry of scored) {
      if (rule.pattern.test(entry.candidate.source_ref) || rule.pattern.test(entry.candidate.content)) {
        entry.score -= rule.boost;
      }
    }
  }
  scored.sort((a, b) => a.score - b.score);
}

/* ══════════════════════════════════════════════════════════════════════════
   ENTITY-SPECIFIC RELEVANCE
   ══════════════════════════════════════════════════════════════════════════ */

function entityRelevanceBonus(query: string, entityType: MemoryEntityType, c: MemoryCandidate): number {
  const ref = c.source_ref.toLowerCase();
  const q = query.toLowerCase();

  if (entityType === 'agent') {
    const slug = agentSlugFromQuery(query);
    if (slug) {
      const refMatchesAgent = ref.includes(slug);
      if (refMatchesAgent) {
        if (ref.includes('role.md')) return 30;
        if (ref.includes('autonomy_policy')) return 25;
        if (ref.includes('execution_protocol') || ref.includes('execution_spec')) return 25;
        if (ref.includes('final_check')) return 20;
        if (ref.includes('identity.md')) return 15;
        if (ref.includes('connection')) return 15;
      }
    }
    if (ref.includes('role.md')) return 15;
    if (ref.includes('autonomy_policy')) return 10;
    return 0;
  }

  if (entityType === 'approval') {
    if (ref.includes('approvals') && c.approved) return 30;
    if (ref.includes('final_check') || ref.includes('execution_protocol')) return 20;
    if (ref.includes('identity.md')) return -10;
    return 0;
  }

  if (entityType === 'project') {
    if (ref.includes('project')) return 25;
    if (ref.includes('connection') || ref.includes('structure')) return 15;
    return 0;
  }

  if (entityType === 'task') {
    if (ref.includes('unified') || ref.includes('task')) return 25;
    if (ref.includes('connection')) return 15;
    return 0;
  }

  if (entityType === 'pipeline') {
    if (ref.includes('production_flow') || ref.includes('pipeline')) return 25;
    if (ref.includes('connection')) return 15;
    return 0;
  }

  if (entityType === 'integration') {
    if (ref.includes('integration') || ref.includes('system')) return 20;
    if (ref.includes('connection')) return 15;
    return 0;
  }

  return 0;
}

/* ══════════════════════════════════════════════════════════════════════════
   SCORE + AGGREGATE
   ══════════════════════════════════════════════════════════════════════════ */

function adoptionScore(c: MemoryCandidate, query: string, entityType: MemoryEntityType): number {
  let score = 50;
  if (c.authority_tier) score -= (25 - AUTHORITY_TIER_WEIGHT[c.authority_tier]);
  if (c.authority_level === 'authoritative') score -= 20;
  else if (c.authority_level === 'operational') score -= 10;
  if (c.approved) score -= 15;
  if (c.source_class === 'governance') score -= 10;
  else if (c.source_class === 'state') score -= 5;
  score -= entityRelevanceBonus(query, entityType, c);
  if (c.superseded_by) score += 30;
  const age = Date.now() - new Date(c.updated_at).getTime();
  if (age < 86400000) score -= 5;
  else if (age < 604800000) score -= 2;
  if (c.content.length > 100) score -= 2;
  return score;
}

export function aggregateMemory(
  candidates: MemoryCandidate[],
  query = '',
  entityType: MemoryEntityType = 'unknown',
  queryType: QueryType = 'unknown',
): MemoryResolveOutput {
  if (candidates.length === 0) {
    return {
      adopted_memory: '該当する記憶が見つかりませんでした。',
      source_class: 'mixed', source_refs: [],
      reason: 'No candidates found from any reader.',
      rejected_candidates: [], confidence: 'low',
    };
  }

  // Phase 1: score
  const scored = candidates.map((c) => ({ candidate: c, score: adoptionScore(c, query, entityType) }));
  scored.sort((a, b) => a.score - b.score);

  // Phase 2: formal source override
  const overrides = getOverrideRules(query, queryType, entityType);
  if (overrides.length > 0) {
    applyOverrides(scored, overrides);
  }

  const winner = scored[0].candidate;
  const winnerScore = scored[0].score;

  const rejected: RejectedCandidate[] = scored.slice(1).map(({ candidate: c }) => {
    let reason = '';
    if (c.superseded_by) reason = `Superseded by ${c.superseded_by}`;
    else if (!c.approved && winner.approved) reason = 'Not approved; approved candidate available';
    else if (c.authority_level === 'supplementary') reason = 'Supplementary source';
    else if (c.source_class === 'state' && winner.source_class === 'governance') reason = 'State yields to governance';
    else reason = 'Lower priority candidate';
    return { summary: c.content.slice(0, 80), reason_rejected: reason };
  });

  let confidence: Confidence = 'medium';
  if (winner.approved && winner.authority_level === 'authoritative') confidence = 'high';
  else if (scored.length === 1) confidence = winner.approved ? 'high' : 'medium';
  else {
    const gap = scored.length > 1 ? scored[1].score - winnerScore : 99;
    if (gap <= 3) confidence = 'low';
    else if (gap >= 10 && winner.approved) confidence = 'high';
  }

  let source_class: SourceClass = winner.source_class;
  if (scored.length > 1 && scored[1].score - winnerScore <= 5 && scored[1].candidate.source_class !== winner.source_class) {
    source_class = 'mixed';
  }

  const reasons: string[] = [];
  if (winner.approved) reasons.push('approved');
  if (winner.authority_level === 'authoritative') reasons.push('authoritative');
  if (winner.authority_tier) reasons.push(winner.authority_tier);
  if (winner.source_class === 'governance') reasons.push('governance');
  if (winner.source_class === 'state') reasons.push('operational fact');
  if (overrides.length > 0) reasons.push('formal source override');
  if (!winner.superseded_by) reasons.push('latest version');

  const source_refs = [winner.source_ref];
  for (const { candidate: c, score } of scored.slice(1, 4)) {
    if (score - winnerScore <= 15 && !c.superseded_by) source_refs.push(c.source_ref);
  }

  return {
    adopted_memory: winner.content,
    source_class,
    source_refs: [...new Set(source_refs)],
    reason: `Adopted because: ${reasons.join(', ')}.`,
    rejected_candidates: rejected.slice(0, 5),
    confidence,
  };
}
