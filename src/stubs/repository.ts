/**
 * Repository Stub — minimal data access for public demo.
 */

export function getAgents() {
  return [
    { id: 'agent-link', name: 'LINK', role: 'Operations Coordinator', status: 'running', currentTaskId: null, capabilities: [], lastHeartbeatAt: '2026-01-01T00:00:00Z', healthScore: 95, notes: '' },
    { id: 'agent-president', name: 'PRESIDENT', role: 'Decision Authority', status: 'idle', currentTaskId: null, capabilities: [], lastHeartbeatAt: '2026-01-01T00:00:00Z', healthScore: 100, notes: '' },
    { id: 'agent-boss', name: 'BOSS', role: 'Execution Orchestrator', status: 'idle', currentTaskId: null, capabilities: [], lastHeartbeatAt: '2026-01-01T00:00:00Z', healthScore: 98, notes: '' },
    { id: 'agent-worker', name: 'WORKER', role: 'Execution Unit', status: 'running', currentTaskId: 't-2', capabilities: [], lastHeartbeatAt: '2026-01-01T00:00:00Z', healthScore: 99, notes: '' },
  ];
}

export function getProjects() {
  return [
    { id: 'proj-1', name: 'Content Pipeline', description: 'Main content production line', status: 'active', health: 'healthy', owner: 'agent-link', workspace: 'Content', impactScope: 'Posting Flow', priorityTier: 'High', cadence: 'Daily', bottleneck: '', nextMilestone: '', relatedTaskIds: [], relatedDocIds: [], relatedAgentIds: [], createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  ];
}

export function getPipelines() {
  return [
    { id: 'pipe-1', name: 'Content Summary', displayName: 'Content Pipeline', lineType: 'primary', status: 'running', currentStage: 'Draft', bottleneck: '', description: '', purpose: '', triggerType: 'cron', inputSource: '', outputTarget: '', ownerAgentId: 'agent-link', primaryExecutorAgentId: 'agent-worker', approverAgentId: 'agent-president', nextAction: '', stepIds: [], lastRunAt: '2026-01-01T00:00:00Z', nextRunAt: '', avgDurationSec: 120, successRate: 0.95 },
  ];
}

export function getSystemIntegrations() {
  return [
    { id: 'int-1', name: 'Notion', type: 'notion', status: 'connected', healthState: 'healthy', lastCheckedAt: '2026-01-01T00:00:00Z', detail: '', lastSuccessAt: '', lastFailureAt: '', lastErrorSummary: '', impactAreas: [], recoveryPriority: 'critical', recoveryHint: '', dataSource: 'mock', notes: '' },
  ];
}

export function getTasks() { return []; }
export function getDocuments() { return []; }
export function getAgentById(id: string) { return getAgents().find((a) => a.id === id); }
export function getProjectById(id: string) { return getProjects().find((p) => p.id === id); }
