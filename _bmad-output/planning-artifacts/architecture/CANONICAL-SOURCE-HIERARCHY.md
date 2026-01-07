# Canonical Source Hierarchy — Architecture Documentation

**Date:** 2026-01-07  
**Status:** ACTIVE — All implementation MUST follow this hierarchy  
**Owner:** Architecture Team  

---

## Purpose

This document establishes the canonical source hierarchy for Sentry AI architecture documentation. It resolves conflicts, prevents documentation drift, and ensures all implementation follows a single source of truth for each domain.

**Problem Solved:** During architecture sessions, we produced 22 documents with 9 cross-document inconsistencies (bugs). This hierarchy prevents future drift by establishing clear authority for each domain.

---

## Canonical Source Hierarchy

### **Rule: Session 2 = Source of Truth**

Session 2 artifacts are **canonical** for all data model and API contract decisions:

1. **`data-model-specification.md`** = Canonical for ALL schema, types, constraints, enums
2. **`api-surface-design.md`** = Canonical for ALL endpoints, contracts, validation, error handling

All other documents (Sessions 1, 3, 4, 5) are **derivative** and MUST reference these canonical sources. If a conflict exists between documents, **Session 2 wins**.

---

## Document Classification

### 🟢 Canonical Documents (Source of Truth)

These documents define the authoritative specification for their domain:

| Document | Domain | Authority |
|----------|--------|-----------|
| `data-model-specification.md` | Database schema, tables, enums, constraints, indexes, functions | **CANONICAL** |
| `api-surface-design.md` | REST API endpoints, request/response schemas, error handling, validation | **CANONICAL** |
| `adapter-interface-specification.md` | Framework adapter interfaces, type definitions, implementation contracts | **CANONICAL** |

**Implementation Rule:** Developers MUST implement exactly as specified in these documents. Any deviations require updating the canonical document first.

---

### 🟡 Derivative Documents (Reference Canonical)

These documents reference and build upon canonical sources but do NOT redefine them:

| Document | Purpose | References |
|----------|---------|------------|
| `system-architecture.md` | High-level system design, component diagrams, data flows | References `data-model-specification.md` for schema |
| `discovery-engine-architecture.md` | Discovery Engine logic, adapters, classification algorithms | References `adapter-interface-specification.md` for adapter interfaces, `data-model-specification.md` for types |
| `frontend-architecture.md` | Frontend patterns, state management, data flow | References `api-surface-design.md` for endpoints |
| `component-specification.md` | React component specs, props, state | References `api-surface-design.md` for API types |
| `backend-deployment-architecture.md` | Deployment, CI/CD, monitoring | References both canonical docs |
| `ADR-*.md` | Architecture decision records | References canonical docs for implementation details |
| `ARCHITECTURE-VALIDATION.md` | Validation checklist | Validates against canonical docs |
| `IMPLEMENTATION-READINESS.md` | Implementation plan | Uses canonical docs for task breakdown |

**Implementation Rule:** If a derivative document contradicts a canonical document, the canonical document is correct. Update the derivative document.

---

### 🔵 Process Documents (Metadata)

These documents track process, bugs, and decisions but do not define implementation:

| Document | Purpose |
|----------|---------|
| `ARCHITECTURE-DESIGN-PLAN.md` | Architecture phase plan |
| `DECISION-HIGH-RISK-PATHS-SCOPE.md` | Scope definition for high-risk paths |
| `SESSION-*-SUMMARY.md` | Session completion summaries |
| `BUGFIX-*.md` | Bug documentation and fixes |
| `PARTY-MODE-ARCHITECTURE-REVIEW-FEEDBACK.md` | Multi-agent review feedback |
| `CANONICAL-SOURCE-HIERARCHY.md` (this doc) | Canonical source hierarchy definition |

---

## Conflict Resolution Protocol

### When Documents Disagree

If you find a conflict between documents, follow this protocol:

1. **Identify the canonical document** for the domain (data model or API)
2. **Canonical document wins** — it defines the correct specification
3. **Update the derivative document** to match the canonical source
4. **Document the fix** in a `BUGFIX-*.md` file
5. **Add cross-reference** from derivative to canonical source

### Example Conflict Resolution

