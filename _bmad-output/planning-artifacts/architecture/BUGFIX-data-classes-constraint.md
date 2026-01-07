# Bug Fix: Missing CHECK Constraint for data_classes

**Date:** 2026-01-07  
**Issue:** Missing database constraint  
**Status:** ✅ FIXED  
**File:** `data-model-specification.md`

---

## Issue Description

The `decisions` table schema was missing the documented CHECK constraint for `data_classes`. The constraints section (line 260-263) specified that `data_classes` must be a subset of `['public', 'internal', 'sensitive', 'regulated']`, but this constraint was not included in:

1. The table schema definition (line 203)
2. The migration SQL (line 724)

**Impact:** Without this constraint, invalid data class values could be inserted into the database, violating the documented data model validation rules.

---

## Original Code (INCORRECT)

### Schema Definition (line 203)
```sql
data_classes TEXT[] NOT NULL DEFAULT '{}',
```

### Migration SQL (line 724)
```sql
data_classes TEXT[] NOT NULL DEFAULT '{}',
```

**Problem:** No validation - database would accept ANY values in the array, including:
```sql
-- These would be ACCEPTED (but shouldn't be)
INSERT INTO decisions (..., data_classes) VALUES (..., ARRAY['invalid', 'bad_value']);
INSERT INTO decisions (..., data_classes) VALUES (..., ARRAY['public', 'INVALID']);
```

---

## Fixed Code (CORRECT)

### Schema Definition
```sql
data_classes TEXT[] NOT NULL DEFAULT '{}' 
  CHECK (data_classes <@ ARRAY['public', 'internal', 'sensitive', 'regulated']::TEXT[]),
```

### Migration SQL
```sql
data_classes TEXT[] NOT NULL DEFAULT '{}' 
  CHECK (data_classes <@ ARRAY['public', 'internal', 'sensitive', 'regulated']::TEXT[]),
```

**Now:** Database enforces valid data class values at insertion time.

---

## PostgreSQL Operator Explanation

**`<@` operator:** "is contained by" (array subset check)

```sql
-- Examples
ARRAY['public']::TEXT[] <@ ARRAY['public', 'internal', 'sensitive', 'regulated']::TEXT[]
-- Returns: TRUE (public is in the allowed set)

ARRAY['regulated', 'sensitive']::TEXT[] <@ ARRAY['public', 'internal', 'sensitive', 'regulated']::TEXT[]
-- Returns: TRUE (both regulated and sensitive are in the allowed set)

ARRAY['invalid']::TEXT[] <@ ARRAY['public', 'internal', 'sensitive', 'regulated']::TEXT[]
-- Returns: FALSE (invalid is NOT in the allowed set)

ARRAY['public', 'invalid']::TEXT[] <@ ARRAY['public', 'internal', 'sensitive', 'regulated']::TEXT[]
-- Returns: FALSE (invalid is NOT in the allowed set)
```

**Constraint Behavior:**
- ✅ Allows empty array: `ARRAY[]::TEXT[]` or `'{}'`
- ✅ Allows valid single value: `ARRAY['public']`
- ✅ Allows valid multiple values: `ARRAY['regulated', 'sensitive', 'internal']`
- ❌ Rejects invalid values: `ARRAY['invalid']`
- ❌ Rejects mixed valid/invalid: `ARRAY['public', 'invalid']`

---

## Testing

### Test Cases

