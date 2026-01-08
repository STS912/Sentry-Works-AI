# Bug Fix: Inconsistent Risk Calculation Logic for Medium Risk

**Date:** 2026-01-07  
**Bug ID:** #12  
**Severity:** Medium (Logic fragility, maintainability issue)  
**Type:** Cross-document consistency / Logic pattern inconsistency  
**Discovered:** During user-reported issue verification

---

## Problem Statement

The risk calculation logic for `'medium'` risk level is documented inconsistently across two files:

1. **`discovery-engine-architecture.md`**: Uses two separate `if` statements checking `(automated + internal)` and `(automated + missing governance)` independently
2. **`data-model-specification.md`**: Correctly combines these as a single `if` with an OR condition

**Impact:**
- Logic fragility: If someone modifies one condition without the other, behavior could change unexpectedly
- Semantic misleading: Separate checks don't clearly communicate the OR relationship
- Maintenance burden: Two places to update for the same logical condition
- Canonical source violation: Derivative document doesn't match canonical specification

---

## Evidence

### Location 1: discovery-engine-architecture.md (Fragile Pattern)

**File:** `discovery-engine-architecture.md:1266-1280`

```typescript
// Medium: Automated + internal data
if (
  authority_level === 'automated' &&
  data_classes.includes('internal')
) {
  return 'medium';
}

// Medium: Automated + missing governance
if (
  authority_level === 'automated' &&
  governance_state === 'missing'
) {
  return 'medium';
}
```

**Issues:**
- ❌ Two separate if statements for the same outcome
- ❌ Duplicates `authority_level === 'automated'` check
- ❌ Unclear that these are alternative conditions (OR relationship)
- ❌ Fragile: Modifying one without the other creates inconsistency

---

### Location 2: data-model-specification.md (Correct Pattern)

**File:** `data-model-specification.md:162-165`

```typescript
// Medium: Automated + internal data OR automated + missing governance
if (authority === 'automated' && 
    (dataClasses.includes('internal') || governance === 'missing')) {
  return 'medium';
}
```

**Advantages:**
- ✅ Single if statement (DRY principle)
- ✅ Clear OR relationship in comment and code
- ✅ Checks `automated` once, then evaluates alternatives
- ✅ Less fragile: Single location to modify condition
- ✅ Canonical source (data model specification)

---

## Root Cause

**The discovery-engine-architecture.md was written before the data-model-specification.md** established the canonical risk calculation logic. The derivative document used a more verbose pattern that, while functionally equivalent, is semantically misleading and less maintainable.

**Result:** Two implementations of the same logic = inconsistency and fragility.

---

## Validation Gate Failure

This bug would have been caught by the validation gate checklist:

**Section 4.1: Code Examples Match Specifications**
- [ ] Do code examples use correct logic patterns?
- [ ] Are alternative conditions combined with OR instead of separate if statements?

**Expected Result:** FAIL — `discovery-engine-architecture.md` uses separate if statements for medium risk, but `data-model-specification.md` combines them with OR.

**Why It Wasn't Caught:** Validation gate was created AFTER architecture sessions. This is retroactive bug #12.

---

## Functional Equivalence Analysis

**Both implementations produce the same result:**

**Scenario 1:** `authority_level === 'automated'` AND `data_classes.includes('internal')`
- Separate checks: First if matches → returns 'medium' ✅
- Combined OR: `automated && (internal || missing)` → returns 'medium' ✅

**Scenario 2:** `authority_level === 'automated'` AND `governance_state === 'missing'`
- Separate checks: Second if matches → returns 'medium' ✅
- Combined OR: `automated && (internal || missing)` → returns 'medium' ✅

**Scenario 3:** `authority_level === 'automated'` AND BOTH `internal` AND `missing`
- Separate checks: First if matches → returns 'medium' ✅
- Combined OR: `automated && (internal || missing)` → returns 'medium' ✅

**Scenario 4:** `authority_level !== 'automated'`
- Separate checks: Neither if matches → returns 'low' ✅
- Combined OR: Condition fails → returns 'low' ✅

**Conclusion:** Functionally equivalent BUT structurally fragile.

---

## Fragility Example

**Dangerous Scenario:** Developer modifies only the first condition:

```typescript
// ❌ FRAGILE: Someone updates first condition but forgets second
// Medium: Automated + internal OR sensitive data (NEW)
if (
  authority_level === 'automated' &&
  (data_classes.includes('internal') || data_classes.includes('sensitive'))  // CHANGED
) {
  return 'medium';
}

// Medium: Automated + missing governance
if (
  authority_level === 'automated' &&
  governance_state === 'missing'  // UNCHANGED - now inconsistent!
) {
  return 'medium';
}
```

**Result:** The two conditions are now inconsistent. The first allows `sensitive` data, but the second doesn't check for it. The logic is now split and confusing.

**With Combined OR (Correct):**
```typescript
// ✅ ROBUST: Single location to modify
// Medium: Automated + internal/sensitive data OR automated + missing governance
if (authority === 'automated' && 
    (dataClasses.includes('internal') || 
     dataClasses.includes('sensitive') ||  // CHANGED in one place
     governance === 'missing')) {
  return 'medium';
}
```

**Result:** Single modification point, clear OR relationship, no inconsistency possible.

