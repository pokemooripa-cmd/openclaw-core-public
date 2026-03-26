/**
 * Memory Resolver — single entry point.
 */

import type { MemoryResolveInput, MemoryResolveOutput, MemoryCandidate, QueryType, MemoryEntityType } from './types';
import { classifyQuery } from './query-classifier';
import { readState } from './readers/state-reader';
import { readGovernance } from './readers/governance-reader';
import { readTimeline } from './readers/timeline-reader';
import { aggregateMemory } from './aggregator/aggregate-memory';

export function resolveMemory(input: MemoryResolveInput): MemoryResolveOutput {
  const classification = classifyQuery(input.query);
  const queryType: QueryType = input.query_type ?? classification.queryType;
  const entityType: MemoryEntityType = input.entity_type ?? classification.entityType;

  let candidates: MemoryCandidate[] = [];

  if (queryType === 'state' || queryType === 'mixed' || queryType === 'unknown') {
    candidates.push(...readState(input.query, entityType));
  }

  if (queryType === 'governance' || queryType === 'mixed' || queryType === 'unknown') {
    candidates.push(...readGovernance(input.query, entityType));
  }

  // Timeline: annotate + inject role-change sources if applicable
  const { annotated } = readTimeline(candidates, input.query, entityType);

  return aggregateMemory(annotated, input.query, entityType, queryType);
}