**Scenario:** `system-architecture.md` shows `TIMESTAMP` for `created_at`, but `data-model-specification.md` shows `TIMESTAMPTZ`.

**Resolution:**
1. Canonical: `data-model-specification.md` (Session 2)
2. Correct type: `TIMESTAMPTZ`
3. Action: Update `system-architecture.md` to use `TIMESTAMPTZ`
4. Document: `BUGFIX-timestamp-type-inconsistency.md`
5. Add reference: "See `data-model-specification.md` for canonical schema"

---

## Cross-Reference Requirements

### Canonical Documents

Canonical documents MUST:
- ✅ Include header: **"🟢 CANONICAL SOURCE — This document is the source of truth for [domain]"**
- ✅ Be comprehensive and complete for their domain
- ✅ Include version history and change log
- ✅ Be updated FIRST before any derivative documents

### Derivative Documents

Derivative documents MUST:
- ✅ Include header: **"🟡 DERIVATIVE DOCUMENT — References canonical sources: [list]"**
- ✅ Link to canonical documents when referencing schemas, APIs, types
- ✅ NOT redefine schemas, endpoints, or types from canonical sources
- ✅ Use references like: "See `data-model-specification.md` for full schema"

### Example Headers

**Canonical Document Header:**
```markdown
---
**Document Type:** 🟢 CANONICAL SOURCE  
**Domain:** Database Schema & Data Model  
**Authority:** This document is the source of truth for all database tables, enums, constraints, and types.  
**Last Updated:** 2026-01-07  
---
```

**Derivative Document Header:**
```markdown
---
**Document Type:** 🟡 DERIVATIVE DOCUMENT  
**References:**  
- `data-model-specification.md` (canonical schema)
- `api-surface-design.md` (canonical API contracts)  
**Authority:** This document builds upon canonical sources. In case of conflict, canonical sources win.  
**Last Updated:** 2026-01-07  
---
```

---

## Implementation Contract

### For Developers

When implementing Sentry AI:

1. **Start with canonical documents**
   - Read `data-model-specification.md` for schema
   - Read `api-surface-design.md` for API contracts

2. **Use derivative documents for context**
   - `discovery-engine-architecture.md` for business logic
   - `frontend-architecture.md` for patterns
   - `component-specification.md` for component details

3. **Resolve conflicts in favor of canonical**
   - If frontend spec contradicts API spec, API spec wins
   - If system architecture contradicts data model, data model wins

4. **Update canonical documents first**
   - Need to change a schema? Update `data-model-specification.md` first
   - Need to change an API? Update `api-surface-design.md` first
   - Then update derivative documents to match

---

## Validation Requirements

### Before Implementation

All architecture documents MUST pass validation:

1. **Cross-reference validation**: All derivative documents correctly reference canonical sources
2. **Consistency validation**: No contradictions between canonical and derivative documents
3. **Completeness validation**: All schemas, APIs, types defined in canonical documents

### During Implementation

Developers MUST:

1. **Verify canonical source** before implementing any feature
2. **Report conflicts** if derivative documents contradict canonical sources
3. **Update derivatives** if canonical sources change

---

## Change Management Protocol

### Updating Canonical Documents

To change a canonical document:

1. **Identify impact**: Which derivative documents reference this?
2. **Update canonical**: Make the change in `data-model-specification.md` or `api-surface-design.md`
3. **Update derivatives**: Update all referencing documents
4. **Validate consistency**: Run validation gate (see `VALIDATION-GATE-CHECKLIST.md`)
5. **Document change**: Add to change log in canonical document

### Updating Derivative Documents

To change a derivative document:

1. **Check canonical**: Does this conflict with a canonical source?
2. **If no conflict**: Update the derivative document
3. **If conflict**: Update canonical document first (see above)

---

## Session 2 Documents — Full Authority

### 📄 `data-model-specification.md`

**Canonical Authority For:**
- All table schemas (`decisions`, `discovery_jobs`, `export_jobs`)
- All enum definitions (`decision_type`, `authority_level`, `data_class`, `governance_state`, `risk_level`, `decision_status`)
- All constraints (CHECK, FOREIGN KEY, UNIQUE)
- All indexes and performance optimizations
- All PostgreSQL functions (`get_posture_overview`, `calculate_risk_level`)
- All migration SQL
- All sample data structures

