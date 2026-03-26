/**
 * State Reader — extracts current operational facts only.
 * No interpretation. No rule judgment. Facts only.
 *
 * Reads from STATE_SOURCE_MAP in priority order per entity type.
 */

import type { MemoryCandidate, MemoryEntityType } from '../types';
import { STATE_SOURCE_MAP, getSourcesForEntity } from '../source-maps';
import { useStore } from '../../stubs/store';
import { getAgents, getPipelines, getSystemIntegrations, getProjects } from '../../stubs/repository';
import { resolveAgent } from '../../stubs/agentResolver';

export function readState(query: string, entityType: MemoryEntityType): MemoryCandidate[] {
  const sources = getSourcesForEntity(STATE_SOURCE_MAP, entityType);
  const candidates: MemoryCandidate[] = [];
  const q = query.toLowerCase();

  for (const src of sources) {
    const srcRef = src.pathOrId;

    if (src.kind === 'mission_control_store' || src.kind === 'mission_control_repository') {
      // Task-related state
      if (entityType === 'task' || entityType === 'approval' || entityType === 'dashboard' || entityType === 'unknown') {
        const tasks = useStore.getState().tasks;
        const statusCounts: Record<string, number> = {};
        for (const t of tasks) statusCounts[t.status] = (statusCounts[t.status] ?? 0) + 1;
        candidates.push({
          content: `Task status snapshot: ${Object.entries(statusCounts).map(([k, v]) => `${k}=${v}`).join(', ')}. Total ${tasks.length} tasks.`,
          source_class: 'state', source_ref: srcRef, authority_level: 'operational',
          updated_at: new Date().toISOString(), approved: false,
        });

        // Blocked / stalled
        const blocked = tasks.filter((t) => t.status === 'blocked');
        const stalled = tasks.filter((t) => t.status === 'in_progress' && new Date(t.updatedAt).getTime() < Date.now() - 86400000);
        if (blocked.length > 0 || stalled.length > 0) {
          candidates.push({
            content: `Attention: ${blocked.length} blocked, ${stalled.length} stalled (24h+). ${blocked.map((t) => `[Blocked] ${t.title}`).concat(stalled.map((t) => `[Stalled] ${t.title}`)).join('; ')}`,
            source_class: 'state', source_ref: srcRef, authority_level: 'operational',
            updated_at: new Date().toISOString(), approved: false,
          });
        }

        // Pending approvals
        if (entityType === 'approval' || entityType === 'dashboard' || entityType === 'unknown') {
          const pending = tasks.filter((t) => t.status === 'pending_approval');
          if (pending.length > 0) {
            candidates.push({
              content: `Pending approval: ${pending.length} tasks. ${pending.map((t) => `[${t.priority}] ${t.title}`).join('; ')}`,
              source_class: 'state', source_ref: srcRef, authority_level: 'operational',
              updated_at: new Date().toISOString(), approved: false,
            });
          }
        }

        // Query-matching tasks
        const matching = tasks.filter((t) =>
          t.title.toLowerCase().includes(q) || t.proposalReason.toLowerCase().includes(q) || t.tags.some((tag) => tag.toLowerCase().includes(q)),
        );
        for (const t of matching.slice(0, 5)) {
          candidates.push({
            content: `Task "${t.title}": status=${t.status}, priority=${t.priority}, source=${t.sourceType}, owner=${resolveAgent(t.executionOwnerAgentId)}`,
            source_class: 'state', source_ref: `${srcRef}/${t.id}`, authority_level: 'operational',
            updated_at: t.updatedAt, approved: t.status === 'approved' || t.status === 'in_progress' || t.status === 'done',
            approved_by: t.approvedByAgentId || undefined,
          });
        }

        break; // Don't duplicate from multiple store/repo sources for tasks
      }

      // Agent state
      if (entityType === 'agent') {
        const agents = getAgents();
        const errorAgents = agents.filter((a) => a.status === 'error' || a.status === 'offline');
        candidates.push({
          content: `Agent status: ${agents.filter((a) => a.status === 'running').length} running, ${agents.filter((a) => a.status === 'idle').length} idle, ${errorAgents.length} error/offline.${errorAgents.length > 0 ? ` Issues: ${errorAgents.map((a) => a.name).join(', ')}` : ''}`,
          source_class: 'state', source_ref: srcRef, authority_level: 'operational',
          updated_at: new Date().toISOString(), approved: false,
        });
        // Query-matching agents
        for (const a of agents) {
          if (a.name.toLowerCase().includes(q) || a.role.toLowerCase().includes(q)) {
            candidates.push({
              content: `Agent "${a.name}": status=${a.status}, health=${a.healthScore}, task=${a.currentTaskId || 'none'}`,
              source_class: 'state', source_ref: `${srcRef}/${a.id}`, authority_level: 'operational',
              updated_at: a.lastHeartbeatAt, approved: false,
            });
          }
        }
        break;
      }

      // Pipeline state
      if (entityType === 'pipeline') {
        const pipelines = getPipelines();
        const active = pipelines.filter((p) => p.status === 'running' || p.status === 'queued');
        const bottlenecked = pipelines.filter((p) => p.bottleneck);
        candidates.push({
          content: `Pipelines: ${active.length} active, ${bottlenecked.length} bottlenecked. ${bottlenecked.map((p) => `[${p.displayName}] BN: ${p.bottleneck}`).join('; ')}`,
          source_class: 'state', source_ref: srcRef, authority_level: 'operational',
          updated_at: new Date().toISOString(), approved: false,
        });
        break;
      }

      // Integration state
      if (entityType === 'integration') {
        const integrations = getSystemIntegrations();
        const issues = integrations.filter((i) => i.healthState !== 'healthy');
        candidates.push({
          content: `System health: ${integrations.filter((i) => i.healthState === 'healthy').length} healthy, ${issues.length} issues. ${issues.map((i) => `[${i.healthState}] ${i.name}`).join('; ')}`,
          source_class: 'state', source_ref: srcRef, authority_level: 'operational',
          updated_at: new Date().toISOString(), approved: false,
        });
        break;
      }

      // Project state
      if (entityType === 'project' || entityType === 'workspace') {
        const projects = getProjects();
        for (const p of projects) {
          if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) continue;
          candidates.push({
            content: `Project "${p.name}": status=${p.status}, health=${p.health}, owner=${resolveAgent(p.owner)}, bottleneck=${p.bottleneck || 'none'}`,
            source_class: 'state', source_ref: `${srcRef}/${p.id}`, authority_level: 'operational',
            updated_at: p.updatedAt, approved: false,
          });
        }
        break;
      }
    }
    // notion_db sources are not read in state reader currently (future live adapter)
  }

  // Fallback: if no candidates and we have store access
  if (candidates.length === 0) {
    const fallbackSources = getSourcesForEntity(STATE_SOURCE_MAP, 'unknown');
    if (fallbackSources.length > 0) {
      const tasks = useStore.getState().tasks;
      const statusCounts: Record<string, number> = {};
      for (const t of tasks) statusCounts[t.status] = (statusCounts[t.status] ?? 0) + 1;
      candidates.push({
        content: `Fallback state: ${Object.entries(statusCounts).map(([k, v]) => `${k}=${v}`).join(', ')}. Total ${tasks.length} tasks.`,
        source_class: 'state', source_ref: fallbackSources[0].pathOrId, authority_level: 'supplementary',
        updated_at: new Date().toISOString(), approved: false,
      });
    }
  }

  return candidates;
}
