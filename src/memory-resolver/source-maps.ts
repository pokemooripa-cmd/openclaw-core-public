/**
 * Source Maps — fixed reference tables with authority tiers.
 * All repo_doc entries have authorityTier assigned.
 * Priority within an entity respects tier ordering:
 *   tier_1 > tier_2 > tier_3 > tier_4 > memory sources
 */

import type { ReaderSourceMap, MemorySourceRef } from './types';

/* ══════════════════════════════════════════════════════════════════════════
   STATE SOURCE MAP (unchanged — state has no authority tier concern)
   ══════════════════════════════════════════════════════════════════════════ */

export const STATE_SOURCE_MAP: ReaderSourceMap = {
  task: [
    { kind: 'mission_control_store', label: 'MC Task Store', pathOrId: 'mission_control_store:src/data/store.ts#tasks', priority: 1 },
    { kind: 'mission_control_repository', label: 'MC Tasks Repository', pathOrId: 'mission_control_repository:src/data/repository.ts#tasks', priority: 2 },
    { kind: 'notion_db', label: 'Notion Unified Tasks', pathOrId: 'notion_db:Unified Tasks', priority: 3 },
  ],
  approval: [
    { kind: 'mission_control_store', label: 'MC Approvals Store', pathOrId: 'mission_control_store:src/data/store.ts#tasks[pending_approval]', priority: 1 },
    { kind: 'mission_control_repository', label: 'MC Approvals Repository', pathOrId: 'mission_control_repository:src/data/repository.ts#approvals', priority: 2 },
    { kind: 'notion_db', label: 'Notion Approvals', pathOrId: 'notion_db:Approvals', priority: 3 },
  ],
  project: [
    { kind: 'mission_control_repository', label: 'MC Projects Repository', pathOrId: 'mission_control_repository:src/data/repository.ts#projects', priority: 1 },
    { kind: 'notion_db', label: 'Notion Projects', pathOrId: 'notion_db:Projects', priority: 2 },
  ],
  agent: [
    { kind: 'mission_control_repository', label: 'MC Agents Repository', pathOrId: 'mission_control_repository:src/data/repository.ts#agents', priority: 1 },
    { kind: 'notion_db', label: 'Notion Agents', pathOrId: 'notion_db:Agents', priority: 2 },
  ],
  workspace: [
    { kind: 'mission_control_repository', label: 'MC Projects Repository', pathOrId: 'mission_control_repository:src/data/repository.ts#projects', priority: 1 },
    { kind: 'notion_db', label: 'Notion Unified Tasks', pathOrId: 'notion_db:Unified Tasks', priority: 2 },
  ],
  pipeline: [
    { kind: 'mission_control_repository', label: 'MC Pipeline Repository', pathOrId: 'mission_control_repository:src/data/repository.ts#pipelines', priority: 1 },
  ],
  integration: [
    { kind: 'mission_control_repository', label: 'MC Integrations Repository', pathOrId: 'mission_control_repository:src/data/repository.ts#integrations', priority: 1 },
  ],
  dashboard: [
    { kind: 'mission_control_store', label: 'MC Dashboard Store', pathOrId: 'mission_control_store:src/data/store.ts', priority: 1 },
    { kind: 'mission_control_repository', label: 'MC Dashboard Repository', pathOrId: 'mission_control_repository:src/data/repository.ts#dashboard', priority: 2 },
  ],
  governance: [
    { kind: 'mission_control_store', label: 'MC Approvals Store', pathOrId: 'mission_control_store:src/data/store.ts#tasks[approved]', priority: 1 },
    { kind: 'notion_db', label: 'Notion Approvals', pathOrId: 'notion_db:Approvals', priority: 2 },
  ],
  unknown: [
    { kind: 'mission_control_store', label: 'MC Store', pathOrId: 'mission_control_store:src/data/store.ts', priority: 1 },
    { kind: 'mission_control_repository', label: 'MC Repository', pathOrId: 'mission_control_repository:src/data/repository.ts', priority: 2 },
    { kind: 'notion_db', label: 'Notion Unified Tasks', pathOrId: 'notion_db:Unified Tasks', priority: 3 },
  ],
};

/* ══════════════════════════════════════════════════════════════════════════
   GOVERNANCE SOURCE MAP — authority-tier-ordered
   Ordering: tier_1 repo_doc → tier_2 repo_doc → tier_3 repo_doc →
             notion_db → council → decision_memory → constraint_memory
   ══════════════════════════════════════════════════════════════════════════ */