```sql
-- Test 1: Valid single value (SHOULD SUCCEED)
INSERT INTO decisions (name, workflow, decision_type, authority_level, data_classes)
VALUES ('Test 1', 'test', 'approve', 'automated', ARRAY['public']);
-- Expected: SUCCESS

-- Test 2: Valid multiple values (SHOULD SUCCEED)
INSERT INTO decisions (name, workflow, decision_type, authority_level, data_classes)
VALUES ('Test 2', 'test', 'approve', 'automated', ARRAY['regulated', 'sensitive', 'internal']);
-- Expected: SUCCESS

-- Test 3: Empty array (SHOULD SUCCEED)
INSERT INTO decisions (name, workflow, decision_type, authority_level, data_classes)
VALUES ('Test 3', 'test', 'approve', 'automated', ARRAY[]::TEXT[]);
-- Expected: SUCCESS

-- Test 4: Invalid value (SHOULD FAIL)
INSERT INTO decisions (name, workflow, decision_type, authority_level, data_classes)
VALUES ('Test 4', 'test', 'approve', 'automated', ARRAY['invalid']);
-- Expected: ERROR - new row for relation "decisions" violates check constraint

-- Test 5: Mixed valid/invalid (SHOULD FAIL)
INSERT INTO decisions (name, workflow, decision_type, authority_level, data_classes)
VALUES ('Test 5', 'test', 'approve', 'automated', ARRAY['public', 'invalid']);
-- Expected: ERROR - new row for relation "decisions" violates check constraint

-- Test 6: Case sensitivity (SHOULD FAIL)
INSERT INTO decisions (name, workflow, decision_type, authority_level, data_classes)
VALUES ('Test 6', 'test', 'approve', 'automated', ARRAY['Public']);
-- Expected: ERROR - case-sensitive, 'Public' != 'public'
```

---

## Impact Assessment

### Correctness ✅
- **Before:** No validation (any value accepted)
- **After:** Database-level validation (only valid values accepted)

### Data Integrity ✅
- **Before:** Risk of invalid data in production
- **After:** Database guarantees data integrity

### Performance ✅
- **Before:** No constraint check
- **After:** Constraint check on INSERT/UPDATE
- **Impact:** Negligible (array subset check is fast)

### Breaking Changes ❌
- No breaking changes for valid data
- **But:** If any existing invalid data exists, migration will FAIL
- **Mitigation:** Clean up data before applying migration (Phase 1 has no production data yet)

---

## Migration Strategy

### If Applying to Empty Database (Phase 1)
```sql
-- Just apply the migration with constraint
-- No issues since no existing data
CREATE TABLE decisions (...);
```

### If Applying to Database with Existing Data (Future)
```sql
-- Step 1: Check for invalid data
SELECT id, name, data_classes
FROM decisions
WHERE NOT (data_classes <@ ARRAY['public', 'internal', 'sensitive', 'regulated']::TEXT[]);

-- Step 2: Fix invalid data (if any)
UPDATE decisions
SET data_classes = ARRAY['unknown']::TEXT[]  -- Or correct values
WHERE NOT (data_classes <@ ARRAY['public', 'internal', 'sensitive', 'regulated']::TEXT[]);

-- Step 3: Add constraint
ALTER TABLE decisions
ADD CONSTRAINT data_classes_valid_values 
CHECK (data_classes <@ ARRAY['public', 'internal', 'sensitive', 'regulated']::TEXT[]);
```

---

## Related Issues

This fix complements the earlier bugfix for multiple data class assignment:
- **BUGFIX-data-class-inference.md:** Fixed classification logic to allow multiple data classes
- **BUGFIX-data-classes-constraint.md:** Fixed database constraint to enforce valid data classes

Together, these ensure:
1. Discovery engine can assign multiple valid data classes ✅
2. Database enforces that only valid data classes are stored ✅

---

## Documentation Updates

### Files Updated
1. ✅ `data-model-specification.md` - Schema definition (line 203)
2. ✅ `data-model-specification.md` - Migration SQL (line 724)

### Constraint Documented
The constraint was already documented in the "Constraints" section (line 260-263), but now it's actually **implemented** in the SQL.

---

## Conclusion

**Status:** ✅ Bug fixed  
**Severity:** High (data integrity issue)  
**Impact:** Positive (prevents invalid data)  
**Breaking Changes:** None (Phase 1 has no production data)  
**Testing Required:** Validation tests for constraint enforcement

The fix ensures that the database enforces the documented data class taxonomy, preventing invalid values from being inserted. This provides defense-in-depth alongside application-level validation.

---

## Example Error Message

When trying to insert invalid data, PostgreSQL will return:

```
ERROR:  new row for relation "decisions" violates check constraint "decisions_data_classes_check"
DETAIL:  Failing row contains (..., {invalid}, ...).
```

This clear error message helps developers quickly identify and fix data validation issues during development.

---

