#!/usr/bin/env npx tsx
/**
 * LINK Snapshot Generator — produces a pre-resolved memory snapshot
 * for Python-side consumption.
 *
 * Run: npx tsx src/data/memory-resolver/dev/generate-snapshot.ts
 * Output: link_snapshots/latest.json
 *
 * This runs the fixed query set through resolveForLink() and saves
 * structured results as a JSON artifact that Python can read.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  resolveForLink,
  resolveCurrentStalls,
  resolvePendingApprovals,
  resolveSystemHealth,
  resolveProjectDefinition,
  resolveLinkAuthority,
  resolveLinkApprovalAuthority,
  resolveLatestRoleChange,
  resolveApprovalValidity,
} from '../link-integration';

interface SnapshotEntry {
  query: string;
  adopted_memory: string;
  source_class: string;
  source_refs: string[];
  reason: string;
  confidence: string;
  generated_at: string;
}

interface LinkSnapshot {
  version: 1;
  generated_at: string;
  generator: 'memory-resolver/generate-snapshot';
  entries: Record<string, SnapshotEntry>;
}

function makeEntry(query: string, fn: () => ReturnType<typeof resolveForLink>): SnapshotEntry {
  const mem = fn();
  return {
    query,
    adopted_memory: mem.adopted,
    source_class: mem.raw.source_class,
    source_refs: mem.sources,
    reason: mem.reason,
    confidence: mem.confidence,
    generated_at: new Date().toISOString(),
  };
}

// ── Generate ──

const now = new Date().toISOString();
console.log(`[Snapshot] Generating LINK snapshot at ${now}`);

const snapshot: LinkSnapshot = {
  version: 1,
  generated_at: now,
  generator: 'memory-resolver/generate-snapshot',
  entries: {
    current_stalls: makeEntry('今の停滞状況は？', resolveCurrentStalls),
    pending_approvals: makeEntry('承認待ちタスク', resolvePendingApprovals),
    system_health: makeEntry('システム接続の状態は？', resolveSystemHealth),
    project_definition: makeEntry('Projectsの正式定義は？', resolveProjectDefinition),
    link_authority: makeEntry('LINKの権限と責務は？', resolveLinkAuthority),
    link_approval_authority: makeEntry('LINKは最終承認できますか？', resolveLinkApprovalAuthority),
    latest_role_change: makeEntry('Agentの最新role変更', resolveLatestRoleChange),
    approval_validity: makeEntry('この承認は正式ですか？', resolveApprovalValidity),
  },
};

// ── Write ──

const outDir = path.join(process.cwd(), 'link_snapshots');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const outPath = path.join(outDir, 'latest.json');
fs.writeFileSync(outPath, JSON.stringify(snapshot, null, 2), 'utf-8');

console.log(`[Snapshot] Written to ${outPath}`);
console.log(`[Snapshot] Entries: ${Object.keys(snapshot.entries).length}`);
for (const [key, entry] of Object.entries(snapshot.entries)) {
  console.log(`  ${key}: confidence=${entry.confidence}, source=${entry.source_refs[0] ?? '(none)'}`);
}
console.log('[Snapshot] Done');
