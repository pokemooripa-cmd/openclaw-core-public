/**
 * Store Stub — minimal Zustand store for public demo.
 * In production, this is backed by Notion live data.
 * Here it provides sample data for the resolver to operate on.
 */
import { create } from 'zustand';

const sampleTasks = [
  { id: 't-1', title: 'Sample task — pending approval', status: 'pending_approval', priority: 'high', sourceType: 'link_proposed', proposalReason: 'Sample proposal', proposedByAgentId: '', executionOwnerAgentId: '', approvedByAgentId: '', approvalRequired: true, memoryRefs: [], impactScope: 'operations', relatedProjectId: '', dueAt: '', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z', tags: [], originatingRuleId: '' },
  { id: 't-2', title: 'Sample task — in progress', status: 'in_progress', priority: 'medium', sourceType: 'human_requested', proposalReason: '', proposedByAgentId: '', executionOwnerAgentId: 'agent-worker', approvedByAgentId: 'agent-president', approvalRequired: false, memoryRefs: [], impactScope: 'system', relatedProjectId: '', dueAt: '', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z', tags: [], originatingRuleId: '' },
  { id: 't-3', title: 'Sample task — blocked', status: 'blocked', priority: 'critical', sourceType: 'system_detected', proposalReason: 'System anomaly detected', proposedByAgentId: '', executionOwnerAgentId: 'agent-worker', approvedByAgentId: 'agent-president', approvalRequired: true, memoryRefs: [], impactScope: 'posting_flow', relatedProjectId: '', dueAt: '', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2025-12-30T00:00:00Z', tags: [], originatingRuleId: '' },
];

const sampleMemories = [
  { id: 'mem-1', title: 'Approval gate requirement', summary: 'All post dispatches require PRESIDENT approval', content: '', memoryType: 'decision' as const, sourceType: 'system_audit' as const, date: '2026-01-01T00:00:00Z', tags: ['approval'], relatedProjectId: '', relatedAgentIds: [], relatedTaskIds: [], relatedDocIds: [], importance: 'high' as const, lastReferencedAt: '2026-01-01T00:00:00Z' },
  { id: 'mem-2', title: 'LINK authority boundary', summary: 'LINK coordinates but does not approve', content: '', memoryType: 'constraint' as const, sourceType: 'system_audit' as const, date: '2026-01-01T00:00:00Z', tags: ['agent', 'link'], relatedProjectId: '', relatedAgentIds: [], relatedTaskIds: [], relatedDocIds: [], importance: 'high' as const, lastReferencedAt: '2026-01-01T00:00:00Z' },
];

const sampleCouncil: any[] = [];

export const useStore = create<any>(() => ({
  tasks: sampleTasks,
  memoryEntries: sampleMemories,
  councilEntries: sampleCouncil,
  dataSource: 'mock',
}));
