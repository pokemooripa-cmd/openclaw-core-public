# Public Scope

This repository is a **public core extraction** of the OpenClaw agent operating system.

## What This Repository Contains

- **Memory Resolver** — Authority-aware memory resolution layer that determines which information source to adopt when multiple sources conflict
- **Agent Specifications** — Role definitions, authority boundaries, and governance rules for a multi-agent system
- **Governance Documents** — System constitution, orchestration rules, and decision-making protocols
- **Validation Suite** — Fixed test cases that verify resolver behavior

## What This Repository Does NOT Contain

- Production Telegram listeners or dispatchers
- Live Notion database connections or sync pipelines
- Real API tokens, database IDs, or credentials
- Revenue data, customer data, or operational reports
- Content generation pipelines or posting workflows
- Mission Control UI (React/Vite application)
- Cron job configurations or scheduler scripts
- Personal workspace files or session logs

## Design Intent

This is not a "run the full system" repository.
It is a reference implementation of:

1. How to separate **state** (what's happening now) from **governance** (what's formally defined) from **timeline** (what supersedes what)
2. How to assign **authority tiers** to documents so that a constitution always outranks a description
3. How to build a **formal source override** system that guarantees the right document wins for the right question
4. How multi-agent governance specs can be structured for deterministic authority resolution

## Security

- All tokens, IDs, and credentials have been replaced with placeholders
- All absolute file paths have been generalized
- No production data is included
- `.env.example` shows the required variables without real values
