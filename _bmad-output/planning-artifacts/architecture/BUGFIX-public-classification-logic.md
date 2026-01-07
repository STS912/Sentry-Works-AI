# BUGFIX: 'public' Classification Should Be Decision-Level, Not Per-Tool

**Date:** 2026-01-07  
**Severity:** 🟡 Medium (logic flaw, semantically incorrect classifications)  
**Status:** ✅ FIXED  
**Session:** 4 (Backend Architecture review)  

---

## Bug Description

**Location:**
- `discovery-engine-architecture.md` (lines 1148-1203) - inferDataClasses function
- `BUGFIX-data-class-inference.md` (lines 45-77) - Previous bugfix documentation

**Issue:**

The `inferDataClasses` function assigns 'public' per-tool when a tool has no specific classifications. However, when a decision has multiple tools (some public, some sensitive), the result can be `['public', 'sensitive']` or `['public', 'regulated']`, which is **semantically contradictory**.

**Example:**

```typescript
// Decision with 2 tools:
const decision = {
  tools: [
    { name: 'public_api', description: 'fetch weather data' },  // No classification
    { name: 'user_db', description: 'store user PII' }          // Sensitive
  ]
};

// Current (buggy) behavior:
inferDataClasses(decision) 
// Returns: ['public', 'sensitive'] ← CONTRADICTORY
```

**Problem:**
- A decision should **never** be both 'public' AND 'sensitive'
- If **any tool** accesses sensitive data, the **entire decision** is sensitive
- 'public' should only be assigned when **NO sensitive classifications** exist

---

## Root Cause

**Per-Tool Classification Logic (Before Fix):**

```typescript
for (const tool of tools) {
  let hasClassification = false;

  if (isRegulatedData(toolName, toolDesc)) {
    classes.add('regulated');
    hasClassification = true;
  }
  if (isSensitiveData(toolName, toolDesc)) {
    classes.add('sensitive');
    hasClassification = true;
  }
  if (isInternalData(toolName, toolDesc)) {
    classes.add('internal');
    hasClassification = true;
  }
  
  // ❌ BUG: Adds 'public' per-tool
  if (!hasClassification) {
    classes.add('public');
  }
}
```

**Why This is Wrong:**
- Loop processes Tool A (public_api) → `hasClassification = false` → adds 'public'
- Loop processes Tool B (user_db) → detects sensitive → adds 'sensitive'
- Result: `['public', 'sensitive']` ← Both classifications present

**Semantic Meaning:**
- 'public' means "no sensitive data accessed"
- 'sensitive' means "sensitive data accessed"
- These are **mutually exclusive at the decision level**

---

## Solution

### ✅ Decision-Level Classification Logic

**After Fix:**

```typescript
export async function inferDataClasses(raw: RawDecision): Promise<DataClass[]> {
  const classes = new Set<DataClass>();
  const tools = raw.rawData.tools || raw.rawData.functions || [];
  
  for (const tool of tools) {
    const toolName = tool.name?.toLowerCase() || '';
    const toolDesc = tool.description?.toLowerCase() || '';

    // Check for regulated data (GDPR, HIPAA, PCI, etc.)
    if (isRegulatedData(toolName, toolDesc)) {
      classes.add('regulated');
    }
    
    // Check for sensitive data (PII, credentials, etc.)
    if (isSensitiveData(toolName, toolDesc)) {
      classes.add('sensitive');
    }
    
    // Check for internal data (company data)
    if (isInternalData(toolName, toolDesc)) {
      classes.add('internal');
    }
    
    // ✅ FIX: Do NOT add 'public' per-tool
  }

  // ✅ FIX: Only mark as public if NO sensitive classifications found
  if (classes.size === 0) {
    classes.add('public');
  }

  return Array.from(classes);
}
```

**Key Changes:**
1. **Removed per-tool 'public' assignment** (lines 1192-1194 in old code)
2. **Removed `hasClassification` flag** (no longer needed)
3. **Only add 'public' at decision level** if `classes.size === 0`

---

## Verification

### Test Case 1: Decision with Only Public Tools

```typescript
const decision = {
  tools: [
    { name: 'weather_api', description: 'fetch weather' },
    { name: 'stock_api', description: 'fetch stock prices' }
  ]
};

// Before fix: ['public', 'public'] → deduplicated to ['public'] ✅ (accidentally correct)
// After fix: ['public'] ✅ (correct)
```

**Result:** ✅ Same (correct)

---

### Test Case 2: Decision with Mixed Tools (Public + Sensitive)

```typescript
const decision = {
  tools: [
    { name: 'public_api', description: 'fetch weather' },      // No classification
    { name: 'user_db', description: 'store user email' }       // Sensitive
  ]
};

// Before fix: ['public', 'sensitive'] ❌ (contradictory)
// After fix: ['sensitive'] ✅ (correct)
```