export const GOVERNANCE_SOURCE_MAP: ReaderSourceMap = {
  task: [
    // Tier 1
    { kind: 'repo_doc', label: 'LINK Connection Spec', pathOrId: 'repo_doc:workspace-link/MISSION_CONTROL_CONNECTION.md', priority: 1, authorityTier: 'tier_1_constitutional' },
    { kind: 'repo_doc', label: 'Unified Tasks Rules', pathOrId: 'repo_doc:Notion/Mission Control Hub#Unified Tasks運用ルール', priority: 2, authorityTier: 'tier_1_constitutional' },
    // Memory
    { kind: 'decision_memory', label: 'Decision Memory', pathOrId: 'decision_memory:Memory/decision records', priority: 10 },
    { kind: 'constraint_memory', label: 'Constraint Memory', pathOrId: 'constraint_memory:Memory/constraint records', priority: 11 },
  ],
  approval: [
    // Tier 1
    { kind: 'repo_doc', label: 'PRESIDENT FINAL CHECK', pathOrId: 'repo_doc:workspace-president/PRESIDENT_FINAL_CHECK.md', priority: 1, authorityTier: 'tier_1_constitutional' },
    { kind: 'repo_doc', label: 'BOSS EXECUTION PROTOCOL', pathOrId: 'repo_doc:workspace-boss/BOSS_EXECUTION_PROTOCOL.md', priority: 2, authorityTier: 'tier_1_constitutional' },
    // Tier 3
    { kind: 'repo_doc', label: 'PRESIDENT IDENTITY', pathOrId: 'repo_doc:workspace-president/IDENTITY.md', priority: 5, authorityTier: 'tier_3_identity_description' },
    // Notion
    { kind: 'notion_db', label: 'Notion Approvals (approved only)', pathOrId: 'notion_db:Approvals[approved]', priority: 8 },
    // Memory
    { kind: 'decision_memory', label: 'Decision Memory', pathOrId: 'decision_memory:Memory/decision records', priority: 10 },
  ],
  project: [
    // Tier 1 — project structural spec (highest authority for project entity)
    { kind: 'repo_doc', label: 'Projects Redesign Spec', pathOrId: 'repo_doc:workspace-link/PRODUCTION_FLOW.md', priority: 1, authorityTier: 'tier_1_constitutional' },
    { kind: 'repo_doc', label: 'MC Structure Definition', pathOrId: 'repo_doc:workspace-link/MISSION_CONTROL_CONNECTION.md', priority: 2, authorityTier: 'tier_1_constitutional' },
    // Tier 2 — project governance rules
    { kind: 'repo_doc', label: 'Unified Tasks Rules', pathOrId: 'repo_doc:Notion/Mission Control Hub#Unified Tasks運用ルール', priority: 4, authorityTier: 'tier_2_role_policy' },
    { kind: 'repo_doc', label: 'LINK README', pathOrId: 'repo_doc:workspace-link/README.md', priority: 5, authorityTier: 'tier_2_role_policy' },
    // Notion (approved only)
    { kind: 'notion_db', label: 'Notion Approvals (project approved)', pathOrId: 'notion_db:Approvals[approved]', priority: 8 },
    // Memory (supplementary)
    { kind: 'decision_memory', label: 'Decision Memory', pathOrId: 'decision_memory:Memory/project decision records', priority: 15 },
  ],
  agent: [
    // Tier 1 — constitutional/spec docs first
    { kind: 'repo_doc', label: 'SYSTEM CONSTITUTION', pathOrId: 'repo_doc:SYSTEM_CONSTITUTION.md', priority: 1, authorityTier: 'tier_1_constitutional' },
    { kind: 'repo_doc', label: 'BOSS EXECUTION PROTOCOL', pathOrId: 'repo_doc:workspace-boss/BOSS_EXECUTION_PROTOCOL.md', priority: 2, authorityTier: 'tier_1_constitutional' },
    { kind: 'repo_doc', label: 'PRESIDENT FINAL CHECK', pathOrId: 'repo_doc:workspace-president/PRESIDENT_FINAL_CHECK.md', priority: 3, authorityTier: 'tier_1_constitutional' },
    // Tier 2 — role/policy (resolved per-agent by reader)
    { kind: 'repo_doc', label: 'Agent ROLE', pathOrId: 'repo_doc:agent/ROLE.md', priority: 4, authorityTier: 'tier_2_role_policy' },
    // Tier 3 — identity/description (resolved per-agent by reader)
    { kind: 'repo_doc', label: 'Agent IDENTITY', pathOrId: 'repo_doc:agent/IDENTITY.md', priority: 6, authorityTier: 'tier_3_identity_description' },
    { kind: 'repo_doc', label: 'Agent AGENTS', pathOrId: 'repo_doc:agent/AGENTS.md', priority: 7, authorityTier: 'tier_3_identity_description' },
    { kind: 'repo_doc', label: 'ORCHESTRATOR HR', pathOrId: 'repo_doc:ORCHESTRATOR_HR.md', priority: 8, authorityTier: 'tier_3_identity_description' },
    // Memory (below all repo_doc)
    { kind: 'decision_memory', label: 'Decision Memory', pathOrId: 'decision_memory:Memory/agent decision records', priority: 20 },
    { kind: 'constraint_memory', label: 'Constraint Memory', pathOrId: 'constraint_memory:Memory/constraint records', priority: 21 },
  ],
  workspace: [
    // Tier 1
    { kind: 'repo_doc', label: 'LINK Connection Spec', pathOrId: 'repo_doc:workspace-link/MISSION_CONTROL_CONNECTION.md', priority: 1, authorityTier: 'tier_1_constitutional' },
    // Tier 2
    { kind: 'repo_doc', label: 'LINK README', pathOrId: 'repo_doc:workspace-link/README.md', priority: 3, authorityTier: 'tier_2_role_policy' },
    // Memory
    { kind: 'decision_memory', label: 'Decision Memory', pathOrId: 'decision_memory:Memory/workspace decision records', priority: 10 },
  ],
  pipeline: [
    // Tier 1
    { kind: 'repo_doc', label: 'Production Flow', pathOrId: 'repo_doc:workspace-link/PRODUCTION_FLOW.md', priority: 1, authorityTier: 'tier_1_constitutional' },
    { kind: 'repo_doc', label: 'LINK Connection Spec', pathOrId: 'repo_doc:workspace-link/MISSION_CONTROL_CONNECTION.md', priority: 2, authorityTier: 'tier_1_constitutional' },
    // Memory
    { kind: 'decision_memory', label: 'Decision Memory', pathOrId: 'decision_memory:Memory/pipeline decision records', priority: 10 },
  ],
  integration: [
    // Tier 2
    { kind: 'repo_doc', label: 'LINK USER', pathOrId: 'repo_doc:workspace-link/USER.md', priority: 3, authorityTier: 'tier_2_role_policy' },
    { kind: 'repo_doc', label: 'LINK Connection Spec', pathOrId: 'repo_doc:workspace-link/MISSION_CONTROL_CONNECTION.md', priority: 4, authorityTier: 'tier_1_constitutional' },
  ],
  dashboard: [
    // Tier 1
    { kind: 'repo_doc', label: 'LINK Connection Spec', pathOrId: 'repo_doc:workspace-link/MISSION_CONTROL_CONNECTION.md', priority: 1, authorityTier: 'tier_1_constitutional' },
  ],
  governance: [
    // Tier 1
    { kind: 'repo_doc', label: 'SYSTEM CONSTITUTION', pathOrId: 'repo_doc:SYSTEM_CONSTITUTION.md', priority: 1, authorityTier: 'tier_1_constitutional' },
    { kind: 'repo_doc', label: 'PRESIDENT FINAL CHECK', pathOrId: 'repo_doc:workspace-president/PRESIDENT_FINAL_CHECK.md', priority: 2, authorityTier: 'tier_1_constitutional' },
    { kind: 'repo_doc', label: 'BOSS EXECUTION PROTOCOL', pathOrId: 'repo_doc:workspace-boss/BOSS_EXECUTION_PROTOCOL.md', priority: 3, authorityTier: 'tier_1_constitutional' },
    { kind: 'repo_doc', label: 'REGISTRY POLICY', pathOrId: 'repo_doc:registry/REGISTRY_POLICY.md', priority: 4, authorityTier: 'tier_1_constitutional' },
    // Tier 3
    { kind: 'repo_doc', label: 'ORCHESTRATOR HR', pathOrId: 'repo_doc:ORCHESTRATOR_HR.md', priority: 7, authorityTier: 'tier_3_identity_description' },
    { kind: 'repo_doc', label: 'PRESIDENT IDENTITY', pathOrId: 'repo_doc:workspace-president/IDENTITY.md', priority: 8, authorityTier: 'tier_3_identity_description' },
    // Council + Memory (always after repo_doc)
    { kind: 'council_record', label: 'Council Decisions', pathOrId: 'council_record:Council decisions', priority: 15 },
    { kind: 'decision_memory', label: 'Decision Memory', pathOrId: 'decision_memory:Memory/decision records', priority: 20 },
    { kind: 'constraint_memory', label: 'Constraint Memory', pathOrId: 'constraint_memory:Memory/constraint records', priority: 21 },
  ],
  unknown: [
    { kind: 'decision_memory', label: 'Decision Memory', pathOrId: 'decision_memory:Memory/decision records', priority: 1 },
    { kind: 'constraint_memory', label: 'Constraint Memory', pathOrId: 'constraint_memory:Memory/constraint records', priority: 2 },
  ],
};