**Other documents MUST reference this for:**
- API response types (derive from table schemas)
- Frontend component props (derive from table schemas)
- Discovery Engine output types (must match table schemas)
- Risk calculation logic (must match PostgreSQL functions)

---

### 📄 `api-surface-design.md`

**Canonical Authority For:**
- All REST API endpoints (paths, methods, authentication)
- All request schemas (query params, body schemas, validation rules)
- All response schemas (success, error, pagination)
- All error handling patterns (400, 401, 403, 404, 500)
- All validation rules (enum values, array lengths, required fields)
- All async patterns (202 Accepted, polling, status tracking)
- All implementation examples (Supabase queries, Edge Functions)

**Other documents MUST reference this for:**
- Frontend API calls (derive from request/response schemas)
- Component data fetching (derive from endpoint specifications)
- Backend implementation (implement exactly as specified)
- Testing contracts (test against these schemas)

---

### 📄 `adapter-interface-specification.md`

**Canonical Authority For:**
- All framework adapter interfaces (`FrameworkAdapter`, `RawDecision`, etc.)
- All adapter-related type definitions (`Codebase`, `DetectionOptions`, `AdapterCoverage`, `AdapterValidation`, etc.)
- All adapter implementation contracts
- All adapter validation rules
- All adapter method signatures (e.g., `detect(codebase, options?)`)

**Other documents MUST reference this for:**
- Adapter interface implementations (must match canonical interface exactly)
- Type imports for adapter-related types
- Adapter implementation examples (must match canonical signatures)
- Discovery Engine orchestration (must use canonical adapter interface)

**Key Interface:**
```typescript
export interface FrameworkAdapter {
  readonly name: string;
  readonly displayName: string;
  readonly version: string;
  readonly supportedExtensions: string[];
  detect(codebase: Codebase, options?: DetectionOptions): Promise<RawDecision[]>;
  getCoverage(): AdapterCoverage;
  getConfidence(decision: RawDecision): number;
  validate(): Promise<AdapterValidation>;
  isFrameworkPresent?(codebase: Codebase): Promise<boolean>;
}
```

---

## Quick Reference

**For Implementation:**
1. Schema question? → `data-model-specification.md`
2. API question? → `api-surface-design.md`
3. Adapter interface question? → `adapter-interface-specification.md`
4. Business logic question? → `discovery-engine-architecture.md` (but verify types against canonical)
5. Frontend pattern question? → `frontend-architecture.md` (but verify APIs against canonical)

**For Conflict Resolution:**
- Session 2 > Session 3 > Session 4 > Session 1
- Canonical > Derivative
- Specification > Implementation example

**For Updates:**
- Change schema? → Update `data-model-specification.md` first
- Change API? → Update `api-surface-design.md` first
- Change adapter interface? → Update `adapter-interface-specification.md` first
- Then update all derivatives

---

## Enforcement

This hierarchy is **MANDATORY** for all implementation work.

**Validation Gates:**
- ✅ Before Sprint 1: Retroactive validation of all documents (Action 3)
- ✅ Before each PR: Verify implementation matches canonical sources
- ✅ Before each release: Cross-document consistency check

**Accountability:**
- Architect: Owns canonical document accuracy
- Tech Lead: Enforces hierarchy during code review
- All Developers: Report conflicts when found

---

## Success Metrics

**This hierarchy succeeds when:**
- ✅ Zero contradictions between canonical and derivative documents
- ✅ All implementations match canonical specifications exactly
- ✅ Conflicts resolved in < 1 hour (clear authority)
- ✅ No "which document is correct?" questions during implementation
- ✅ Documentation drift eliminated (single source of truth per domain)

---

## Related Documents

- `VALIDATION-GATE-CHECKLIST.md` — Cross-document validation protocol
- `PARTY-MODE-ARCHITECTURE-REVIEW-FEEDBACK.md` — Feedback that motivated this hierarchy
- `data-model-specification.md` — Canonical data model
- `api-surface-design.md` — Canonical API surface
- `adapter-interface-specification.md` — Canonical adapter interfaces

---

**Status:** ✅ ACTIVE — This hierarchy is in effect as of 2026-01-07.  
**Next Action:** Update all documents with canonical/derivative headers (Action 2).

