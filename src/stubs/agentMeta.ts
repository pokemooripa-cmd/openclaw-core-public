/**
 * Agent Metadata Stub — sample agent governance data for public demo.
 */

export interface AgentMeta {
  slug: string;
  tier: number;
  tierLabel: string;
  department: string;
  primaryDuties: string[];
  nonDuties: string[];
  reportsTo: string;
  canTrigger: string[];
  outputs: string[];
  specPath: string;
}

export const agentMetaMap: Record<string, AgentMeta> = {
  'agent-link': {
    slug: 'link',
    tier: 2,
    tierLabel: 'Tier 2 — Operations Master',
    department: 'Operations',
    primaryDuties: ['Command monitoring', 'Task routing', 'Operational coordination'],
    nonDuties: ['Final approval (PRESIDENT authority)', 'Direct content creation'],
    reportsTo: 'PRESIDENT',
    canTrigger: ['WORKER', 'INFLUENCER'],
    outputs: ['Reports', 'Dispatch results', 'Pipeline status'],
    specPath: 'agents/LINK/',
  },
  'agent-president': {
    slug: 'president',
    tier: 3,
    tierLabel: 'Tier 3 — Decision Authority',
    department: 'Executive',
    primaryDuties: ['Approval decisions', 'Strategy direction', 'Priority setting'],
    nonDuties: ['Code implementation', 'Content generation'],
    reportsTo: 'Human operator',
    canTrigger: ['All agents (via LINK)'],
    outputs: ['Approval/rejection', 'Direction'],
    specPath: 'agents/PRESIDENT/',
  },
  'agent-boss': {
    slug: 'boss',
    tier: 2,
    tierLabel: 'Tier 2 — Execution Orchestrator',
    department: 'Engineering',
    primaryDuties: ['Task decomposition', 'Execution dispatch', 'Structure validation'],
    nonDuties: ['Approval decisions', 'Content generation'],
    reportsTo: 'PRESIDENT',
    canTrigger: ['WORKER'],
    outputs: ['Execution instructions', 'State updates'],
    specPath: 'agents/BOSS/',
  },
  'agent-worker': {
    slug: 'worker',
    tier: 1,
    tierLabel: 'Tier 1 — Execution Unit',
    department: 'Operations',
    primaryDuties: ['Task execution', 'Queue processing'],
    nonDuties: ['Final judgment', 'Strategy decisions'],
    reportsTo: 'LINK',
    canTrigger: [],
    outputs: ['Execution results'],
    specPath: 'agents/WORKER/',
  },
};

export function getAgentMeta(agentId: string): AgentMeta | undefined {
  return agentMetaMap[agentId];
}
