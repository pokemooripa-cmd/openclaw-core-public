/**
 * Timeline Reader — update chain / version ordering + role-change evidence.
 *
 * For agent role-change queries, injects role-change timeline candidates
 * from decision/constraint memory and agent spec update markers.
 */

import type { MemoryCandidate, MemoryEntityType } from '../types';
import { useStore } from '../../stubs/store';
import { getAgents } from '../../stubs/repository';
import { agentMetaMap } from '../../stubs/agentMeta';
import { AGENT_SPEC_FILES } from '../source-maps';

/* ── Role-change detection ─────────────────────────────────────────────── */

const ROLE_CHANGE_TRIGGER = /最新|変更|role.change|role変更|更新|上書き|latest.role|changed|前は|今は/i;

function isRoleChangeQuery(query: string, entityType: MemoryEntityType): boolean {
  return entityType === 'agent' && ROLE_CHANGE_TRIGGER.test(query);
}

/** Inject role-change timeline candidates for agent queries */
function injectRoleChangeSources(query: string, candidates: MemoryCandidate[]): MemoryCandidate[] {
  const injected = [...candidates];
  const memories = useStore.getState().memoryEntries;
  const agents = getAgents();

  // Find role-related decisions (evidence of role changes)
  const roleDecisions = memories.filter((m) =>
    m.memoryType === 'decision' &&
    (m.title.toLowerCase().includes('role') ||
     m.title.toLowerCase().includes('権限') ||
     m.title.toLowerCase().includes('役割') ||
     m.title.includes('Operating Model') ||
     m.tags.some((t) => t.includes('role') || t.includes('agent'))),
  );

  for (const m of roleDecisions) {
    // Check if not already in candidates
    const exists = injected.some((c) => c.source_ref.includes(m.id));
    if (!exists) {
      injected.push({
        content: `[Role Change Evidence] ${m.title}: ${m.summary.slice(0, 120)}`,
        source_class: 'timeline',
        source_ref: `decision_memory:Memory/decision/${m.id}`,
        authority_level: 'authoritative',
        updated_at: m.date,
        approved: true,
      });
    }
  }

  // Find role-related constraints
  const roleConstraints = memories.filter((m) =>
    m.memoryType === 'constraint' &&
    (m.title.toLowerCase().includes('role') ||
     m.title.toLowerCase().includes('権限') ||
     m.title.toLowerCase().includes('agent')),
  );

  for (const m of roleConstraints) {
    const exists = injected.some((c) => c.source_ref.includes(m.id));
    if (!exists) {
      injected.push({
        content: `[Role Constraint] ${m.title}: ${m.summary.slice(0, 120)}`,
        source_class: 'timeline',
        source_ref: `constraint_memory:Memory/constraint/${m.id}`,
        authority_level: 'authoritative',
        updated_at: m.date,
        approved: true,
      });
    }
  }

  // Inject current ROLE.md as "current version" marker
  for (const [agentId, meta] of Object.entries(agentMetaMap)) {
    const agent = agents.find((a) => a.id === agentId);
    if (!agent) continue;
    const specEntries = AGENT_SPEC_FILES[meta.slug] ?? [];
    const roleSpec = specEntries.find((e) => e.file.toLowerCase().includes('role') || e.file.toLowerCase().includes('identity'));
    if (roleSpec) {
      const exists = injected.some((c) => c.source_ref.includes(roleSpec.file));
      if (!exists) {
        injected.push({
          content: `[Current Role] ${agent.name} (${meta.slug}): ${meta.tierLabel}. Current duties: ${meta.primaryDuties.slice(0, 2).join('; ')}`,
          source_class: 'governance',
          source_ref: `repo_doc:${roleSpec.file}`,
          authority_level: 'authoritative',
          authority_tier: roleSpec.tier,
          updated_at: agent.lastHeartbeatAt,
          approved: true,
        });
      }
    }
  }

  return injected;
}

/* ── Supersession annotation ───────────────────────────────────────────── */

export function annotateTimeline(candidates: MemoryCandidate[]): MemoryCandidate[] {
  if (candidates.length <= 1) return candidates;

  const groups = new Map<string, MemoryCandidate[]>();
  for (const c of candidates) {
    const key = c.source_ref.split('/')[0].trim();
    const existing = groups.get(key) ?? [];
    existing.push(c);
    groups.set(key, existing);
  }

  const annotated: MemoryCandidate[] = [];

  for (const [, group] of groups) {
    if (group.length <= 1) {
      annotated.push(...group);
      continue;
    }

    const sorted = [...group].sort((a, b) =>
      new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
    );

    for (let i = 0; i < sorted.length; i++) {
      if (i === 0) {
        annotated.push(sorted[i]);
      } else {
        annotated.push({ ...sorted[i], superseded_by: sorted[0].source_ref });
      }
    }
  }

  return annotated;
}

export function filterSuperseded(candidates: MemoryCandidate[]): MemoryCandidate[] {
  return candidates.filter((c) => !c.superseded_by);
}

/**
 * Read timeline — annotate + optionally inject role-change sources.
 */
export function readTimeline(
  candidates: MemoryCandidate[],
  query = '',
  entityType: MemoryEntityType = 'unknown',
): {
  annotated: MemoryCandidate[];
  superseded: MemoryCandidate[];
  latest: MemoryCandidate[];
} {
  // Inject role-change sources if applicable
  let enriched = candidates;
  if (isRoleChangeQuery(query, entityType)) {
    enriched = injectRoleChangeSources(query, candidates);
  }

  const annotated = annotateTimeline(enriched);
  const superseded = annotated.filter((c) => c.superseded_by);
  const latest = annotated.filter((c) => !c.superseded_by);

  return { annotated, superseded, latest };
}
