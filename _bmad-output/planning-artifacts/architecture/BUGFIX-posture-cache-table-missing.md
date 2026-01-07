# Bug Fix: `posture_cache` Table Not in Canonical Data Model

**Date:** 2026-01-07  
**Bug ID:** #10  
**Severity:** Medium (Consistency violation, Phase 2 feature in Phase 1 docs)  
**Type:** Cross-document consistency / Canonical source violation  
**Discovered:** During user-reported issue verification

---

## Problem Statement

The `system-architecture.md` (Session 1, derivative document) references a `posture_cache` table and `posture-aggregate` Edge Function marked as "optional Phase 2". However, the `data-model-specification.md` (Session 2, canonical source) does not include this table.

**Impact:** 
- Violates canonical source hierarchy (derivative doc defines table not in canonical source)
- Creates confusion about Phase 1 scope (Phase 2 feature in Phase 1 architecture)
- Implementation ambiguity (should developers build this or not?)

---

## Evidence

### Location 1: System Architecture Diagram
**File:** `system-architecture.md:55-56`

```
│  │  │  decisions   │  │  discovery_  │  │  posture_cache    │   │  │
│  │  │  (canonical) │  │  jobs        │  │  (optional Phase2)│   │  │
```

**Issue:** Diagram shows `posture_cache` table in PostgreSQL Database layer.

---

### Location 2: Edge Function Flow Description
**File:** `system-architecture.md:218`

```markdown
- **Flow:**
  1. Aggregate high-risk decisions
  2. Calculate governance gaps
  3. Cache results in `posture_cache` table
- **Purpose:** Speed up Decision Authority Graph queries
```

**Issue:** `posture-aggregate` function references `posture_cache` table.

---

### Location 3: Schema Definition in System Architecture
**File:** `system-architecture.md:281-289`

```sql
#### `posture_cache` (optional, Phase 2)
CREATE TABLE posture_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  metric TEXT NOT NULL, -- 'high_risk_count' | 'governance_gaps' | 'authority_breakdown'
  value JSONB NOT NULL,
  calculated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

**Issue:** Schema defined in derivative document, not canonical source.

---

### Location 4: Canonical Data Model
**File:** `data-model-specification.md`

```bash
$ grep "posture_cache" data-model-specification.md
# No matches found
```

**Issue:** Canonical source does NOT include `posture_cache` table.

---

## Root Cause

**Session 1 was completed before Session 2 established the canonical data model.** Session 1 (system-architecture.md) included a Phase 2 optimization table (`posture_cache`) that was never migrated to the canonical data model in Session 2.

**Canonical Source Hierarchy Violation:**
- `data-model-specification.md` = canonical for ALL database tables
- `system-architecture.md` = derivative document
- Derivative documents cannot define tables not in canonical source

**Result:** `posture_cache` exists in derivative doc but not in canonical source = inconsistency.

---

## Validation Gate Failure

This bug would have been caught by the validation gate checklist:

**Section 1.1: Table Definitions**
- [ ] Do all table definitions in derivative documents match `data-model-specification.md`?

**Expected Result:** FAIL — `posture_cache` table in `system-architecture.md` is not in `data-model-specification.md`.

**Why It Wasn't Caught:** Validation gate was created AFTER architecture sessions. This is retroactive bug #10.

---

## Solution

### Option 1: Remove Phase 2 References from Phase 1 Architecture (RECOMMENDED)

**Rationale:**
- `posture_cache` is marked "optional Phase 2"
- `posture-aggregate` function is marked "optional Phase 2"
- Phase 1 architecture should only include Phase 1 features
- Canonical data model doesn't include this table → it doesn't exist for Phase 1

**Changes Required:**
1. Remove `posture_cache` from system architecture diagram
2. Update `posture-aggregate` function description to state "Deferred to Phase 2"
3. Remove schema definition from `system-architecture.md`
4. Keep as placeholder for Phase 2 planning (commented/noted)

---

### Option 2: Add to Canonical Data Model as Phase 2 (NOT RECOMMENDED for Phase 1)

**Rationale:**
- Would maintain consistency by adding table to canonical source
- But: Adds scope creep to Phase 1
- But: Table isn't needed for Phase 1 functionality

**Changes Required:**
1. Add `posture_cache` table to `data-model-specification.md`
2. Mark as Phase 2 in canonical source
3. Exclude from Phase 1 migration SQL

**Rejected:** Adds unnecessary complexity. Phase 2 features shouldn't be in Phase 1 architecture.

---

## Implemented Fix

**Selected:** Option 1 — Remove Phase 2 references from Phase 1 architecture

### Change 1: Update System Architecture Diagram

**Before:**
```
│  │  │  decisions   │  │  discovery_  │  │  posture_cache    │   │  │
│  │  │  (canonical) │  │  jobs        │  │  (optional Phase2)│   │  │
```

**After:**
```
│  │  │  decisions   │  │  discovery_  │  │  export_jobs      │   │  │
│  │  │  (canonical) │  │  jobs        │  │                   │   │  │
```

**Rationale:** Show only Phase 1 tables. `export_jobs` is actually in canonical data model and used in Phase 1.

---

### Change 2: Update Edge Functions Description

**Before:**
```markdown
**`posture-aggregate` (optional, Phase 2):**
- **Flow:**
  1. Aggregate high-risk decisions
  2. Calculate governance gaps
  3. Cache results in `posture_cache` table
