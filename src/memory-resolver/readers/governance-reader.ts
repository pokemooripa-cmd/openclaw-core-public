/**
 * Governance Reader — extracts authoritative definitions and approved specs.
 *
 * Candidates are produced with authority_tier and then sorted:
 *   tier_1_constitutional > tier_2_role_policy > tier_3_identity_description > tier_4_supplemental
 *   > notion_db > council > decision_memory > constraint_memory
 *
 * repo_doc source_refs are always FILE-LEVEL.
 */

import type { MemoryCandidate, MemoryEntityType, RepoDocAuthorityTier } from '../types';
import { AUTHORITY_TIER_WEIGHT } from '../types';
import { GOVERNANCE_SOURCE_MAP, AGENT_SPEC_FILES, getSourcesForEntity } from '../source-maps';
import { useStore } from '../../stubs/store';
import { getAgents, getProjects } from '../../stubs/repository';
import { agentMetaMap } from '../../stubs/agentMeta';

function queryWords(q: string): string[] {
  return q.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
}

function matchesQuery(text: string, words: string[]): boolean {
  if (words.length === 0) return true;
  const lower = text.toLowerCase();
  return words.some((w) => lower.includes(w));
}

/** Bidirectional substring match — checks if query contains the text or text contains query words */
function fuzzyMatch(query: string, text: string): boolean {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  // query contains text (e.g. query="LINKの権限" contains "link")
  if (q.includes(t)) return true;
  // text contains any query word
  const words = queryWords(query);
  return words.some((w) => t.includes(w));
}

/** Sort weight: authority tier → source kind → priority */
function candidateSortKey(c: MemoryCandidate, srcPriority: number): number {
  // Authority tier: 0 (tier_1) to 30 (tier_4), or 40 for non-repo_doc
  const tierWeight = c.authority_tier ? AUTHORITY_TIER_WEIGHT[c.authority_tier] : 40;
  // Source kind ordering: repo_doc < notion_db < council < decision < constraint
  const kindWeight = c.source_ref.startsWith('repo_doc:') ? 0
    : c.source_ref.startsWith('notion_db:') ? 50
    : c.source_ref.startsWith('council_record:') ? 60
    : c.source_ref.startsWith('decision_memory:') ? 70
    : c.source_ref.startsWith('constraint_memory:') ? 80
    : 90;
  return tierWeight * 100 + kindWeight + srcPriority;
}

