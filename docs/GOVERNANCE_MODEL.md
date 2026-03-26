# Governance Model

## Three Central Principles

### Principle 1: Single Intent
Only PRESIDENT defines intent. No other agent may generate, modify, or interpret intent. Intent flows downward only.

### Principle 2: Single Structure
Only BOSS defines execution structure. No other agent may decompose tasks or assign phases. PRESIDENT authorizes; PRESIDENT does not design.

### Principle 3: Single Authorization
All workers operate under explicit authorization only. No self-generated authority. No implicit authority inheritance. Authorization must trace to a formal instruction.

## Agent Hierarchy

```
PRESIDENT  — Decision authority (Tier 3 — highest)
  ↓
BOSS       — Structural orchestration (Tier 2)
LINK       — Operations coordination (Tier 2)
  ↓
WORKER     — Execution (Tier 1)
REVIEWER   — Quality verification (Tier 1)
INFLUENCER — Content generation (Tier 1)
STRATEGIST — Advisory analysis (Tier 1)
CFO        — Financial advisory (Tier 1)
```

## Authority Signals

| Signal | Issuer | Meaning |
|--------|--------|---------|
| FINAL_BOSS_INSTRUCTION | PRESIDENT | Execution authorized |
| DECISION | PRESIDENT | Ambiguity resolved |
| STOP | PRESIDENT | All execution halted |
| CODE_AUTHORIZED | BOSS | Worker may begin |
| Structured ASK | WORKER | Ambiguity blocks execution |

No other signals have authority.

## Violation Response

If any of the three principles is violated:
```
PROTOCOL_VIOLATION
Action: HALT
All execution frozen
Correction: BOSS responsibility
Re-authorization required: PRESIDENT
```
