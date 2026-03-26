/**
 * Agent Resolver Stub — resolves agent IDs to display names.
 */
import { getAgents } from './repository';

export function resolveAgent(idOrName: string, fallback = 'Unknown'): string {
  if (!idOrName) return fallback;
  const agent = getAgents().find((a) => a.id === idOrName || a.name === idOrName);
  return agent?.name ?? idOrName;
}
