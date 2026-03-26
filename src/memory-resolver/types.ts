/**
 * Memory Resolver — Type definitions
 */

export type QueryType = 'state' | 'governance' | 'timeline' | 'mixed' | 'unknown';
export type SourceClass = 'state' | 'governance' | 'timeline' | 'mixed';
export type Confidence = 'high' | 'medium' | 'low';
export type Requester = 'link' | 'system' | 'human';

/* ── Entity & Source typing ────────────────────────────────────────────── */

export type MemoryEntityType =
  | 'task'
  | 'approval'
  | 'project'
  | 'agent'
  | 'workspace'
  | 'pipeline'
  | 'integration'
  | 'dashboard'
  | 'governance'
  | 'unknown';

export type MemorySourceKind =
  | 'mission_control_repository'
  | 'mission_control_store'
  | 'mission_control_mock'
  | 'notion_db'
  | 'repo_doc'
  | 'decision_memory'
  | 'constraint_memory'
  | 'council_record';

/** Authority tier for repo_doc sources — determines which document wins in conflicts. */
export type RepoDocAuthorityTier =
  | 'tier_1_constitutional'
  | 'tier_2_role_policy'
  | 'tier_3_identity_description'
  | 'tier_4_supplemental';

export interface MemorySourceRef {
  kind: MemorySourceKind;
  label: string;
  pathOrId: string;
  priority: number;
  /** Only applicable to repo_doc sources */
  authorityTier?: RepoDocAuthorityTier;
}

export type ReaderSourceMap = Record<MemoryEntityType, MemorySourceRef[]>;

export interface QueryClassification {
  queryType: QueryType;
  entityType: MemoryEntityType;
}

/* ── IO types ──────────────────────────────────────────────────────────── */

export interface MemoryResolveInput {
  query: string;
  requester: Requester;
  query_type?: QueryType;
  entity_type?: MemoryEntityType;
  context_scope?: string[];
  preferred_sources?: string[];
}

export interface RejectedCandidate {
  summary: string;
  reason_rejected: string;
}

export interface MemoryResolveOutput {
  adopted_memory: string;
  source_class: SourceClass;
  source_refs: string[];
  reason: string;
  rejected_candidates: RejectedCandidate[];
  confidence: Confidence;
}

/** Internal candidate produced by a reader */
export interface MemoryCandidate {
  content: string;
  source_class: SourceClass;
  source_ref: string;
  authority_level: 'authoritative' | 'operational' | 'supplementary';
  /** repo_doc authority tier — used for governance priority ordering */
  authority_tier?: RepoDocAuthorityTier;
  updated_at: string;
  approved: boolean;
  approved_by?: string;
  approved_at?: string;
  superseded_by?: string;
}

/** Numeric weight for authority tier comparison (lower = stronger) */
export const AUTHORITY_TIER_WEIGHT: Record<RepoDocAuthorityTier, number> = {
  tier_1_constitutional: 0,
  tier_2_role_policy: 10,
  tier_3_identity_description: 20,
  tier_4_supplemental: 30,
};
