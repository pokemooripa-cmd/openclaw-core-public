// Core resolver
export { resolveMemory } from './resolver';
export { formatMemoryResult } from './formatters/format-memory-result';
export { classifyQuery } from './query-classifier';
export { STATE_SOURCE_MAP, GOVERNANCE_SOURCE_MAP, getSourcesForEntity } from './source-maps';

// LINK integration (primary external API)
export {
  resolveForLink,
  resolveLinkAuthority,
  resolveLinkApprovalAuthority,
  resolveCurrentStalls,
  resolvePendingApprovals,
  resolveSystemHealth,
  resolveProjectDefinition,
  resolveAgentRole,
  resolveApprovalValidity,
  resolveLatestRoleChange,
  shouldAssert,
  assertionStrength,
} from './link-integration';
export type { LinkQueryInput, LinkResolvedMemory } from './link-integration';

// Types
export type {
  MemoryResolveInput,
  MemoryResolveOutput,
  MemoryCandidate,
  QueryType,
  SourceClass,
  Confidence,
  MemoryEntityType,
  MemorySourceKind,
  MemorySourceRef,
  ReaderSourceMap,
  QueryClassification,
  RepoDocAuthorityTier,
} from './types';
