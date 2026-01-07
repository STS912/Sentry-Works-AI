# Validation Gate Checklist — Cross-Document Consistency

**Date:** 2026-01-07  
**Status:** ACTIVE — Use this checklist between all architecture sessions  
**Owner:** Architecture Team  
**Trigger:** After each architecture session completes, before proceeding to next session

---

## Purpose

This checklist ensures cross-document consistency in architecture artifacts. It prevents the documentation drift that led to 9 bugs found during architecture review.

**Problem Solved:** Sessions were produced in isolation without validation. This checklist catches contradictions immediately, not retroactively.

**When to Use:**
- ✅ After each architecture session completes
- ✅ Before proceeding to next session
- ✅ Before creating epics/stories (Phase 3.2)
- ✅ Before implementation begins (Phase 4)
- ✅ After any canonical document update

---

## Validation Gate Protocol

### Pre-Validation Setup

**Before starting validation:**

1. ✅ Identify all documents created/updated in this session
2. ✅ Identify canonical documents referenced
3. ✅ Assign one validator (not the document author if possible)
4. ✅ Allocate 30-60 minutes for validation

### Validation Execution

**Run through all applicable sections below:**

1. ✅ Schema Consistency (Section 1)
2. ✅ API Contract Consistency (Section 2)
3. ✅ Type Consistency (Section 3)
4. ✅ Implementation Consistency (Section 4)
5. ✅ Cross-Reference Validity (Section 5)
6. ✅ Enum Value Consistency (Section 6)

### Post-Validation

**After validation:**

1. ✅ Document any issues found in `BUGFIX-*.md`
2. ✅ Fix all issues before proceeding to next session
3. ✅ Update validation log (bottom of this document)
4. ✅ Sign off: Validator name + date

---

## Section 1: Schema Consistency

**Canonical Source:** `data-model-specification.md`

**Validation Questions:**

### 1.1 Table Definitions

- [ ] Do all table definitions in derivative documents match `data-model-specification.md`?
- [ ] Are column names spelled identically (case-sensitive)?
- [ ] Are column types identical (`TIMESTAMPTZ` not `TIMESTAMP`, `TEXT` not `VARCHAR`, etc.)?
- [ ] Are nullable/NOT NULL constraints consistent?
- [ ] Are default values identical?

**How to Check:**
```bash
# Extract table definitions from all docs
grep -A 20 "CREATE TABLE" _bmad-output/planning-artifacts/architecture/*.md

# Compare column types
grep -E "(TIMESTAMP|TEXT|UUID|INTEGER)" _bmad-output/planning-artifacts/architecture/*.md | grep -v "TIMESTAMPTZ"
```

**Common Issues:**
- `TIMESTAMP` vs `TIMESTAMPTZ` (always use `TIMESTAMPTZ`)
- `VARCHAR` vs `TEXT` (always use `TEXT`)
- Missing `NOT NULL` constraints
- Inconsistent default values

---

### 1.2 Enum Definitions

- [ ] Are all enum values in derivative documents a subset of canonical enums?
- [ ] Are enum values spelled identically (case-sensitive)?
- [ ] Are enum orders consistent (matters for PostgreSQL)?

**Canonical Enums (data-model-specification.md):**
- `decision_type`: `routing`, `transformation`, `generation`, `evaluation`, `orchestration`, `retrieval`
- `authority_level`: `constrained`, `supervised`, `autonomous`
- `data_class`: `public`, `internal`, `sensitive`, `regulated`
- `governance_state`: `approved`, `missing`, `flagged`, `review_required`, `unknown`
- `risk_level`: `low`, `medium`, `high`, `critical`
- `decision_status`: `draft`, `production`, `deprecated`, `archived`

**How to Check:**
```bash
# Find all enum references
grep -E "(decision_type|authority_level|data_class|governance_state|risk_level|decision_status)" \
  _bmad-output/planning-artifacts/architecture/*.md | grep -v "^data-model"
```

