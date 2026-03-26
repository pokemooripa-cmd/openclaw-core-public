# OpenClaw Core — Authority-Aware Memory Resolution for Multi-Agent Systems

When multiple AI agents operate under a governance hierarchy, they face a fundamental problem: **which memory should be adopted when sources conflict?**

A current operational fact might contradict an approved specification. An agent's self-description might overstate its authority. An old decision might have been superseded by a newer one.

OpenClaw Core solves this with a **Memory Resolver** — a single layer that sits between the agent and all information sources, determining which memory to adopt based on authority, recency, and relevance.

## How It Works

```
Agent (LINK)
  → resolveForLink({ query: "Can LINK approve this?" })
    → Query Classifier (governance + agent)
    → State Reader (current operational facts)
    → Governance Reader (formal definitions, sorted by authority tier)
    → Timeline Reader (supersession annotations)
    → Aggregator (formal source override + scoring)
  ← { adopted_memory, source_refs, confidence, reason }
```

### The Three Separation Principle

Every query is classified into one of three information domains:

| Domain | Question | Sources |
|--------|----------|---------|
| **State** | What's happening right now? | Task store, agent status, system health |
| **Governance** | What's formally defined? | Constitution, role specs, approved decisions |
| **Timeline** | What's newest? What superseded what? | Update timestamps, decision history |

These domains are never mixed in a single reader. The Aggregator is the only component that combines them.

### Authority Tiers

Governance documents are ranked by authority:

| Tier | Examples | Weight |
|------|----------|--------|
| **Tier 1: Constitutional** | System Constitution, Execution Protocol, Authority Specs | Highest |
| **Tier 2: Role/Policy** | ROLE.md, AUTONOMY_POLICY.md, Workspace Rules | High |
| **Tier 3: Identity/Description** | IDENTITY.md, AGENTS.md, Agent Summaries | Medium |
| **Tier 4: Supplemental** | SOUL.md, HEARTBEAT.md, Narrative Docs | Low |

A Tier 4 document (SOUL.md) can never outrank a Tier 1 document (SYSTEM_CONSTITUTION.md), regardless of recency or relevance scoring.

### Formal Source Override

For critical queries, the resolver doesn't just score candidates — it **forces** the right source to the top:

- "Can LINK approve?" → Constitution/Protocol MUST be primary (not IDENTITY.md)
- "What's the project definition?" → Project spec MUST be primary (not decision memory)
- "What's the current system health?" → State source MUST be primary (not governance docs)

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env
# Fill in your Notion token and database IDs

# Run the validation suite
npx tsx src/demo/run-validation.ts

# Generate a memory snapshot
npx tsx src/snapshot/generate-snapshot.ts
```

## Agent Specifications

The `agents/` directory contains governance specifications for a multi-agent hierarchy:

```
PRESIDENT — Decision authority (sole). Does not execute.
BOSS     — Structural orchestration. Decomposes tasks. Does not decide.
LINK     — Operations coordinator. Routes and monitors. Does not approve.
WORKER   — Execution unit. Builds under authorization. Does not design.
REVIEWER — Quality verification. Reviews only. Does not create.
```

Each agent has explicit:
- **Duties** (what it must do)
- **Non-duties** (what it must not do)
- **Authority boundaries** (who it reports to, who it can trigger)
- **Failure conditions** (what counts as a violation)

See `docs/SYSTEM_CONSTITUTION.md` for the three central governance principles.

## Project Structure

```
src/
  memory-resolver/     Core resolver logic
    types.ts           Type definitions + authority tiers
    query-classifier.ts  Intent classification (state/governance/timeline)
    source-maps.ts     Fixed reference tables per entity type
    resolver.ts        Single entry point
    readers/           State, Governance, Timeline readers
    aggregator/        Scoring + formal source override
    formatters/        Human-readable output
    link-integration.ts  Agent integration layer
  snapshot/            Pre-resolved memory snapshot generator
  demo/                Validation test suite

agents/                Agent governance specifications
docs/                  System constitution + governance model
```

## Validation Results

The resolver is verified against 7 fixed cases with strict pass criteria:

| Case | Query | Expected Primary | Result |
|------|-------|-----------------|--------|
| Agent authority | "LINK's authority?" | ROLE.md or CONNECTION spec | STRICT |
| Approval validity | "Is this approval formal?" | Protocol or approved record | STRICT |
| Project definition | "Project formal definition?" | Project spec | STRICT |
| System health | "Notion connection status?" | State source | STRICT |
| Role change | "Latest agent role change?" | ROLE.md | STRICT |
| Authority boundary | "Can LINK approve?" | Constitution/Protocol | STRICT |
| Current stalls | "Current stall status?" | State source | STRICT |

## Scope

See [PUBLIC_SCOPE.md](PUBLIC_SCOPE.md) for what this repository includes and excludes.

## License

MIT