---

## Solution

### Establish Canonical Source

**Canonical Source:** `data-model-specification.md`

**Rationale:**
1. Data model specification is canonical for all business logic
2. Combined OR pattern is more maintainable
3. Clear semantic intent (alternative conditions)
4. Single point of modification

**Derivative Source:** `discovery-engine-architecture.md`

**Action:** Update `discovery-engine-architecture.md` to use combined OR pattern matching canonical specification.

---

## Implemented Fix

### Change: Update discovery-engine-architecture.md

**Before (Fragile):**
```typescript
// Medium: Automated + internal data
if (
  authority_level === 'automated' &&
  data_classes.includes('internal')
) {
  return 'medium';
}

// Medium: Automated + missing governance
if (
  authority_level === 'automated' &&
  governance_state === 'missing'
) {
  return 'medium';
}
```

**After (Robust):**
```typescript
// Medium: Automated + internal data OR automated + missing governance
if (
  authority_level === 'automated' &&
  (data_classes.includes('internal') || governance_state === 'missing')
) {
  return 'medium';
}
```

**Changes:**
1. Combined two if statements into one
2. Used OR operator to show alternative conditions
3. Grouped alternatives with parentheses for clarity
4. Updated comment to reflect OR relationship
5. Matches canonical specification pattern

---

## Impact Assessment

### Before Fix
- ❌ Two separate if statements for medium risk
- ❌ Duplicated `authority_level === 'automated'` check
- ❌ Unclear OR relationship
- ❌ Fragile: Modifications to one condition could miss the other
- ❌ Inconsistent with canonical specification

### After Fix
- ✅ Single if statement (DRY principle)
- ✅ Clear OR relationship in code and comment
- ✅ Robust: Single location to modify medium risk logic
- ✅ Consistent with canonical specification
- ✅ Easier to maintain and understand

---

## Code Quality Principles

**DRY (Don't Repeat Yourself):**
- Before: `authority_level === 'automated'` checked twice
- After: Checked once, then evaluates alternatives

**Clear Intent:**
- Before: Separate checks don't communicate OR relationship
- After: OR operator explicitly shows alternatives

**Maintainability:**
- Before: Two places to update for medium risk logic
- After: One place to update

**Consistency:**
- Before: Doesn't match canonical specification
- After: Matches canonical specification exactly

---

## Validation

**Canonical Source Check:**
```bash
# Verify both files now use combined OR pattern
grep -A 5 "Medium: Automated" _bmad-output/planning-artifacts/architecture/discovery-engine-architecture.md
grep -A 5 "Medium: Automated" _bmad-output/planning-artifacts/architecture/data-model-specification.md
# Result: Both should show combined OR pattern (CORRECT)
```

**Functional Equivalence Test:**
```typescript
// Test cases to verify behavior unchanged
const testCases = [
  { authority: 'automated', data: ['internal'], governance: 'approved', expected: 'medium' },
  { authority: 'automated', data: ['public'], governance: 'missing', expected: 'medium' },
  { authority: 'automated', data: ['internal'], governance: 'missing', expected: 'medium' },
  { authority: 'advisory', data: ['internal'], governance: 'missing', expected: 'low' },
];

// Both implementations should pass all test cases
testCases.forEach(test => {
  const result = calculateRiskLevel(test.authority, test.data, test.governance);
  console.assert(result === test.expected, `Failed: ${JSON.stringify(test)}`);
});
```

---

## Related Best Practices

### Combining Alternative Conditions

**❌ Don't:**
```typescript
if (condition1 && option_a) return result;
if (condition1 && option_b) return result;
if (condition1 && option_c) return result;
```

**✅ Do:**
```typescript
if (condition1 && (option_a || option_b || option_c)) return result;
```

### Communicating OR Relationships

**❌ Don't:**
```typescript
// Check for internal data
if (data.includes('internal')) { /* ... */ }
// Check for sensitive data
if (data.includes('sensitive')) { /* ... */ }
```

**✅ Do:**
```typescript
// Check for internal OR sensitive data
if (data.includes('internal') || data.includes('sensitive')) { /* ... */ }
```

---

## Lessons Learned

1. **Alternative conditions should use OR, not separate if statements:** Even when functionally equivalent, separate checks obscure the relationship and create fragility
2. **Business logic consistency is critical:** Risk calculation is core business logic and must be identical across all documents
3. **Code patterns communicate intent:** Combined OR explicitly shows "these are alternative ways to trigger the same outcome"
4. **Canonical specifications prevent drift:** Having a single source of truth for business logic prevents inconsistencies

---

## Related Documents

- `CANONICAL-SOURCE-HIERARCHY.md` — Data model specification is canonical for business logic
- `data-model-specification.md` — Canonical risk calculation logic (combined OR pattern)
- `discovery-engine-architecture.md` — Derivative document (updated to match canonical)
- `VALIDATION-GATE-CHECKLIST.md` — Section 4.1 would catch this (code example quality)

---

## Sign-off

**Bug Severity:** Medium (maintainability and fragility issue)  
**Fix Complexity:** Low (combine two if statements into one)  
**Testing Required:** Functional equivalence test (ensure behavior unchanged)  
**Status:** ✅ FIXED

**Validator:** Architecture Team  
**Date:** 2026-01-07