**Common Issues:**
- Misspelled enum values (`autonomous` vs `autonomuos`)
- Missing enum values in conditionals
- Invalid enum values in examples

---

### 1.3 Constraints

- [ ] Are all CHECK constraints from canonical spec present in migration SQL?
- [ ] Are all FOREIGN KEY constraints documented and implemented?
- [ ] Are all UNIQUE constraints consistent?

**Key Constraints to Validate:**
- `data_classes` CHECK constraint: `<@ ARRAY['public', 'internal', 'sensitive', 'regulated']::TEXT[]`
- `discovery_jobs.status` CHECK: `IN ('pending', 'running', 'complete', 'failed')`
- `export_jobs.status` CHECK: `IN ('pending', 'running', 'complete', 'failed')`

**How to Check:**
```bash
# Find documented constraints
grep -A 3 "CHECK" _bmad-output/planning-artifacts/architecture/data-model-specification.md

# Find migration SQL
grep "CHECK" _bmad-output/planning-artifacts/architecture/data-model-specification.md | grep "CREATE TABLE" -A 20
```

**Common Issues:**
- Documented constraints not in migration SQL
- Migration SQL constraints not in documentation
- CHECK constraints with wrong enum values

---

### 1.4 Indexes

- [ ] Are all documented indexes present in migration SQL?
- [ ] Are index column orders consistent?
- [ ] Are partial indexes correctly specified?

**How to Check:**
```bash
# Find all index definitions
grep -E "CREATE INDEX" _bmad-output/planning-artifacts/architecture/*.md
```

**Common Issues:**
- Indexes on non-existent tables
- Indexes referencing wrong column names
- Missing indexes for foreign keys

---

## Section 2: API Contract Consistency

**Canonical Source:** `api-surface-design.md`

**Validation Questions:**

### 2.1 Endpoint Definitions

- [ ] Do all API endpoint references in derivative documents match `api-surface-design.md`?
- [ ] Are HTTP methods consistent (GET, POST, PUT, DELETE)?
- [ ] Are URL paths spelled identically?
- [ ] Are authentication requirements consistent?

**How to Check:**
```bash
# Extract API endpoints from all docs
grep -E "(GET|POST|PUT|DELETE) /api" _bmad-output/planning-artifacts/architecture/*.md
```

**Common Issues:**
- Path inconsistencies (`/api/decisions` vs `/decisions`)
- HTTP method mismatches (spec says POST, impl uses GET)
- Missing authentication annotations

---

### 2.2 Request Schemas

- [ ] Do query parameters in implementations match specification?
- [ ] Are request body schemas consistent?
- [ ] Are required vs optional fields consistent?
- [ ] Are validation rules identical?

**Key Endpoints to Validate:**
- `GET /api/decisions`: `limit`, `offset`, `risk_level`, `status`, `governance_state` query params
- `POST /api/discovery/trigger`: `github_repo`, `branch` body params
- `POST /api/export/pdf`: `filters`, `options` body params

**How to Check:**
```bash
# Find query parameters
grep -A 10 "Query Parameters" _bmad-output/planning-artifacts/architecture/api-surface-design.md

# Find implementations
grep -A 20 "supabase.from" _bmad-output/planning-artifacts/architecture/api-surface-design.md
```

**Common Issues:**
- Hardcoded pagination (`.range(0, 99)` instead of using `limit`/`offset`)
- Missing query parameter handling
- Required fields not validated

---

### 2.3 Response Schemas

- [ ] Do response types match PostgreSQL function returns?
- [ ] Are nested object structures consistent?
- [ ] Are array types correctly specified?
- [ ] Are timestamp formats consistent (ISO 8601)?

**Key Response to Validate:**
- `GET /api/posture/overview`: Must include `governance_gaps_by_risk` breakdown
- `GET /api/decisions`: Must return array of decision objects matching `decisions` table schema
- `POST /api/discovery/trigger`: Must return job object matching `discovery_jobs` table schema

**How to Check:**
```bash
# Compare API response to database schema
# API: GET /api/decisions → decisions table
# API: GET /api/posture/overview → get_posture_overview() function
```

