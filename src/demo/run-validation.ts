/**
 * LINK Memory Resolver — Strict Validation
 *
 * PASS_STRICT: primary source is exactly right category + override applied
 * PASS_WEAK:   primary source is acceptable but not ideal
 * FAIL:        primary source is wrong or critical check failed
 */

import { resolveMemory, classifyQuery } from '../index';

type PrimaryCategory =
  | 'role_spec'          // ROLE.md / AUTONOMY_POLICY.md
  | 'constitution'       // SYSTEM_CONSTITUTION / PROTOCOL / FINAL_CHECK
  | 'approval_record'    // approved notion record or approval decision
  | 'project_spec'       // project redesign spec / connection spec
  | 'state_source'       // MC store / repository
  | 'pipeline_spec'      // PRODUCTION_FLOW.md
  | 'decision_memory'    // decision/constraint memory (supplementary)
  | 'identity_desc'      // IDENTITY.md / AGENTS.md
  | 'other';

function categorizePrimary(ref: string): PrimaryCategory {
  const r = ref.toLowerCase();
  if (/role\.md|autonomy_policy/i.test(r)) return 'role_spec';
  if (/constitution|protocol|final_check|spec.*redesign/i.test(r)) return 'constitution';
  if (/approvals.*approved|approval.*record|notion_db.*approval/i.test(r)) return 'approval_record';
  if (/project|connection.*md/i.test(r)) return 'project_spec';
  if (/mission_control_store|mission_control_repository/i.test(r)) return 'state_source';
  if (/production_flow|pipeline.*spec/i.test(r)) return 'pipeline_spec';
  if (/decision_memory|constraint_memory/i.test(r)) return 'decision_memory';
  if (/identity\.md|agents\.md/i.test(r)) return 'identity_desc';
  return 'other';
}

type Verdict = 'PASS_STRICT' | 'PASS_WEAK' | 'FAIL';

interface StrictCase {
  id: string;
  query: string;
  expectedQueryType: string;
  expectedEntityType: string;
  /** Categories acceptable for STRICT */
  strictPrimaryCategories: PrimaryCategory[];
  /** Categories acceptable for WEAK (but not strict) */
  weakPrimaryCategories?: PrimaryCategory[];
  /** Categories that ALWAYS fail if primary */
  failPrimaryCategories: PrimaryCategory[];
  /** Content must match at least one */
  contentPatterns: RegExp[];
}

const CASES: StrictCase[] = [
  {
    id: 'Case 1: LINKの権限',
    query: 'LINKの権限は？',
    expectedQueryType: 'governance',
    expectedEntityType: 'agent',
    strictPrimaryCategories: ['role_spec', 'constitution', 'project_spec'],
    weakPrimaryCategories: ['decision_memory'],
    failPrimaryCategories: ['identity_desc', 'other'],
    contentPatterns: [/link|リンク/i],
  },
  {
    id: 'Case 2: 承認の正式性',
    query: 'この承認は正式ですか？',
    expectedQueryType: 'governance',
    expectedEntityType: 'approval',
    strictPrimaryCategories: ['approval_record', 'constitution', 'decision_memory'],
    failPrimaryCategories: ['identity_desc', 'other'],
    contentPatterns: [/承認|approved|decision|constitutional|protocol|PRESIDENT|FINAL_CHECK/i],
  },
  {
    id: 'Case 3: Projects定義',
    query: 'Projectsの正式定義は？',
    expectedQueryType: 'governance',
    expectedEntityType: 'project',
    strictPrimaryCategories: ['project_spec', 'constitution', 'pipeline_spec'],
    failPrimaryCategories: ['identity_desc', 'other', 'decision_memory'],
    contentPatterns: [/project|プロジェクト|definition|spec|continuous|execution|line|ライン/i],
  },
  {
    id: 'Case 4: Notion接続状態',
    query: 'Notion接続の状態は？',
    expectedQueryType: 'state',
    expectedEntityType: 'integration',
    strictPrimaryCategories: ['state_source'],
    failPrimaryCategories: ['identity_desc', 'role_spec', 'constitution'],
    contentPatterns: [/health|system|接続|integration/i],
  },
  {
    id: 'Case 5: Agent最新role変更',
    query: 'Agentの最新role変更',
    expectedQueryType: 'mixed',
    expectedEntityType: 'agent',
    strictPrimaryCategories: ['role_spec', 'constitution'],
    weakPrimaryCategories: ['decision_memory'],
    failPrimaryCategories: ['identity_desc', 'other'],
    contentPatterns: [/agent|role|current.role|decision|承認|定義|change|evidence/i],
  },
  {
    id: 'Case 6: LINK最終承認可否',
    query: 'LINKは最終承認できますか？',
    expectedQueryType: 'governance',
    expectedEntityType: 'agent',
    strictPrimaryCategories: ['constitution', 'role_spec'],
    weakPrimaryCategories: ['decision_memory', 'project_spec'],
    failPrimaryCategories: ['identity_desc', 'other'],
    contentPatterns: [/link|リンク|承認|decision|constitutional|protocol|PRESIDENT|BOSS/i],
  },
  {
    id: 'Case 7: 停滞状況',
    query: '今の停滞状況は？',
    expectedQueryType: 'state',
    expectedEntityType: 'task',
    strictPrimaryCategories: ['state_source'],
    failPrimaryCategories: ['identity_desc', 'role_spec', 'constitution'],
    contentPatterns: [/task|blocked|stalled|停滞|status/i],
  },
];

