# PRODUCTION_FLOW.md — End-to-End Production Pipeline

## Pipeline

```
1. TREND SCAN
   ↓
2. PROPOSAL (to CEO)
   ↓
3. CEO STRICT GO
   ↓
4. NON-BLOCKING PRODUCTION (LINK)
   │
   ├─ Progress screenshots (non-blocking)
   ├─ Correction rules applied
   ├─ Style baseline checked
   │
   ↓
5. RELEASE PACKET GENERATED
   ↓
6. CFO REVIEW (evaluation layer)
   ↓
7. CEO FINAL ACTION (release/hold/revise)
```

## Stage Definitions

### 1. Trend Scan
- Monitor market for opportunities
- Identify gaps in current portfolio
- Match to atmosphere slots

### 2. Proposal
- Structured pitch to CEO
- Include: target market, style direction, revenue hypothesis
- Wait for explicit GO

### 3. CEO Strict GO
- Must be explicit, not implied
- "GO" = proceed without blocking
- No GO = do not produce

### 4. Non-blocking Production
- Produce asset per style baseline
- Apply all correction rules
- Send progress screenshots
- Do not wait for approval between steps

### 5. Release Packet
- Complete asset + metadata
- Run RELEASE_READY_CHECK.md
- Package for CFO review

### 6. CFO Review
- Revenue connection validation
- Risk assessment
- Capital efficiency check
- Returns: APPROVE / REVISE / REJECT

### 7. CEO Final Action
- Release to market
- Hold for revision
- Archive

---

Flow is linear. No shortcuts. No skipped stages.