export function readGovernance(query: string, entityType: MemoryEntityType): MemoryCandidate[] {
  const sources = getSourcesForEntity(GOVERNANCE_SOURCE_MAP, entityType);
  const candidates: MemoryCandidate[] = [];
  const words = queryWords(query);

  for (const src of sources) {

    // ── Decision Memory ──
    if (src.kind === 'decision_memory') {
      const memories = useStore.getState().memoryEntries.filter((m) => m.memoryType === 'decision');
      for (const m of memories) {
        if (!matchesQuery(m.title, words) && !matchesQuery(m.summary, words) && !matchesQuery(m.content, words)) continue;
        candidates.push({
          content: `[Decision] ${m.title}: ${m.summary}`,
          source_class: 'governance', source_ref: `decision_memory:Memory/decision/${m.id}`,
          authority_level: 'authoritative', updated_at: m.date, approved: true,
        });
      }
      continue;
    }

    // ── Constraint Memory ──
    if (src.kind === 'constraint_memory') {
      const memories = useStore.getState().memoryEntries.filter((m) => m.memoryType === 'constraint');
      for (const m of memories) {
        if (!matchesQuery(m.title, words) && !matchesQuery(m.summary, words) && !matchesQuery(m.content, words)) continue;
        candidates.push({
          content: `[Constraint] ${m.title}: ${m.summary}`,
          source_class: 'governance', source_ref: `constraint_memory:Memory/constraint/${m.id}`,
          authority_level: 'authoritative', updated_at: m.date, approved: true,
        });
      }
      continue;
    }

    // ── Council Decisions ──
    if (src.kind === 'council_record') {
      const decided = useStore.getState().councilEntries.filter((c) => c.status === 'decided' || c.status === 'dispatched');
      for (const c of decided) {
        if (!matchesQuery(c.title, words) && !matchesQuery(c.summary, words)) continue;
        candidates.push({
          content: `[Council Decision] ${c.title}: result=${c.decisionResult}, scope=${c.decisionScope}. ${c.reason.slice(0, 100)}`,
          source_class: 'governance', source_ref: `council_record:Council/${c.id}`,
          authority_level: 'authoritative', updated_at: c.decidedAt || c.updatedAt,
          approved: true, approved_by: c.decidedByAgentId, approved_at: c.decidedAt,
        });
      }
      continue;
    }

    // ── Notion DB (approved-only) ──
    if (src.kind === 'notion_db') {
      const tasks = useStore.getState().tasks;
      const approved = tasks.filter((t) =>
        (t.status === 'approved' || t.status === 'done') && t.approvedByAgentId &&
        (matchesQuery(t.title, words) || matchesQuery(t.proposalReason, words)),
      );
      for (const t of approved) {
        candidates.push({
          content: `[Approved Record] ${t.title}: approved by ${t.approvedByAgentId}, impact=${t.impactScope}. ${t.proposalReason.slice(0, 100)}`,
          source_class: 'governance', source_ref: `notion_db:Approvals/${t.id}`,
          authority_level: 'authoritative', updated_at: t.updatedAt,
          approved: true, approved_by: t.approvedByAgentId,
        });
      }
      continue;
    }

    // ── Repo doc: Tier 1 constitutional docs (always emit when in source map) ──
    if (src.kind === 'repo_doc' && src.authorityTier === 'tier_1_constitutional') {
      const docPath = src.pathOrId.replace('repo_doc:', '');
      // Emit constitutional doc as candidate if query touches authority/governance
      if (/承認|authority|権限|できる|できますか|最終|constitution|protocol|governance|統治/i.test(query) || entityType === 'governance') {
        candidates.push({
          content: `[Constitutional] ${src.label}: authoritative governance document`,
          source_class: 'governance', source_ref: `repo_doc:${docPath}`,
          authority_level: 'authoritative', authority_tier: 'tier_1_constitutional',
          updated_at: new Date().toISOString(), approved: true,
        });
      }
    }

    // ── Repo doc: Agent definitions with per-file authority tier ──
    if (src.kind === 'repo_doc' && (entityType === 'agent' || entityType === 'governance' || entityType === 'unknown')) {
      const agents = getAgents();
      for (const [agentId, meta] of Object.entries(agentMetaMap)) {
        const agent = agents.find((a) => a.id === agentId);
        if (!agent) continue;
        // Use fuzzyMatch for agent names (handles "LINKの権限" matching "link" / "リンク")
        if (!fuzzyMatch(query, agent.name) && !fuzzyMatch(query, meta.slug) && !matchesQuery(meta.department, words)) continue;

        const specEntries = AGENT_SPEC_FILES[meta.slug] ?? [];
        // Primary candidate from highest-tier spec file
        const primary = specEntries[0];
        if (primary) {
          candidates.push({
            content: `[Agent Definition] ${agent.name} (${meta.slug}): ${meta.tierLabel}, department=${meta.department}. Duties: ${meta.primaryDuties.slice(0, 3).join('; ')}. Non-duties: ${meta.nonDuties.slice(0, 2).join('; ')}. Reports to: ${meta.reportsTo}.`,
            source_class: 'governance', source_ref: `repo_doc:${primary.file}`,
            authority_level: primary.tier === 'tier_1_constitutional' ? 'authoritative' : 'operational',
            authority_tier: primary.tier,
            updated_at: agent.lastHeartbeatAt, approved: true,
          });
        }

        // Supplementary spec files (lower tiers)
        for (const entry of specEntries.slice(1, 3)) {
          candidates.push({
            content: `[Agent Spec] ${agent.name} — ${entry.file.split('/').pop()}`,
            source_class: 'governance', source_ref: `repo_doc:${entry.file}`,
            authority_level: 'supplementary',
            authority_tier: entry.tier,
            updated_at: agent.lastHeartbeatAt, approved: true,
          });
        }
      }
    }

    // ── Repo doc: Project/Pipeline definitions ──
    if (src.kind === 'repo_doc' && (entityType === 'project' || entityType === 'pipeline' || entityType === 'unknown')) {
      const projects = getProjects();
      const docPath = src.pathOrId.replace('repo_doc:', '');
      // Broad match: emit spec candidate if query has project-definition intent
      const projectIntent = /project|projects|プロジェクト|定義|正式定義|ライン|structure|構造/i.test(query);
      if (projectIntent && src.authorityTier === 'tier_1_constitutional') {
        // Always emit the spec doc itself as a candidate
        candidates.push({
          content: `[Project Spec] ${src.label}: Projects are continuous execution lines (not single tasks). Each bundles multiple tasks, agents, and ongoing operations.`,
          source_class: 'governance', source_ref: `repo_doc:${docPath}`,
          authority_level: 'authoritative',
          authority_tier: 'tier_1_constitutional',
          updated_at: new Date().toISOString(), approved: true,
        });
      }
      // Also emit individual project definitions
      for (const p of projects) {
        if (!projectIntent && !matchesQuery(p.name, words) && !matchesQuery(p.description, words)) continue;
        candidates.push({
          content: `[Project Definition] ${p.name}: status=${p.status}, health=${p.health}, owner=${p.owner}. ${p.description.slice(0, 120)}`,
          source_class: 'governance', source_ref: `repo_doc:${docPath}`,
          authority_level: src.authorityTier === 'tier_1_constitutional' ? 'authoritative' : 'operational',
          authority_tier: src.authorityTier,
          updated_at: p.updatedAt, approved: true,
        });
      }
    }

    // ── Repo doc: generic (governance, approval, workspace, etc) ──
    if (src.kind === 'repo_doc' && entityType !== 'agent' && entityType !== 'project' && entityType !== 'pipeline') {
      if (matchesQuery(src.label, words) || matchesQuery(src.pathOrId, words)) {
        candidates.push({
          content: `[Governance Doc] ${src.label}`,
          source_class: 'governance', source_ref: src.pathOrId,
          authority_level: src.authorityTier === 'tier_1_constitutional' ? 'authoritative' : src.authorityTier === 'tier_2_role_policy' ? 'operational' : 'supplementary',
          authority_tier: src.authorityTier,
          updated_at: new Date().toISOString(), approved: true,
        });
      }
    }
  }

  // Fallback
  if (candidates.length === 0) {
    const fallback = getSourcesForEntity(GOVERNANCE_SOURCE_MAP, 'unknown');
    for (const src of fallback) {
      if (src.kind === 'decision_memory') {
        const memories = useStore.getState().memoryEntries.filter((m) => m.memoryType === 'decision');
        for (const m of memories.slice(0, 3)) {
          candidates.push({
            content: `[Decision] ${m.title}: ${m.summary}`,
            source_class: 'governance', source_ref: `decision_memory:Memory/decision/${m.id}`,
            authority_level: 'supplementary', updated_at: m.date, approved: true,
          });
        }
      }
    }
  }

  // Sort by authority tier → source kind → priority
  candidates.sort((a, b) => candidateSortKey(a, 0) - candidateSortKey(b, 0));

  return candidates;
}
