# Bug Fix: Data Class Inference Logic

**Date:** 2026-01-07  
**Issue:** Multiple data class assignment bug  
**Status:** ✅ FIXED  
**File:** `discovery-engine-architecture.md`

---

## Issue Description

The `inferDataClasses` function used `if/else if` conditions, which prevented a single tool from being classified with multiple data classes. However:

1. **Database schema** defines `data_classes` as `TEXT[]` (array)
2. **Type signature** returns `DataClass[]` (array)
3. **Risk calculation** uses `.includes()` to check for multiple classes
4. **Real-world case:** A tool could legitimately be both `regulated` AND `sensitive` (e.g., HIPAA health records containing PII)

### Original Logic (INCORRECT)

```typescript
// Check for regulated data
if (isRegulatedData(toolName, toolDesc)) {
  classes.add('regulated');
}
// Check for sensitive data
else if (isSensitiveData(toolName, toolDesc)) {  // ❌ Never runs if regulated = true
  classes.add('sensitive');
}
// Check for internal data
else if (isInternalData(toolName, toolDesc)) {   // ❌ Never runs if above matches
  classes.add('internal');
}
// Default to public
else {
  classes.add('public');
}
```

**Problem:** If a tool triggers `isRegulatedData()`, it would ONLY get `['regulated']`, even if it also matches `isSensitiveData()`.

---

## Fix Applied

Changed `else if` to independent `if` statements to allow multiple classifications, and moved 'public' assignment to decision-level:

### Fixed Logic (CORRECT)

```typescript
for (const tool of tools) {
  const toolName = tool.name?.toLowerCase() || '';
  const toolDesc = tool.description?.toLowerCase() || '';

  // Check for regulated data (GDPR, HIPAA, PCI, etc.)
  if (isRegulatedData(toolName, toolDesc)) {
    classes.add('regulated');
  }
  
  // Check for sensitive data (PII, credentials, etc.)
  // Note: Can co-exist with regulated (e.g., HIPAA health records are both)
  if (isSensitiveData(toolName, toolDesc)) {
    classes.add('sensitive');
  }
  
  // Check for internal data (company data)
  // Note: Can co-exist with other classes
  if (isInternalData(toolName, toolDesc)) {
    classes.add('internal');
  }
  
  // Note: Do NOT add 'public' per-tool; only at decision level
}

// Decision-level classification: Only mark as public if NO sensitive classifications
if (classes.size === 0) {
  classes.add('public');
}
```

---

## Examples

### Example 1: HIPAA Health Records Tool

**Tool:** `get_patient_medical_history`  
**Keywords:** "patient", "medical", "hipaa"

**Before fix:** `['regulated']` ❌  
**After fix:** `['regulated', 'sensitive', 'internal']` ✅

**Risk Calculation:**
- `authority_level: 'automated'` + `data_classes.includes('regulated')` → **HIGH** risk

---

### Example 2: Credit Card Processing Tool

**Tool:** `process_payment`  
**Keywords:** "credit_card", "pci", "payment"

**Before fix:** `['regulated']` ❌  
**After fix:** `['regulated', 'sensitive']` ✅

**Risk Calculation:**
- `authority_level: 'irreversible'` + `data_classes.includes('regulated')` → **CRITICAL** risk

---

### Example 3: Employee Database Tool

**Tool:** `query_employee_records`  
**Keywords:** "employee", "email", "internal"

**Before fix:** `['sensitive']` (if checked before internal) ❌  
**After fix:** `['sensitive', 'internal']` ✅

**Risk Calculation:**
- `authority_level: 'automated'` + `data_classes.includes('sensitive')` → **HIGH** risk

---

### Example 4: Public API Tool

**Tool:** `fetch_public_data`  
**Keywords:** "public", "api"

**Before fix:** `['public']` ✅ (worked correctly)  
**After fix:** `['public']` ✅ (still correct)

**Risk Calculation:**
- `authority_level: 'automated'` + `data_classes: ['public']` → **LOW** risk

---

## Verification

### Risk Calculation Logic (Already Correct)

The risk calculation logic was already correctly using `.includes()`:

```typescript
// Critical: Irreversible + regulated data
if (
  authority_level === 'irreversible' &&
  data_classes.includes('regulated')  // ✅ Correctly checks for regulated in array
) {
  return 'critical';
}

// High: Automated + sensitive/regulated data
if (
  authority_level === 'automated' &&
  (data_classes.includes('sensitive') || data_classes.includes('regulated'))  // ✅ Correct
) {
  return 'high';
}
```

This logic works correctly with multiple data classes:
- `['regulated', 'sensitive']` → Both checks pass
- `['sensitive', 'internal']` → Sensitive check passes
- `['internal']` → Only internal check passes

---

## Impact Assessment

### Correctness ✅
- **Before:** Incorrect classification (only first match)
- **After:** Correct classification (all applicable classes)

### Risk Calculation ✅
- **Before:** Potentially underestimated risk (missing sensitive/regulated flags)
- **After:** Accurate risk assessment (considers all data classes)

### Performance ✅
- **Before:** 1-3 function calls per tool (early exit)
- **After:** 3 function calls per tool (all checks run)
- **Impact:** Negligible (keyword matching is fast)

### Breaking Changes ❌
- No breaking changes
- Only improves accuracy

---

## Testing Recommendations

### Unit Tests to Add

```typescript
describe('inferDataClasses', () => {
  it('should assign multiple data classes to HIPAA health records', async () => {
    const decision = createMockDecision({
      tools: [{
        name: 'get_patient_health_records',
        description: 'Retrieve HIPAA-protected patient medical history'
      }]
    });

    const classes = await inferDataClasses(decision);

    expect(classes).toContain('regulated');  // HIPAA
    expect(classes).toContain('sensitive');  // PII/health data
    expect(classes).toContain('internal');   // Patient data
    expect(classes).not.toContain('public');
  });

  it('should assign multiple data classes to credit card tool', async () => {
    const decision = createMockDecision({
      tools: [{
        name: 'process_credit_card_payment',
        description: 'Process PCI-compliant credit card transactions'
      }]
    });

    const classes = await inferDataClasses(decision);

    expect(classes).toContain('regulated');  // PCI
    expect(classes).toContain('sensitive');  // Credit card data
    expect(classes.length).toBeGreaterThanOrEqual(2);
  });

  it('should assign public only when no other classes match', async () => {
    const decision = createMockDecision({
      tools: [{
        name: 'fetch_public_api_data',
        description: 'Fetch data from public API'
      }]
    });

    const classes = await inferDataClasses(decision);

    expect(classes).toEqual(['public']);
  });
});
```

---

## Documentation Updates

### Added Comments

Added comprehensive comments explaining the multiple classification behavior:

```typescript
// Note: Each tool can be assigned MULTIPLE data classes (not mutually exclusive)
// Examples:
// - HIPAA health records: ['regulated', 'sensitive', 'internal']
// - Credit card processing: ['regulated', 'sensitive']
// - Employee database: ['sensitive', 'internal']
// - Public API: ['public']
```

---

## Conclusion

**Status:** ✅ Bug fixed  
**Severity:** Medium (affected risk calculation accuracy)  
**Impact:** Positive (improves classification accuracy)  
**Breaking Changes:** None  
**Testing Required:** Unit tests for multiple data class scenarios

The fix ensures that tools accessing multiple types of sensitive data (e.g., HIPAA health records that are both regulated and contain PII) are correctly classified with all applicable data classes, leading to more accurate risk assessments.

---