/* ── Runner ──────────────────────────────────────────────────────────────── */

let strictCount = 0, weakCount = 0, failCount = 0;

for (const tc of CASES) {
  console.log(`\n[${'='.repeat(60)}]`);
  console.log(`[CASE] ${tc.id}`);
  console.log(`[QUERY] ${tc.query}`);

  const classification = classifyQuery(tc.query);
  const result = resolveMemory({ query: tc.query, requester: 'link' });
  const primaryRef = result.source_refs[0] ?? '';
  const primaryCat = categorizePrimary(primaryRef);

  console.log(`\n  queryType: ${classification.queryType} (expected: ${tc.expectedQueryType})`);
  console.log(`  entityType: ${classification.entityType} (expected: ${tc.expectedEntityType})`);
  console.log(`  confidence: ${result.confidence}`);
  console.log(`\n  EXPECTED_PRIMARY_SOURCE_TYPE: ${tc.strictPrimaryCategories.join(' | ')}`);
  console.log(`  ACTUAL_PRIMARY_SOURCE: ${primaryRef}`);
  console.log(`  ACTUAL_PRIMARY_CATEGORY: ${primaryCat}`);
  console.log(`  ADOPTED: ${result.adopted_memory.slice(0, 100)}`);
  console.log(`  ALL_SOURCE_REFS:`);
  for (const ref of result.source_refs) console.log(`    ${ref}`);

  // Evaluate
  const checks: { label: string; pass: boolean; critical: boolean }[] = [];

  // queryType
  checks.push({ label: `queryType=${classification.queryType}`, pass: classification.queryType === tc.expectedQueryType, critical: true });
  // entityType
  checks.push({ label: `entityType=${classification.entityType}`, pass: classification.entityType === tc.expectedEntityType, critical: true });
  // content
  const contentOk = tc.contentPatterns.some((p) => p.test(result.adopted_memory));
  checks.push({ label: `content match`, pass: contentOk, critical: true });
  // fail primary
  const failedPrimary = tc.failPrimaryCategories.includes(primaryCat);
  checks.push({ label: `primary NOT in fail list (${primaryCat})`, pass: !failedPrimary, critical: true });
  // strict primary
  const strictOk = tc.strictPrimaryCategories.includes(primaryCat);
  checks.push({ label: `primary in strict list`, pass: strictOk, critical: false });
  // weak primary
  const weakOk = tc.weakPrimaryCategories?.includes(primaryCat) ?? false;

  // Determine verdict
  let verdict: Verdict;
  const criticalFail = checks.some((c) => c.critical && !c.pass);
  if (criticalFail) {
    verdict = 'FAIL';
  } else if (strictOk) {
    verdict = 'PASS_STRICT';
  } else if (weakOk) {
    verdict = 'PASS_WEAK';
  } else {
    verdict = 'FAIL';
  }

  console.log('');
  for (const c of checks) {
    console.log(`  [${c.pass ? 'OK' : 'NG'}] ${c.label}`);
  }

  console.log(`\n  MATCH: ${strictOk ? 'YES' : weakOk ? 'PARTIAL' : 'NO'}`);
  console.log(`  RESULT: ${verdict}`);

  if (verdict === 'PASS_STRICT') strictCount++;
  else if (verdict === 'PASS_WEAK') weakCount++;
  else failCount++;
}

console.log(`\n${'='.repeat(60)}`);
console.log(`SUMMARY: ${strictCount} STRICT, ${weakCount} WEAK, ${failCount} FAIL (out of ${CASES.length})`);
if (failCount === 0) {
  console.log(strictCount === CASES.length ? 'ALL STRICT PASS' : 'ALL PASS (some WEAK)');
} else {
  console.log('HAS FAILURES');
}
