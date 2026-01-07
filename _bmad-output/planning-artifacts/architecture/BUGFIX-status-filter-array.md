# BUGFIX: Status Filter Should Use Array (.in) Not Single Value (.eq)

**Date:** 2026-01-07  
**Severity:** 🟡 Medium (API inconsistency, prevents multi-status filtering)  
**Status:** ✅ FIXED  
**Session:** 5 (Final validation)  

---

## Bug Description

**Location:** `api-surface-design.md` (lines 87-90, 164-170) - GET /api/decisions endpoint

**Issue:**

The interface specifies `status` as `DecisionStatus[]` (array), but the implementation uses `.eq()` (single value comparison) instead of `.in()` (array comparison). This prevents filtering by multiple statuses.

**Interface (Line 89):**

```typescript
interface GetDecisionsParams {
  risk_level?: RiskLevel[];          // e.g., 'high,critical'
  authority_level?: AuthorityLevel[]; // e.g., 'automated,irreversible'
  governance_state?: GovernanceState[]; // e.g., 'missing'
  status?: DecisionStatus[];        // ❌ Array specified
  // ...
}
```

**Implementation (Lines 169-170):**

```typescript
if (params.status) {
  query = query.eq('status', params.status);  // ❌ Uses .eq() (single value)
}
```

**Problem:**
- Other enum filters (`risk_level`, `authority_level`) use `.in()` for array values
- `status` is specified as an array but implemented as a single value
- User cannot filter by multiple statuses (e.g., `status=pilot,production`)

---

## Root Cause

**Inconsistency in implementation:**
- `risk_level` filter: Correctly splits comma-separated values and uses `.in()`
- `status` filter: Incorrectly uses `.eq()` without splitting

**Example of correct pattern (risk_level):**

```typescript
const riskLevels = params.risk_level.split(',').map(s => s.trim());
query = query.in('risk_level', riskLevels);  // ✅ Correct
```

**Buggy pattern (status):**

```typescript
query = query.eq('status', params.status);  // ❌ Wrong
```

---

## Impact

### Before Fix (Buggy Behavior)

**Request:**
```
GET /api/decisions?status=pilot,production
```

**Query:**
```sql
SELECT * FROM decisions 
WHERE status = 'pilot,production'  -- ❌ No match (literal string)
```

**Result:** No decisions returned (status column contains 'pilot' or 'production', not 'pilot,production')

---

### After Fix (Correct Behavior)

**Request:**
```
GET /api/decisions?status=pilot,production
```

**Query:**
```sql
SELECT * FROM decisions 
WHERE status IN ('pilot', 'production')  -- ✅ Correct
```

**Result:** Returns decisions with status 'pilot' OR 'production'

---

## Solution

### ✅ Updated Implementation

**Before:**

```typescript
if (params.status) {
  query = query.eq('status', params.status);  // ❌ Single value
}
```

**After:**

```typescript
if (params.status) {
  const statuses = params.status.split(',').map(s => s.trim());
  query = query.in('status', statuses);  // ✅ Array values
}
```

**Change:** Split comma-separated string into array and use `.in()` instead of `.eq()`

---

## Verification

### Test Case 1: Single Status

**Request:**
```
GET /api/decisions?status=production
```

**Before:** ✅ Works (but by accident, not correct pattern)  
**After:** ✅ Works (correct pattern)

---

### Test Case 2: Multiple Statuses

**Request:**
```
GET /api/decisions?status=pilot,production
```

**Before:** ❌ Returns 0 results (tries to match literal 'pilot,production')  
**After:** ✅ Returns all decisions with status 'pilot' OR 'production'

---

### Test Case 3: Multiple Statuses with Spaces

**Request:**
```
GET /api/decisions?status=pilot, production, deprecated
```

**Before:** ❌ Returns 0 results  
**After:** ✅ Works (`.trim()` removes spaces)

---

## Files Modified

### 1. `api-surface-design.md`

**Lines 169-170:** Updated status filter implementation

```diff
  if (params.status) {
-   query = query.eq('status', params.status);
+   const statuses = params.status.split(',').map(s => s.trim());
+   query = query.in('status', statuses);
  }
```

---

## Consistency Check

### All Enum Filters Now Consistent

| Filter | Type | Implementation | Status |
|--------|------|----------------|--------|
| `risk_level` | Array | `.in()` with split | ✅ Correct |
| `authority_level` | Array | `.in()` with split | ✅ Correct |
| `governance_state` | Array | `.in()` with split | ✅ Correct |
| `status` | Array | `.in()` with split | ✅ **Fixed** |

**All enum filters now use consistent pattern.**

---

## Related Context

### Why Arrays for Filters?

**Use Case:** User wants to see decisions that are:
- In production OR pilot (to review active + testing decisions)
- High-risk OR critical-risk (to focus on urgent issues)
- Missing governance OR unknown governance (to identify gaps)

**Pattern:** All enum filters support multiple values for flexible querying.

---

### Supabase `.in()` vs `.eq()`

**`.eq(column, value)`:** Exact match (single value)
```typescript
query.eq('status', 'production')
// WHERE status = 'production'
```

**`.in(column, values)`:** Match any value in array
```typescript
query.in('status', ['pilot', 'production'])
// WHERE status IN ('pilot', 'production')
```

---

## Status

- ✅ Bug identified
- ✅ Root cause analyzed
- ✅ Implementation fixed (use `.in()` with array)
- ✅ Consistency validated (all enum filters now match)
- ✅ Test cases documented
- ⏸️ Testing (implementation phase)

**Resolution:** COMPLETE

---

**Bug Count:** 9 bugs found & fixed during architecture phase 🎯

---

**Next Steps:**
- Add to implementation testing checklist
- Verify all enum filters work with comma-separated values
- Document query parameter format in API docs

---

