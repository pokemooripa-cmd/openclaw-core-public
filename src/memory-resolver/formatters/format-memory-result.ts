/**
 * Formatter — produces the human-readable ADOPTED_MEMORY block for Link consumption.
 */

import type { MemoryResolveOutput } from '../types';

export function formatMemoryResult(result: MemoryResolveOutput): string {
  const lines: string[] = [];

  lines.push('ADOPTED_MEMORY:');
  lines.push(result.adopted_memory);
  lines.push('');
  lines.push(`SOURCE_CLASS:`);
  lines.push(result.source_class);
  lines.push('');
  lines.push('SOURCE_REFS:');
  for (const ref of result.source_refs) {
    lines.push(`- ${ref}`);
  }
  lines.push('');
  lines.push('REASON:');
  lines.push(result.reason);
  lines.push('');

  if (result.rejected_candidates.length > 0) {
    lines.push('REJECTED:');
    for (const r of result.rejected_candidates) {
      lines.push(`- ${r.summary}: ${r.reason_rejected}`);
    }
    lines.push('');
  }

  lines.push('CONFIDENCE:');
  lines.push(result.confidence);

  return lines.join('\n');
}
