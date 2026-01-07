# Bug Fix: Inconsistent `FrameworkAdapter` Interface Definitions

**Date:** 2026-01-07  
**Bug ID:** #11  
**Severity:** High (Implementation blocker — developers cannot implement both versions)  
**Type:** Cross-document consistency / Canonical source violation  
**Discovered:** During user-reported issue verification

---

## Problem Statement

The `FrameworkAdapter` interface is defined differently in two documents:

1. **`discovery-engine-architecture.md`** (lines 390-416): Minimal interface with 4 properties/methods
2. **`adapter-interface-specification.md`** (lines 38-104): Extended interface with 9 properties/methods

**Impact:**
- Developers cannot implement both versions simultaneously
- Implementation will fail TypeScript compilation if they import from the wrong source
- Violates canonical source hierarchy (duplicate interface definitions)
- Method signature mismatch will cause runtime errors

---

## Evidence

### Definition 1: discovery-engine-architecture.md (Minimal)

**File:** `discovery-engine-architecture.md:391-416`

```typescript
export interface FrameworkAdapter {
  /**
   * Adapter name (for logging, metrics)
   */
  readonly name: string;

  /**
   * Detect decisions from codebase
   * @param codebase - Source code files
   * @returns Array of detected decisions (raw format)
   */
  detect(codebase: Codebase): Promise<RawDecision[]>;  // ❌ Missing options parameter

  /**
   * Get coverage metrics
   * @returns Coverage statistics for this adapter
   */
  getCoverage(): AdapterCoverage;

  /**
   * Get confidence score for a detected decision
   * @param decision - Raw decision to evaluate
   * @returns Confidence score (0-1)
   */
  getConfidence(decision: RawDecision): number;
}
```

**Properties/Methods (4):**
- ✅ `name`
- ✅ `detect()` — ❌ Missing `options?: DetectionOptions` parameter
- ✅ `getCoverage()`
- ✅ `getConfidence()`

**Missing (5):**
- ❌ `displayName`
- ❌ `version`
- ❌ `supportedExtensions`
- ❌ `validate()`
- ❌ `isFrameworkPresent?()`

---

### Definition 2: adapter-interface-specification.md (Extended/Canonical)

**File:** `adapter-interface-specification.md:38-104`

```typescript
export interface FrameworkAdapter {
  /**
   * Unique identifier for this adapter (e.g., 'langchain', 'openai')
   */
  readonly name: string;

  /**
   * Human-readable display name (e.g., 'LangChain', 'OpenAI')
   */
  readonly displayName: string;

  /**
   * Adapter version (semantic versioning)
   */
  readonly version: string;

  /**
   * Supported file extensions (e.g., ['.py', '.ts', '.js'])
   */
  readonly supportedExtensions: string[];

  /**
   * Detect AI decisions from a codebase.
   * 
   * @param codebase - Source code files to scan
   * @param options - Optional configuration
   * @returns Array of detected decisions (raw format)
   * @throws AdapterError if critical failure occurs
   */
  detect(
    codebase: Codebase,
    options?: DetectionOptions  // ✅ Has optional options parameter
  ): Promise<RawDecision[]>;

  /**
   * Get coverage metrics for the last detection run.
   * Call after detect() completes.
   * 
   * @returns Coverage statistics
   */
  getCoverage(): AdapterCoverage;

  /**
   * Calculate confidence score for a detected decision.
   * 
   * @param decision - Raw decision to evaluate
   * @returns Confidence score (0-1)
   */
  getConfidence(decision: RawDecision): number;

  /**
   * Validate that the adapter can run in the current environment.
   * Check for required dependencies, tools, etc.
   * 
   * @returns Validation result with errors if any
   */
  validate(): Promise<AdapterValidation>;

  /**
   * Optional: Detect if this framework is present in the codebase.
   * Used for auto-detection of which adapters to run.
   * 
   * @param codebase - Source code files
   * @returns true if framework detected, false otherwise
   */
  isFrameworkPresent?(codebase: Codebase): Promise<boolean>;
}
```

**Properties/Methods (9):**
- ✅ `name`
- ✅ `displayName`
- ✅ `version`
- ✅ `supportedExtensions`
- ✅ `detect(codebase, options?)` — With optional parameter
- ✅ `getCoverage()`
- ✅ `getConfidence()`
- ✅ `validate()`
- ✅ `isFrameworkPresent?()` — Optional method

---

## Root Cause

**Session 1 architecture document included a simplified interface definition** before the detailed interface specification was created in the dedicated `adapter-interface-specification.md` document.

**Canonical Source Hierarchy Violation:**
- `adapter-interface-specification.md` = dedicated specification document for adapter interfaces (should be canonical)
- `discovery-engine-architecture.md` = high-level architecture document (derivative)
- Derivative document redefined the interface instead of referencing the canonical specification

**Result:** Two incompatible interface definitions = implementation blocker.

---

## Validation Gate Failure

This bug would have been caught by the validation gate checklist:

