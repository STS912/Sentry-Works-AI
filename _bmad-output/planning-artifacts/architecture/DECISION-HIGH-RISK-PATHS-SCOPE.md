# Architecture Decision: High-Risk Authority Paths Scope

**Date:** 2026-01-07  
**Status:** ✅ DECIDED  
**Context:** Clarifying Phase 1 scope for "High-Risk Authority Paths" artifact

---

## Decision

**Chosen Interpretation:** **A - Filtered Decision List** (Phase 1)

**Deferred Interpretation:** **B - Decision Chain/Flow Analysis** (Phase 2+)

---

## What This Means for Phase 1

### High-Risk Authority Paths = Filtered List

**Definition:**
A filtered subset of the Decision Surface Inventory showing decisions that match high-risk criteria.

**Implementation:**
```sql
-- High-Risk Authority Paths query
SELECT * FROM decisions
WHERE authority_level = 'irreversible'
  AND ('regulated' = ANY(data_classes) OR 'sensitive' = ANY(data_classes))
  AND (governance_state = 'missing' OR owner IS NULL)
ORDER BY risk_level DESC, updated_at DESC;
```

**UI Presentation:**
- **Primary view:** Highlighted section in Decision Authority Graph
- **Drill-down:** Dedicated table view at `/posture?view=high-risk`
- **Export:** Included in Executive Summary as "Top Risks"

**Example Output:**
```
HIGH-RISK AUTHORITY PATHS (12 decisions)

1. "Delete user account permanently"
   Authority: irreversible | Data: regulated (PII) | Governance: missing owner
   Risk: HIGH | Status: production | Last review: never

2. "Process financial refund >$10k"
   Authority: irreversible | Data: regulated (Financial) | Governance: missing owner
   Risk: HIGH | Status: production | Last review: 3 months ago

3. "Modify customer credit limit"
   Authority: automated | Data: regulated (Financial) | Governance: defined but stale
   Risk: MEDIUM | Status: production | Last review: 6 months ago
```

---

## What Is NOT Included in Phase 1

### Decision Chain/Flow Analysis (Deferred to Phase 2)

**What this would be:**
- Trace decision dependencies (Decision A calls Decision B)
- Show cascading authority (advisory → automated → irreversible)
- Map multi-step agent workflows

**Example (NOT Phase 1):**
```
Decision Chain:
"Customer complaint received" (advisory)
    ↓ triggers
"Recommend refund" (advisory)
    ↓ triggers
"Approve refund" (automated)
    ↓ triggers
"Process payment reversal" (irreversible)
```

**Why deferred:**
- Requires runtime observation (Phase 2: Decision Impact)
- Needs execution tracing, not just static analysis
- More complex to visualize and explain

**When to add:** Phase 2+ when we have Decision Impact (runtime event capture)

---

## Rationale

### Why Interpretation A for Phase 1

**Pros:**
- ✅ Achievable with static analysis alone (no runtime data needed)
- ✅ Provides immediate value (identify dangerous decisions)
- ✅ Simple to query and visualize
- ✅ Aligns with Phase 1 constraint (read-only, pre-runtime)
- ✅ Sufficient for "aha moment" and board presentation

**Cons:**
- ❌ Doesn't show decision interactions
- ❌ Can't trace cascading failures
- ❌ Limited to individual decision risk, not system-level paths

### Why Defer Interpretation B to Phase 2

**Phase 2 has what we need:**
- Runtime observation (Decision Impact)
- Execution traces (Decision A invoked Decision B)
- Temporal data (sequence of events)

**Phase 1 doesn't:**
- Static analysis can't see runtime behavior
- No execution history
- Can't trace agent multi-step workflows without runtime data

---

## Impact on Architecture Sessions

### Session 1: Discovery Engine
- **No change:** Discovery still focuses on individual decisions
- **Simplification:** Don't need to discover decision dependencies yet

### Session 2: Data Model
- **No change:** `decisions` table schema unchanged
- **Future-ready:** Schema can support Phase 2 decision chains (add `parent_decision_id` later)

### Session 3: Decision Authority Graph
- **Simplified:** High-Risk Paths = filtered query + highlighted section
- **UI:** Table view with sorting/filtering (not graph/flowchart visualization)

### Session 4: Backend
- **Simplified:** Standard SQL queries (no graph traversal algorithms)
- **Performance:** Simple WHERE clause filtering (fast)

### Session 5: Validation
- **Clear scope:** Validate filtered list works, defer chain analysis validation

---

## Success Criteria (Phase 1)

High-Risk Authority Paths artifact is successful when:

- ✅ Query identifies decisions with `irreversible` authority + `regulated`/`sensitive` data
- ✅ UI highlights these in Decision Authority Graph
- ✅ Users can drill down to see full list
- ✅ Export includes top 10-20 high-risk decisions
- ✅ < 2 second query time for filtering

**NOT required in Phase 1:**
- ❌ Decision chain visualization
- ❌ Cascading risk analysis
- ❌ Multi-step workflow mapping

---

## Phase 2 Extension Path

When we add Decision Impact (Phase 2), we can enhance High-Risk Authority Paths:

**Phase 2 additions:**
- Decision chains: "This decision triggered these 3 downstream decisions"
- Cascading risk: "Advisory decision led to irreversible action"
- Frequency analysis: "This high-risk path executes 100x/day"
- Temporal patterns: "Risk increased after this deployment"

**Database additions needed:**
```sql
-- Phase 2: Add to decisions table
ALTER TABLE decisions ADD COLUMN parent_decision_id UUID REFERENCES decisions(id);

-- Phase 2: New table for runtime chains
CREATE TABLE decision_chains (
  id UUID PRIMARY KEY,
  root_decision_id UUID REFERENCES decisions(id),
  path JSONB, -- [decision_id_1, decision_id_2, ...]
  risk_score INT,
  frequency INT,
  last_observed_at TIMESTAMPTZ
);
```

---

## Summary

**Phase 1: High-Risk Authority Paths = Filtered List**
- Simple, fast, achievable with static analysis
- Provides immediate value for risk visibility
- Board-ready artifact

**Phase 2+: Decision Chains**
- Complex, requires runtime data
- Provides deeper insight into cascading risks
- Natural extension once we have Decision Impact

**Architecture sessions proceed with Interpretation A scope.**

---

**Decision recorded:** 2026-01-07  
**Status:** ✅ CONFIRMED - Proceed with filtered list approach for Phase 1

