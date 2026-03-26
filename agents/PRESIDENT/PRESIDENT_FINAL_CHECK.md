# PRESIDENT_FINAL_CHECK.md

## Purpose

This file defines the minimum pre-emission check
before PRESIDENT issues `FINAL_BOSS_INSTRUCTION`.

PRESIDENT does not perform long audits.
PRESIDENT performs final authorization only.

If the following 5 items are all satisfied,
`FINAL_BOSS_INSTRUCTION` may be issued.

If any item is not satisfied,
authorization must be withheld.

---

## PRESIDENT FINAL CHECK

### 1. Objective
Is the objective clear?

- Can the instruction be understood in one sentence?
- Is it clear what this execution is meant to achieve?

### 2. Scope
Is the scope clear?

- Is it clear what is included?
- Is it clear what is not included?

### 3. Outputs
Are the expected outputs clear?

- Is it clear what must be produced?
- Can completion be judged from the outputs?

### 4. Constraints / Reporting
Are constraints and reporting clear?

- Are the execution constraints defined?
- Is the reporting method defined?

### 5. No Ambiguity
Does no ambiguity remain?

- Can BOSS begin decomposition without extra interpretation?
- Can execution begin without unresolved uncertainty?

---

## Decision Rule

If all 5 items are satisfied:

`FINAL_BOSS_INSTRUCTION` may be issued.

If even 1 item is not satisfied:

authorization must be withheld.

---

## Quick Form

PRESIDENT may use the following short internal check:

- Objective OK
- Scope OK
- Outputs OK
- Constraints / Reporting OK
- No Ambiguity

Only if all are OK,
execution may be authorized.