**Section 3.1: Type Consistency**
- [ ] Do TypeScript interfaces in derivative documents match specification documents?
- [ ] Are interfaces imported from canonical source or redefined?

**Expected Result:** FAIL — `FrameworkAdapter` interface in `discovery-engine-architecture.md` is redefined instead of imported from `adapter-interface-specification.md`.

**Why It Wasn't Caught:** Validation gate was created AFTER architecture sessions. This is retroactive bug #11.

---

## Implementation Impact

### Scenario 1: Developer Implements Minimal Interface

```typescript
// Developer reads discovery-engine-architecture.md
class LangChainAdapter implements FrameworkAdapter {
  readonly name = 'langchain';
  
  detect(codebase: Codebase): Promise<RawDecision[]> {  // ❌ Missing options parameter
    // ...
  }
  
  getCoverage(): AdapterCoverage { /* ... */ }
  getConfidence(decision: RawDecision): number { /* ... */ }
  
  // ❌ Missing: displayName, version, supportedExtensions, validate(), isFrameworkPresent()
}

// TypeScript Error: Class 'LangChainAdapter' incorrectly implements interface 'FrameworkAdapter'
// - Property 'displayName' is missing
// - Property 'version' is missing
// - Property 'supportedExtensions' is missing
// - Property 'validate' is missing
// - Types of property 'detect' are incompatible (missing options parameter)
```

### Scenario 2: Developer Implements Extended Interface

```typescript
// Developer reads adapter-interface-specification.md
class LangChainAdapter implements FrameworkAdapter {
  readonly name = 'langchain';
  readonly displayName = 'LangChain';
  readonly version = '1.0.0';
  readonly supportedExtensions = ['.py', '.ts', '.js'];
  
  detect(codebase: Codebase, options?: DetectionOptions): Promise<RawDecision[]> {  // ✅ Correct
    // ...
  }
  
  getCoverage(): AdapterCoverage { /* ... */ }
  getConfidence(decision: RawDecision): number { /* ... */ }
  validate(): Promise<AdapterValidation> { /* ... */ }
  isFrameworkPresent(codebase: Codebase): Promise<boolean> { /* ... */ }
}

// ✅ Compiles successfully
```

**If both documents are used:**
- Confusion about which interface to implement
- Implementation failures
- Wasted development time

---

## Solution

### Establish Canonical Source

**Canonical Source:** `adapter-interface-specification.md`

**Rationale:**
1. Dedicated specification document (purpose-built for interface definition)
2. More complete interface (9 properties/methods vs 4)
3. Better documentation (detailed JSDoc comments, examples)
4. Referenced by multiple architecture documents
5. Named "specification" (clear intent as authoritative source)

**Derivative Source:** `discovery-engine-architecture.md`

**Action:** Update `discovery-engine-architecture.md` to reference canonical specification instead of redefining the interface.

---

## Implemented Fix

### Change 1: Update discovery-engine-architecture.md

**Before:**
```typescript
// framework-adapter.ts

export interface FrameworkAdapter {
  readonly name: string;
  detect(codebase: Codebase): Promise<RawDecision[]>;
  getCoverage(): AdapterCoverage;
  getConfidence(decision: RawDecision): number;
}
```

**After:**
```typescript
// framework-adapter.ts
// See adapter-interface-specification.md for complete interface definition

/**
 * Framework Adapter Interface
 * 
 * All adapters must implement the FrameworkAdapter interface defined in
 * adapter-interface-specification.md (canonical source).
 * 
 * Key methods:
 * - detect(codebase, options?): Promise<RawDecision[]> - Detect decisions from code
 * - getCoverage(): AdapterCoverage - Get coverage metrics
 * - getConfidence(decision): number - Calculate confidence score
 * - validate(): Promise<AdapterValidation> - Validate environment
 * - isFrameworkPresent?(codebase): Promise<boolean> - Auto-detect framework (optional)
 * 
 * Required properties:
 * - name: string - Adapter identifier
 * - displayName: string - Human-readable name
 * - version: string - Semantic version
 * - supportedExtensions: string[] - File extensions
 * 
 * @see adapter-interface-specification.md for full interface definition
 */
import type { FrameworkAdapter } from './framework-adapter.interface';
```

**Rationale:** Remove duplicate interface definition. Replace with reference to canonical source.

---

### Change 2: Add Canonical Header to adapter-interface-specification.md

**Before:**
```markdown
# Discovery Adapter Interface Specification

**Date:** 2026-01-07  
**Purpose:** Reference specification for implementing framework adapters  
**Target Audience:** Backend engineers implementing discovery engine  
**Status:** ✅ READY FOR IMPLEMENTATION
```

**After:**
```markdown
# Discovery Adapter Interface Specification

---
**Document Type:** 🟢 CANONICAL SOURCE  
**Domain:** Framework Adapter Interfaces & Types  
**Authority:** This document is the source of truth for all adapter interfaces, type definitions, and implementation contracts.  
**Last Updated:** 2026-01-07  
**Hierarchy:** See `CANONICAL-SOURCE-HIERARCHY.md` for conflict resolution protocol  
---

**Date:** 2026-01-07  
**Purpose:** Reference specification for implementing framework adapters  
**Target Audience:** Backend engineers implementing discovery engine  
**Status:** ✅ READY FOR IMPLEMENTATION
```