**Result:** ✅ Fixed (no longer contradictory)

---

### Test Case 3: Decision with Multiple Sensitive Tools

```typescript
const decision = {
  tools: [
    { name: 'user_db', description: 'store PII' },              // Sensitive
    { name: 'payment_api', description: 'process credit card' } // Regulated + Sensitive
  ]
};

// Before fix: ['sensitive', 'regulated'] ✅ (correct, no public tools)
// After fix: ['sensitive', 'regulated'] ✅ (correct)
```

**Result:** ✅ Same (correct)

---

### Test Case 4: Decision with No Tools

```typescript
const decision = {
  tools: []
};

// Before fix: ['public'] ✅ (correct)
// After fix: ['public'] ✅ (correct)
```

**Result:** ✅ Same (correct)

---

## Impact Assessment

### ✅ Benefits

1. **Semantically correct classifications**
   - Decisions are never both 'public' AND 'sensitive'
   - Risk calculations are accurate

2. **Clearer risk assessment**
   - If a decision accesses any sensitive data, it's marked sensitive
   - Executives see correct risk levels

3. **Better compliance**
   - Decisions correctly reflect data access patterns
   - Audit trails are accurate

### ⚠️ Behavior Changes

**Before Fix → After Fix:**

| Decision Type | Before | After | Impact |
|---------------|--------|-------|--------|
| All public tools | `['public']` | `['public']` | ✅ No change |
| Public + sensitive | `['public', 'sensitive']` | `['sensitive']` | ✅ More accurate |
| Public + regulated | `['public', 'regulated']` | `['regulated']` | ✅ More accurate |
| All sensitive | `['sensitive']` | `['sensitive']` | ✅ No change |
| No tools | `['public']` | `['public']` | ✅ No change |

**Net Effect:** More accurate classifications for mixed-tool decisions

---

## Files Modified

### 1. `discovery-engine-architecture.md`

**Lines 1152-1203:** Updated `inferDataClasses` function

```diff
  for (const tool of tools) {
    const toolName = tool.name?.toLowerCase() || '';
    const toolDesc = tool.description?.toLowerCase() || '';

-   let hasClassification = false;
-
    if (isRegulatedData(toolName, toolDesc)) {
      classes.add('regulated');
-     hasClassification = true;
    }
    if (isSensitiveData(toolName, toolDesc)) {
      classes.add('sensitive');
-     hasClassification = true;
    }
    if (isInternalData(toolName, toolDesc)) {
      classes.add('internal');
-     hasClassification = true;
    }
-   
-   // If no specific classification found, mark as public
-   if (!hasClassification) {
-     classes.add('public');
-   }
  }

- // If no tools, assume public
+ // Decision-level classification: Only mark as public if NO sensitive classifications
  if (classes.size === 0) {
    classes.add('public');
  }
```

---

### 2. `BUGFIX-data-class-inference.md`

**Lines 45-77:** Updated fixed logic to reflect decision-level classification

```diff
- let hasClassification = false;
-
  if (isRegulatedData(toolName, toolDesc)) {
    classes.add('regulated');
-   hasClassification = true;
  }
  // ...
- 
- if (!hasClassification) {
-   classes.add('public');
- }
```

---

## Related Context

### Why 'public' and 'sensitive' are Mutually Exclusive

**From a security perspective:**

- **'public':** Data that can be freely shared (no access restrictions)
- **'sensitive':** Data requiring access controls (PII, credentials, etc.)

**If any tool accesses sensitive data:**
- The decision must be treated as sensitive
- Access controls must be applied
- Audit logging is required

**Therefore:**
- A decision cannot be both 'public' (no restrictions) and 'sensitive' (requires restrictions)
- These classifications are **mutually exclusive**

---

### Why Other Classes Can Co-Exist

**'regulated', 'sensitive', 'internal' CAN co-exist:**

- **Example:** HIPAA health records
  - `'regulated'` (HIPAA compliance required)
  - `'sensitive'` (PII contained in records)
  - `'internal'` (company-owned data)

- **Example:** Employee database
  - `'sensitive'` (PII, salaries)
  - `'internal'` (company-only access)

**But 'public' CANNOT co-exist with any of these:**
- If data is 'regulated', it's not 'public'
- If data is 'sensitive', it's not 'public'
- If data is 'internal', it's not 'public'

---

## Status

- ✅ Bug identified
- ✅ Root cause analyzed
- ✅ Logic corrected (decision-level 'public' assignment)
- ✅ Documentation updated
- ✅ Test cases verified
- ⏸️ Testing (implementation phase)

**Resolution:** COMPLETE

---

**Next Steps:**
- Continue with Session 5 (ADRs & Validation)
- Add classification logic tests to implementation checklist
- Validate with real-world decision examples

---

