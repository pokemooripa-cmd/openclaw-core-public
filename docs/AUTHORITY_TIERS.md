# Authority Tiers

## Purpose

Not all documents carry equal weight. A system constitution should always outrank an agent's self-description. An execution protocol should outrank a narrative soul document.

Authority tiers enforce this hierarchy within the Memory Resolver's governance reader.

## Tier Definitions

### Tier 1 — Constitutional / Authoritative
**Weight: 0 (highest priority)**

Documents that define the system's fundamental rules, authority distribution, and execution protocols.

Examples:
- `SYSTEM_CONSTITUTION.md`
- `BOSS_EXECUTION_PROTOCOL.md`
- `PRESIDENT_FINAL_CHECK.md`
- `MISSION_CONTROL_CONNECTION.md`
- `PRODUCTION_FLOW.md`

These documents are the final word on authority boundaries.

### Tier 2 — Role / Policy
**Weight: 10**

Formal role definitions and operational policies. Strong authority, but subordinate to constitutional documents.

Examples:
- `ROLE.md` (per agent)
- `AUTONOMY_POLICY.md`
- `README.md` (workspace-level)
- Pipeline definition documents

### Tier 3 — Identity / Description
**Weight: 20**

Agent descriptions and organizational summaries. Useful context, but not the source of authority.

Examples:
- `IDENTITY.md`
- `AGENTS.md`
- `ORCHESTRATOR_HR.md`

### Tier 4 — Supplemental / Narrative
**Weight: 30**

Philosophical, motivational, or auxiliary documents. Never a primary source for authority questions.

Examples:
- `SOUL.md`
- `HEARTBEAT.md`
- `BOOTSTRAP.md`

## Scoring Impact

In the Aggregator's adoption scoring:
```
tier_1: score -= 25  (strong boost)
tier_2: score -= 15
tier_3: score -= 5
tier_4: score += 5   (slight penalty)
```

This ensures Tier 4 documents cannot win over Tier 1 documents through recency or content-length bonuses alone.

## Invariants

- A SOUL.md (Tier 4) NEVER outranks a ROLE.md (Tier 2)
- An IDENTITY.md (Tier 3) NEVER outranks a SYSTEM_CONSTITUTION (Tier 1)
- Decision memory NEVER outranks a repo_doc of Tier 1 or 2
- These invariants are enforced by both tier scoring and formal source override
