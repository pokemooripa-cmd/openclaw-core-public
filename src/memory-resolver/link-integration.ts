/**
 * LINK Integration Layer — LINK's single entry point for memory resolution.
 *
 * All LINK judgment calls go through resolveForLink().
 * LINK does NOT directly read repository/store/notion.
 * LINK receives adopted_memory and acts on it.
 *
 * Direct read exceptions:
 *   - UI rendering (page components displaying lists)
 *   - Store mutations (approve/reject/assign — these are WRITE operations, not reads)
 *   - Transient runtime metrics not modeled in Resolver
 */

import { resolveMemory, formatMemoryResult } from './index';
import type {
  MemoryResolveInput,
  MemoryResolveOutput,
  MemoryEntityType,
  QueryType,
  Confidence,
} from './types';

/* ── LINK helper ───────────────────────────────────────────────────────── */

export interface LinkQueryInput {
  query: string;
  queryType?: QueryType;
  entityType?: MemoryEntityType;
  contextScope?: string[];
}

export interface LinkResolvedMemory {
  /** The adopted memory to use as judgment basis */
  adopted: string;
  /** Primary source references for audit trail */
  sources: string[];
  /** Why this memory was adopted */
  reason: string;
  /** Confidence level — LINK should suppress assertions if low */
  confidence: Confidence;
  /** Human-readable formatted output */
  formatted: string;
  /** Raw resolver output for debugging */
  raw: MemoryResolveOutput;
}

/**
 * Resolve memory for LINK — the single integration point.
 *
 * Usage:
 *   const mem = resolveForLink({ query: 'LINKの権限は？' });
 *   // Use mem.adopted as judgment basis
 *   // Use mem.confidence to decide assertion strength
 *   // Use mem.sources for audit trail
 */
export function resolveForLink(input: LinkQueryInput): LinkResolvedMemory {
  const resolverInput: MemoryResolveInput = {
    query: input.query,
    requester: 'link',
    query_type: input.queryType,
    entity_type: input.entityType,
    context_scope: input.contextScope,
  };

  const result = resolveMemory(resolverInput);

  // Log for audit trail (dev only)
  if (typeof console !== 'undefined') {
    console.log(`[LINK→Resolver] query="${input.query}" → primary=${result.source_refs[0] ?? '(none)'} confidence=${result.confidence}`);
  }

  return {
    adopted: result.adopted_memory,
    sources: result.source_refs,
    reason: result.reason,
    confidence: result.confidence,
    formatted: formatMemoryResult(result),
    raw: result,
  };
}

/* ── Predefined LINK queries ───────────────────────────────────────────── */

/** Governance: What is LINK's authority? */
export function resolveLinkAuthority(): LinkResolvedMemory {
  return resolveForLink({
    query: 'LINKの権限と責務は？',
    queryType: 'governance',
    entityType: 'agent',
  });
}

/** Governance: Can LINK approve this? */
export function resolveLinkApprovalAuthority(): LinkResolvedMemory {
  return resolveForLink({
    query: 'LINKは最終承認できますか？',
    queryType: 'governance',
    entityType: 'agent',
  });
}

/** State: Current stalled/blocked tasks */
export function resolveCurrentStalls(): LinkResolvedMemory {
  return resolveForLink({
    query: '今の停滞状況は？',
    queryType: 'state',
    entityType: 'task',
  });
}

/** State: Current pending approvals */
export function resolvePendingApprovals(): LinkResolvedMemory {
  return resolveForLink({
    query: '承認待ちタスク',
    queryType: 'state',
    entityType: 'approval',
  });
}

/** State: System integration health */
export function resolveSystemHealth(): LinkResolvedMemory {
  return resolveForLink({
    query: 'システム接続の状態は？',
    queryType: 'state',
    entityType: 'integration',
  });
}

/** Governance: Project definition */
export function resolveProjectDefinition(projectName?: string): LinkResolvedMemory {
  return resolveForLink({
    query: projectName ? `${projectName}の正式定義は？` : 'Projectsの正式定義は？',
    queryType: 'governance',
    entityType: 'project',
  });
}

/** Governance: Agent role */
export function resolveAgentRole(agentName: string): LinkResolvedMemory {
  return resolveForLink({
    query: `${agentName}の役割は？`,
    queryType: 'governance',
    entityType: 'agent',
  });
}

/** Governance: Approval validity */
export function resolveApprovalValidity(): LinkResolvedMemory {
  return resolveForLink({
    query: 'この承認は正式ですか？',
    queryType: 'governance',
    entityType: 'approval',
  });
}

/** Mixed: Agent latest role change */
export function resolveLatestRoleChange(agentName?: string): LinkResolvedMemory {
  return resolveForLink({
    query: agentName ? `${agentName}の最新role変更` : 'Agentの最新role変更',
    queryType: 'mixed',
    entityType: 'agent',
  });
}

/* ── Confidence-based decision helpers ─────────────────────────────────── */

/**
 * Check if LINK should assert based on confidence.
 * - high: assert normally
 * - medium: assert with note
 * - low: do not assert, flag for review
 */
export function shouldAssert(mem: LinkResolvedMemory): boolean {
  return mem.confidence !== 'low';
}

export function assertionStrength(mem: LinkResolvedMemory): 'definitive' | 'tentative' | 'insufficient' {
  if (mem.confidence === 'high') return 'definitive';
  if (mem.confidence === 'medium') return 'tentative';
  return 'insufficient';
}