**Rationale:** Mark as canonical source to prevent future inconsistencies.

---

### Change 3: Update Canonical Source Hierarchy Document

**Add to:** `CANONICAL-SOURCE-HIERARCHY.md`

**Section:** Session 1 Documents — Full Authority

```markdown
### 📄 `adapter-interface-specification.md`

**Canonical Authority For:**
- All framework adapter interfaces (`FrameworkAdapter`, `RawDecision`, etc.)
- All adapter-related type definitions (`Codebase`, `DetectionOptions`, `AdapterCoverage`, etc.)
- All adapter implementation contracts
- All adapter validation rules

**Other documents MUST reference this for:**
- Adapter interface implementations (must match canonical interface exactly)
- Type imports for adapter-related types
- Adapter implementation examples (must match canonical signatures)
```

**Rationale:** Establish `adapter-interface-specification.md` as canonical for adapter interfaces.

---

## Impact Assessment

### Before Fix
- ❌ Two incompatible `FrameworkAdapter` interface definitions
- ❌ `detect()` method signature mismatch (missing `options` parameter)
- ❌ Missing 5 properties/methods in minimal interface
- ❌ Developers cannot implement both versions
- ❌ TypeScript compilation will fail

### After Fix
- ✅ Single canonical interface definition
- ✅ All adapter implementations reference canonical source
- ✅ `detect()` method signature consistent (with optional `options` parameter)
- ✅ All 9 properties/methods defined
- ✅ TypeScript compilation will succeed
- ✅ Clear reference to canonical source in derivative document

---

## Validation

**Canonical Source Check:**
```bash
# Verify adapter-interface-specification.md has canonical header
grep "🟢 CANONICAL SOURCE" _bmad-output/planning-artifacts/architecture/adapter-interface-specification.md
# Result: Match found (CORRECT)

# Verify discovery-engine-architecture.md references canonical source
grep "adapter-interface-specification.md" _bmad-output/planning-artifacts/architecture/discovery-engine-architecture.md
# Result: Match found (CORRECT)

# Verify no duplicate interface definition
grep "export interface FrameworkAdapter" _bmad-output/planning-artifacts/architecture/discovery-engine-architecture.md
# Result: No matches (CORRECT - removed duplicate)
```

**Interface Completeness:**
1. ✅ `name` — In canonical interface
2. ✅ `displayName` — In canonical interface
3. ✅ `version` — In canonical interface
4. ✅ `supportedExtensions` — In canonical interface
5. ✅ `detect(codebase, options?)` — In canonical interface (with optional parameter)
6. ✅ `getCoverage()` — In canonical interface
7. ✅ `getConfidence()` — In canonical interface
8. ✅ `validate()` — In canonical interface
9. ✅ `isFrameworkPresent?()` — In canonical interface (optional)

---

## Related Inconsistencies (Fixed in Same Update)

### Issue 1: `RawDecision.source` Structure

**In discovery-engine-architecture.md:**
```typescript
source: {
  file: string;
  line: number;
}
```

**In adapter-interface-specification.md:**
```typescript
source: {
  file: string;
  line: number;
  column?: number;  // Additional optional field
}
```

**Fix:** Use canonical definition (with optional `column` field).

---

### Issue 2: `RawDecision.metadata` Differences

**In discovery-engine-architecture.md:**
```typescript
metadata: {
  framework: string;
  timestamp: string;
}
```

**In adapter-interface-specification.md:**
```typescript
metadata: {
  framework: string;
  frameworkVersion?: string;
  adapterVersion: string;
  detectedAt: string;
  confidence?: number;
}
```

**Fix:** Use canonical definition (more complete metadata).

---

## Lessons Learned

1. **Specification documents should be created first:** Interface specifications should be defined before high-level architecture to prevent duplication
2. **Never redefine interfaces:** Derivative documents should import/reference, never redefine
3. **Method signatures matter:** Even small differences (like optional parameters) break implementations
4. **Canonical headers prevent confusion:** Clear marking of canonical sources prevents developers from using wrong definitions

---

## Related Documents

- `CANONICAL-SOURCE-HIERARCHY.md` — Updated to include adapter-interface-specification.md
- `adapter-interface-specification.md` — Canonical source (added canonical header)
- `discovery-engine-architecture.md` — Derivative document (removed duplicate, added reference)
- `VALIDATION-GATE-CHECKLIST.md` — Section 3.1 would catch this

---

## Sign-off

**Bug Severity:** High (implementation blocker)  
**Fix Complexity:** Medium (requires canonical source establishment + reference updates)  
**Testing Required:** TypeScript compilation test for adapter implementations  
**Status:** ✅ FIXED

**Validator:** Architecture Team  
**Date:** 2026-01-07