/* ── Agent spec files — ordered by authority tier ──────────────────────── */

export interface AgentSpecEntry {
  file: string;
  tier: import('./types').RepoDocAuthorityTier;
}

export const AGENT_SPEC_FILES: Record<string, AgentSpecEntry[]> = {
  boss: [
    { file: 'workspace-boss/BOSS_EXECUTION_PROTOCOL.md', tier: 'tier_1_constitutional' },
    { file: 'workspace-boss/BOSS_COMPLETE_EXECUTION_SPEC.md', tier: 'tier_1_constitutional' },
    { file: 'workspace-boss/IDENTITY.md', tier: 'tier_3_identity_description' },
    { file: 'workspace-boss/SOUL.md', tier: 'tier_4_supplemental' },
    { file: 'workspace-boss/AGENTS.md', tier: 'tier_3_identity_description' },
  ],
  president: [
    { file: 'workspace-president/PRESIDENT_FINAL_CHECK.md', tier: 'tier_1_constitutional' },
    { file: 'workspace-president/IDENTITY.md', tier: 'tier_3_identity_description' },
    { file: 'workspace-president/SOUL.md', tier: 'tier_4_supplemental' },
    { file: 'workspace-president/AGENTS.md', tier: 'tier_3_identity_description' },
  ],
  link: [
    { file: 'workspace-link/MISSION_CONTROL_CONNECTION.md', tier: 'tier_1_constitutional' },
    { file: 'workspace-link/PRODUCTION_FLOW.md', tier: 'tier_1_constitutional' },
    { file: 'workspace-link/IDENTITY.md', tier: 'tier_3_identity_description' },
    { file: 'workspace-link/AGENTS.md', tier: 'tier_3_identity_description' },
    { file: 'workspace-link/SOUL.md', tier: 'tier_4_supplemental' },
  ],
  worker: [
    { file: 'workspace-worker/IDENTITY.md', tier: 'tier_3_identity_description' },
    { file: 'workspace-worker/SOUL.md', tier: 'tier_4_supplemental' },
    { file: 'workspace-worker/AGENTS.md', tier: 'tier_3_identity_description' },
  ],
  reviewer: [
    { file: 'workspace-reviewer/IDENTITY.md', tier: 'tier_3_identity_description' },
    { file: 'workspace-reviewer/SOUL.md', tier: 'tier_4_supplemental' },
    { file: 'workspace-reviewer/AGENTS.md', tier: 'tier_3_identity_description' },
  ],
  strategist:                ['workspace-strategist/IDENTITY.md', 'workspace-strategist/SOUL.md'].map((f) => ({ file: f, tier: 'tier_3_identity_description' as const })),
  influencer:                [{ file: 'content_engine/company/agents/INFLUENCER/ROLE.md', tier: 'tier_2_role_policy' }],
  knowledge_atom_extractor:  [{ file: 'content_engine/company/agents/KNOWLEDGE_ATOM_EXTRACTOR/ROLE.md', tier: 'tier_2_role_policy' }],
  knowledge_graph_builder:   [{ file: 'content_engine/company/agents/KNOWLEDGE_GRAPH_BUILDER/ROLE.md', tier: 'tier_2_role_policy' }],
  knowledge_synthesis_agent: [{ file: 'content_engine/company/agents/KNOWLEDGE_SYNTHESIS_AGENT/ROLE.md', tier: 'tier_2_role_policy' }],
  cfo:                       [{ file: 'content_engine/company/agents/CFO/ROLE.md', tier: 'tier_2_role_policy' }],
  task_scribe:               [{ file: 'content_engine/company/agents/TASK_SCRIBE/ROLE.md', tier: 'tier_2_role_policy' }],
  designer:                  [{ file: 'content_engine/company/agents/DESIGNER/ROLE.md', tier: 'tier_2_role_policy' }],
  new_business_division:     [{ file: 'content_engine/company/agents/NEW_BUSINESS_DIVISION/ROLE.md', tier: 'tier_2_role_policy' }],
  sub_strategist:            [{ file: 'content_engine/company/agents/SUB_STRATEGIST/ROLE.md', tier: 'tier_2_role_policy' }],
};

export function getSourcesForEntity(map: ReaderSourceMap, entity: keyof ReaderSourceMap): MemorySourceRef[] {
  const sources = map[entity];
  if (sources && sources.length > 0) return sources;
  const fallback = map.unknown;
  if (fallback && fallback.length > 0) return fallback;
  return [];
}