**Common Issues:**
- API response missing fields from database schema
- Frontend expecting fields not in API response
- Type mismatches (string vs number, object vs array)

---

### 2.4 Async/Sync Behavior

- [ ] Are async operations correctly specified (202 Accepted)?
- [ ] Do sync operations return appropriate status codes (200 OK)?
- [ ] Are polling patterns documented for async operations?
- [ ] Are `status` fields consistent for job tracking?

**Async Operations to Validate:**
- `POST /api/discovery/trigger`: Returns `202 Accepted` with `job_id`
- `POST /api/export/pdf`: Returns `202 Accepted` with `export_id`
- `GET /api/discovery/jobs/{id}`: Polls for status (`pending`, `running`, `complete`, `failed`)

**How to Check:**
```bash
# Find async endpoint implementations
grep -B 5 -A 15 "202" _bmad-output/planning-artifacts/architecture/api-surface-design.md
```

**Common Issues:**
- Spec says async (202), implementation is sync (200)
- No polling endpoint for async operations
- Status values inconsistent with enum

---

## Section 3: Type Consistency

**Canonical Sources:** `data-model-specification.md` + `api-surface-design.md`

**Validation Questions:**

### 3.1 Frontend Types Match API Types

- [ ] Do TypeScript interfaces in frontend architecture match API response schemas?
- [ ] Are enum types imported from canonical source or redefined?
- [ ] Are array types consistently `Type[]` not `Array<Type>`?

**How to Check:**
```typescript
// Compare:
// API: GET /api/decisions → DecisionResponse
// Frontend: Decision interface

// Should match exactly or frontend should import from API types
```

**Common Issues:**
- Frontend redefines types instead of importing
- Field name mismatches (camelCase vs snake_case)
- Missing fields in frontend types

---

### 3.2 Database Types Match API Types

- [ ] Do API request bodies match database table insert requirements?
- [ ] Do API responses match database table columns?
- [ ] Are enum values consistent across database and API?

**How to Check:**
```sql
-- Database: decisions table has `governance_gaps_by_risk` JSONB
-- API: GET /api/posture/overview returns `governance_gaps_by_risk` object
```

**Common Issues:**
- API returns aggregate, frontend expects breakdown
- Database stores array, API returns string
- Missing fields in API that exist in database

---

## Section 4: Implementation Consistency

**Validation Questions:**

### 4.1 Code Examples Match Specifications

- [ ] Do Supabase query examples use correct column names?
- [ ] Do Edge Function implementations follow API specification?
- [ ] Are error handling patterns consistent?

**How to Check:**
```bash
# Find code examples
grep -A 30 "```typescript" _bmad-output/planning-artifacts/architecture/api-surface-design.md
```

**Common Issues:**
- Example code uses old column names
- Example code missing error handling
- Example code has hardcoded values instead of parameters

---

### 4.2 Filter Implementation

- [ ] Are enum filters using `.in()` for arrays, not `.eq()` for strings?
- [ ] Are multi-value parameters split correctly (comma-separated)?
- [ ] Are filter validations consistent with enum definitions?

**Key Filters to Validate:**
- `risk_level` filter: Should use `.in(['high', 'critical'])` for array
- `status` filter: Should split comma-separated string and use `.in()`
- `governance_state` filter: Should validate against enum values

**How to Check:**
```typescript
// CORRECT:
const riskLevels = params.risk_level.split(',');
query = query.in('risk_level', riskLevels);