- **Purpose:** Speed up Decision Authority Graph queries
```

**After:**
```markdown
**`posture-aggregate` (Deferred to Phase 2):**
- **Purpose:** Pre-calculate and cache posture metrics for faster dashboard loading
- **Rationale:** Phase 1 uses real-time aggregation via `get_posture_overview()` PostgreSQL function
- **Phase 2 Enhancement:** Add caching layer if performance requires (posture queries < 500ms without cache)
- **Note:** Not included in Phase 1 scope
```

**Rationale:** Clearly communicate Phase 2 deferral, explain why it's not needed in Phase 1.

---

### Change 3: Remove Schema Definition

**Before:**
```sql
#### `posture_cache` (optional, Phase 2)
CREATE TABLE posture_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  metric TEXT NOT NULL,
  value JSONB NOT NULL,
  calculated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

**After:**
```markdown
#### Phase 2 Enhancements (Not in Phase 1)

**`posture_cache` table:**
- Deferred to Phase 2
- Purpose: Cache pre-calculated posture metrics
- See `data-model-specification.md` for canonical Phase 1 schema
```

**Rationale:** Remove schema definition from derivative document. Phase 2 schema will be added to canonical source when Phase 2 is planned.

---

### Change 4: Update REST API Endpoints Section

**Before:**
```markdown
- `GET /functions/v1/posture-aggregate` - Get cached posture
```

**After:**
```markdown
### Phase 1 Edge Functions:
- `POST /functions/v1/discovery-orchestrate` - Start discovery
- `POST /functions/v1/export-pdf` - Generate PDF

### Phase 2 (Deferred):
- `GET /functions/v1/posture-aggregate` - Pre-calculate posture metrics (not needed in Phase 1)
```

**Rationale:** Separate Phase 1 and Phase 2 endpoints clearly.

---

## Impact Assessment

### Before Fix
- ❌ `posture_cache` table in diagram but not in canonical data model
- ❌ `posture-aggregate` function references non-existent table
- ❌ Schema definition in derivative doc violates canonical hierarchy
- ❌ Phase 2 features mixed with Phase 1 architecture

### After Fix
- ✅ System architecture diagram shows only Phase 1 tables
- ✅ Phase 2 features clearly marked as deferred
- ✅ No schema definitions in derivative documents
- ✅ Canonical source hierarchy respected
- ✅ Phase 1 scope clear and unambiguous

---

## Validation

**Canonical Source Check:**
```bash
# Verify posture_cache is NOT in canonical data model
grep "posture_cache" _bmad-output/planning-artifacts/architecture/data-model-specification.md
# Result: No matches (CORRECT)

# Verify system-architecture.md no longer defines schema
grep "CREATE TABLE posture_cache" _bmad-output/planning-artifacts/architecture/system-architecture.md
# Result: No matches (CORRECT)
```

**Phase 1 Tables (Canonical):**
1. ✅ `decisions` — In canonical data model
2. ✅ `discovery_jobs` — In canonical data model
3. ✅ `export_jobs` — In canonical data model
4. ❌ `posture_cache` — NOT in canonical data model (correctly excluded)

---

## Lessons Learned

1. **Phase separation matters:** Phase 2 features shouldn't appear in Phase 1 architecture, even as "optional"
2. **Canonical hierarchy is critical:** Derivative documents cannot define tables not in canonical source
3. **Validation gates work:** This bug would have been caught by Section 1.1 of validation checklist
4. **Real-time > premature optimization:** Phase 1 uses `get_posture_overview()` function for real-time aggregation. Cache only if performance requires it.

---

## Related Documents

- `CANONICAL-SOURCE-HIERARCHY.md` — Canonical source hierarchy rules
- `VALIDATION-GATE-CHECKLIST.md` — Section 1.1 would catch this
- `data-model-specification.md` — Canonical source (no posture_cache)
- `system-architecture.md` — Derivative document (fixed to remove posture_cache)

---

## Sign-off

**Bug Severity:** Medium (consistency violation, but Phase 2 feature)  
**Fix Complexity:** Low (remove references from derivative doc)  
**Testing Required:** None (documentation fix only)  
**Status:** ✅ FIXED

**Validator:** Architecture Team  
**Date:** 2026-01-07

