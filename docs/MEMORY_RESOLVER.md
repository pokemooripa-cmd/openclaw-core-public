# Memory Resolver — Architecture

## Problem

When an AI agent needs to make a judgment call, it faces multiple information sources:
- Current operational state (tasks, system health, agent status)
- Formal governance definitions (role specs, authority boundaries, approved decisions)
- Historical records (what changed, what was superseded)

These sources can conflict. The Memory Resolver determines **which memory to adopt**.

## Design

### Single Entry Point

```typescript
const result = resolveMemory({
  query: "Can LINK approve this task?",
  requester: "link",
});
```

### Four Internal Skills

| Skill | Responsibility | Forbidden |
|-------|---------------|-----------|
| **State Reader** | Extract current operational facts | Interpretation, rule judgment |
| **Governance Reader** | Extract formal definitions | Current state mixing |
| **Timeline Reader** | Annotate update ordering | Adoption decisions |
| **Aggregator** | Make the single adoption decision | Candidate generation |

### Information Flow

```
Query
  → Classifier (queryType + entityType)
  → State Reader (if state/mixed/unknown)
  → Governance Reader (if governance/mixed/unknown)
  → Timeline Reader (supersession annotation)
  → Aggregator (score + override → adopted memory)
```

## Authority Tiers

Documents are ranked by constitutional weight:

- **Tier 1**: System Constitution, Execution Protocols, Authority Specs
- **Tier 2**: Role definitions, Autonomy Policies, Workspace Rules
- **Tier 3**: Identity descriptions, Agent summaries
- **Tier 4**: Soul documents, Narrative docs

The Aggregator scores candidates with tier weight: Tier 1 gets +25, Tier 4 gets -5.

## Formal Source Override

Beyond scoring, the Aggregator applies **forced routing** for critical queries:

- Authority boundary questions → Constitution MUST be primary
- Agent role questions → Agent-specific ROLE.md MUST be primary
- Approval validity → Approved records + Protocol MUST be primary

Override is not a score bonus — it's a forced insertion into top candidates.

## Output Format

```
ADOPTED_MEMORY:
<the single adopted memory>

SOURCE_CLASS:
<state | governance | timeline | mixed>

SOURCE_REFS:
- <kind:path>
- <kind:path>

REASON:
<why this memory was adopted>

CONFIDENCE:
<high | medium | low>
```