// INCORRECT:
query = query.eq('risk_level', params.risk_level); // Won't work for arrays
```

**Common Issues:**
- Using `.eq()` instead of `.in()` for multi-value filters
- Not splitting comma-separated strings
- Not validating enum values before querying

---

## Section 5: Cross-Reference Validity

**Validation Questions:**

### 5.1 Document Links

- [ ] Are all cross-references to other documents valid?
- [ ] Do linked documents exist at specified paths?
- [ ] Are line number references accurate?

**How to Check:**
```bash
# Find broken links
grep -E "\[.*\]\(.*\.md\)" _bmad-output/planning-artifacts/architecture/*.md | \
  while read line; do
    # Extract file path and verify it exists
    echo "$line"
  done
```

---

### 5.2 Canonical Source References

- [ ] Do derivative documents explicitly reference canonical sources?
- [ ] Are references to "canonical spec" pointing to correct documents?
- [ ] Are "see X for details" links valid?

**Expected References:**
- Frontend docs should reference `api-surface-design.md` for API contracts
- Backend docs should reference `data-model-specification.md` for schema
- Component docs should reference both for types

---

## Section 6: Enum Value Consistency

**Validation Questions:**

### 6.1 Enum Usage Across Documents

- [ ] Are enum values used consistently in conditionals?
- [ ] Are enum arrays correctly specified (`TEXT[]` in SQL, `string[]` in TS)?
- [ ] Are enum default values valid?

**How to Check:**
```bash
# Find all enum usage
for enum in decision_type authority_level data_class governance_state risk_level decision_status; do
  echo "=== $enum ==="
  grep -i "$enum" _bmad-output/planning-artifacts/architecture/*.md | grep -v "CREATE TYPE"
done
```

**Common Issues:**
- Invalid enum values in examples (`'high_risk'` vs `'high'`)
- Enum arrays missing values
- Default values not in enum definition

---

## Validation Results Template

### Session Validation Log

Use this template after each session validation:

```markdown
---
**Session:** [1-5]
**Date:** YYYY-MM-DD
**Validator:** [Name]
**Duration:** [Minutes]

**Documents Validated:**
- [ ] Document 1
- [ ] Document 2
- [ ] Document 3

**Issues Found:** [Number]
1. [Issue description + location]
2. [Issue description + location]

**Issues Fixed:** [Number]
1. [Fix description + PR/commit]
2. [Fix description + PR/commit]

**Sign-off:** ✅ All issues resolved. Session artifacts consistent.
---
```

---

## Quick Validation Script (Optional)

For faster validation, consider this bash script:

```bash
#!/bin/bash
# validation-gate.sh

echo "=== VALIDATION GATE: Architecture Consistency Check ==="

ARCH_DIR="_bmad-output/planning-artifacts/architecture"

echo "1. Checking for TIMESTAMP (should be TIMESTAMPTZ)..."
grep -n "TIMESTAMP[^Z]" "$ARCH_DIR"/*.md | grep -v "TIMESTAMPTZ"

echo "2. Checking for hardcoded pagination..."
grep -n "\.range(0, 99)" "$ARCH_DIR"/*.md

echo "3. Checking for .eq() on array fields..."
grep -n "\.eq('risk_level'" "$ARCH_DIR"/*.md
grep -n "\.eq('status'" "$ARCH_DIR"/*.md

echo "4. Checking for missing governance_gaps_by_risk..."
grep -n "governance_gaps[^_]" "$ARCH_DIR"/*.md

echo "5. Checking for CREATE INDEX on missing tables..."
grep -B 10 "CREATE INDEX.*export_jobs" "$ARCH_DIR"/*.md | grep -L "CREATE TABLE export_jobs"

echo "=== Validation complete. Review any issues above. ==="
```

---

## Success Criteria

**This validation gate succeeds when:**
- ✅ All sections completed for applicable domains
- ✅ Zero contradictions between canonical and derivative documents
- ✅ All cross-references valid
- ✅ All enum values consistent
- ✅ All implementations match specifications
- ✅ Validator signs off

---

## Related Documents

- `CANONICAL-SOURCE-HIERARCHY.md` — Defines canonical vs derivative documents
- `data-model-specification.md` — Canonical database schema
- `api-surface-design.md` — Canonical API contracts
- `PARTY-MODE-ARCHITECTURE-REVIEW-FEEDBACK.md` — Feedback that motivated this checklist

---

**Status:** ✅ ACTIVE — Use this checklist after every architecture session.  
**Next Action:** Execute retroactive validation on Sessions 1-5 (Action 3).

