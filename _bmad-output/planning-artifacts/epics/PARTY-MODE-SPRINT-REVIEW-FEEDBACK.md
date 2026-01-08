# Party Mode — Sprint Plan Review Feedback

**Date:** 2026-01-07  
**Phase:** 3.2 Epics & Stories (Review Session #2)  
**Review Type:** Multi-Agent Sprint Plan Review  
**Participants:** 5 handpicked agents (John, Bob, Amelia, Murat, Winston)  
**Duration:** ~45 minutes  
**Outcome:** ✅ Sprint plan revised and approved for execution

---

## Executive Summary

A handpicked team of 5 agents (PM, Scrum Master, Developer, Test Architect, Architect) reviewed the 7 epics, 29 user stories, and 4-week sprint plan. The review identified **6 critical adjustments** needed before implementation, resulting in a **revised sprint plan** optimized for solo dev + Day-10 MVP focus.

**Key Changes:**
1. **Added Sprint 0** for infrastructure setup (2-3 days)
2. **Reduced Sprint 1 from 31 → 24 points** (Day-10 MVP focused)
3. **Deferred PDF export** from Sprint 1 → Sprint 2
4. **Added fixtures-first testing strategy** (deterministic, audit-grade)
5. **Created 2 new user stories** (US-038, US-039)
6. **Adjusted velocity expectations** for solo dev (20% boost)

**Verdict:** ✅ **APPROVED FOR EXECUTION** — Sprint 0 starts immediately

---

## Review Team

### Participants

**📋 John (Product Manager)**
- **Focus:** User value, MVP scope, market positioning
- **Key contribution:** Validated Day-10 narrative alignment

**🏃 Bob (Scrum Master)**
- **Focus:** Sprint mechanics, story readiness, velocity
- **Key contribution:** Identified Sprint 1 overload, proposed Sprint 0

**💻 Amelia (Developer)**
- **Focus:** Implementation feasibility, technical risks
- **Key contribution:** Adjusted point estimates for solo dev + Supabase experience

**🧪 Murat (Test Architect)**
- **Focus:** Testing strategy, quality gates, risk coverage
- **Key contribution:** Proposed fixtures-first testing strategy

**🏗️ Winston (Architect)**
- **Focus:** Architecture alignment, technical debt, deployment
- **Key contribution:** Validated infrastructure setup approach

---

## Critical Feedback Themes

### 1. Sprint 1 Overload (Bob, Amelia, Winston)

**Issue Identified:**
- Sprint 1 was 31 points with infrastructure setup overhead
- First sprint with unknown team velocity
- Database setup blocks all downstream work

**Impact:**
- High risk of Sprint 1 failure
- Team morale damage if velocity missed
- Cascading delays to Sprint 2+

**Resolution:**
- ✅ Created Sprint 0 (2-3 days) for pure infrastructure setup
- ✅ Reduced Sprint 1 to 24 points (Day-10 MVP focused)
- ✅ Established Sprint 0 exit criteria (deploy-ready foundation)

---

### 2. Missing Infrastructure Stories (Winston, Amelia, Bob)

**Issue Identified:**
- No story for Supabase Edge Function deployment
- No story for CI/CD pipeline setup
- No story for environment config + secrets management
- No story for Sentry.io monitoring setup

**Impact:**
- Infrastructure setup hidden in US-007 (database schema)
- No clear ownership or acceptance criteria
- Risk of "works on my machine" failures

**Resolution:**
- ✅ Created Sprint 0 with explicit infrastructure checklist
- ✅ Sprint 0 exit criteria: Can deploy changes via CI/CD
- ✅ Separated infrastructure from feature work

---

### 3. Testing Strategy Incomplete (Murat, Amelia)

**Issue Identified:**
- "Write unit tests" too vague (no coverage target)
- No E2E test story
- No performance test story
- No error scenario coverage

**Impact:**
- Quality gates unclear
- Risk of regressions
- "Trust is the product" claim not backed by testing rigor

**Resolution:**
- ✅ Added US-034: Schema Validation Tests (3 pts)
- ✅ Added US-035: E2E Pipeline Tests (5 pts → 2 pts with fixtures)
- ✅ Added US-036: Deterministic Replay Tests (3 pts, Sprint 2)
- ✅ Established fixtures-first testing strategy

---

### 4. PDF Export Priority Misalignment (John, Amelia)

**Issue Identified:**
- PDF export marked P1 (Priority 1)
- But Day-10 MVP scope says "JSON + share link acceptable"
- PDF is 5 points of work for questionable Day-10 value

**Impact:**
- Sprint 1 carries unnecessary scope
- Delays core value delivery (posture graph)
- PDF is packaging, not core value

**Resolution:**
- ✅ Deferred US-019 (PDF Export, 5 pts) from Sprint 1 → Sprint 2
- ✅ Created US-039: JSON Export + Share Link (3 pts, Sprint 1)
- ✅ Day-10 demo uses JSON + share link (developer-friendly)

---

### 5. Sample Data Strategy Unclear (Amelia, Murat, John)

**Issue Identified:**
- US-009 (Sample Data) said "50+ sample decisions"
- But no spec for what those decisions represent
- No distinction between demo data vs test fixtures

**Impact:**
- Risk of creating data that doesn't prove the narrative
- Wasted effort on irrelevant test cases
- Demo data not useful for testing

**Resolution:**
- ✅ Established fixtures-first strategy:
  - 3-5 realistic AI workflows
  - 30-100 decision events
  - Includes: consequential decision, tool-calling agent, regulated data, authority drift
- ✅ Fixtures serve triple duty: demo + dev + test
- ✅ Added US-038: Real Workflow Validation (5 pts, Sprint 2) for Day-30 validation

---

### 6. Solo Dev Velocity Misestimated (Bob, Amelia)

**Issue Identified:**
- Story points estimated for 2-3 dev team
- Solo dev has lower context switching but higher responsibility
- Supabase experience not factored into estimates

**Impact:**
- Velocity targets too conservative (20-25 pts/week)
- Solo dev could be underutilized or overscheduled

**Resolution:**
- ✅ Solo dev context switching discount: ~20% velocity boost
- ✅ Supabase experience discount: ~30% risk reduction
- ✅ Adjusted Sprint 1 to 24 points (4-5 pts/day, realistic for solo dev)

---

## User Context Provided

The user provided critical context that shaped all adjustments:

### 1. Sprint 0 Confirmation
> "Let make Sprint 0 all infrastructure setup. Yes I have built with Supabase and this will be solo dev."

**Impact:**
- Unlocked Sprint 1 point reduction
- De-risked velocity estimates
- Enabled Sprint 0 → Sprint 1 clean handoff

---

### 2. Day-10 MVP Scope (Founder-Credible Answer)

> **Goal:** "Prove that AI decision authority and AI decisions can be made visible end-to-end without interfering with runtime — and that this visibility immediately answers regulator / exec questions."

**Day-10 Narrative:**
> "Here is what this AI system is allowed to do.
> Here is what it actually did.
> Here is the evidence."

**Minimum Viable Feature Set:**
- ✅ Decision Event Schema (v0)
- ✅ Instrumentation Hook (stubbed, REST webhook or SDK)
- ✅ Decision Surface Inventory
- ✅ Decision Authority Graph (v0, static acceptable)
- ✅ Decision Receipt (single decision view, immutable)
- ✅ Decision Timeline (chronological list, filterable)
- ✅ Evidence Export (PDF/JSON)

**Explicitly Out of Scope for Day-10:**
- ❌ Enforcement
- ❌ Alerts
- ❌ Policy engines
- ❌ RBAC
- ❌ Multi-tenant hardening
- ❌ Real-time anomaly detection

**Success Criteria:**
- A CISO can say: *"I understand our AI risk better in 5 minutes."*
- A GC can say: *"This would materially help in an inquiry."*
- A YC partner can say: *"This is a new posture category."*

---

### 3. Testing Philosophy (Trust-First)

> **"Trust is the product. If the evidence is wrong, nothing else matters."**

**Testing Priorities:**
1. **Schema & Contract Tests (100% coverage)** — Highest priority
2. **Ingestion → Storage → Retrieval E2E (85-90% coverage)**
3. **Deterministic Replay Tests (80% coverage)**
4. **Negative & Failure Mode Tests (70-80% coverage)**
5. **UI Snapshot Tests (50-60% coverage)** — Lower priority

**Testing signals to show investors/customers:**
- Schema versioning discipline
- Deterministic replays
- Immutable evidence guarantees
- Clear failure semantics

This signals **security-grade engineering**, not MVP sloppiness.

---

### 4. Sample Data Strategy (Fixtures First)

**Day-10 (must):**
- **Curated fixtures** representing 3-5 realistic AI workflows and 30-100 decision events
- Include at least:
  - 1 "consequential" decision (e.g., approve/deny/refund)
  - 1 tool-calling agent workflow
  - 1 regulated-data touch (PII/PHI label only)
  - 1 "authority drift" example
- Provide fixtures in **two forms**:
  1. Event stream JSON (Decision Event Schema v0)
  2. Posture inventory JSON (workflow → decision types → authority levels)

**Day-15/30 (should):**
- Bring in **one real AI workflow** (OSS repo or internal) to validate discovery
- This becomes L2→L3 proof, not Day-10 constraint

**Rationale:** Day-10 is about **category clarity**, not coverage.

---

### 5. PDF Export Priority

**Not Day-10 critical.** Can slip to Day-15 without harming demo.

**Day-10 substitute:**
- JSON download + "copy to clipboard" summary
- Shareable permalink to decision receipt (read-only view)

**Day-15 upgrade:**
- Add PDF export once receipt/timeline are stable

**Rationale:** Buyers and YC partners care that evidence exists and is immutable; PDF is a packaging format.

---

### 6. Static vs Live Graph

**Wire the graph to the database by Day-10** (not hardcoded), but feed it with fixtures.

**Benefits:**
- No hardcoding (avoids "demo-ware" smell)
- Still fast (fixtures are deterministic)
- Proves core claim: "Sentry derives posture + impact from same truth layer"

**Day-10 architecture:**
- Seed DB with: workflows, decision_types, authority_edges, decision_events
- Graph UI reads from: `GET /posture/authority-graph`
- Timeline UI reads from: `GET /impact/decisions?workflow_id=...`

**Hardcoding only acceptable for:**
- UI layout scaffolding
- Marketing page examples
- NOT for actual product demo flow

---

## Revised Sprint Plan

### Sprint 0: Infrastructure (NOW - 2-3 days)

**Goal:** Deploy-ready foundation

**Checklist:**
- [ ] Day 1: Supabase Foundation
  - Create Supabase project
  - Deploy database schema (basic)
  - Verify Supabase CLI working locally
  - Test Edge Function deployment (hello world)

- [ ] Day 2: CI/CD + Observability
  - Set up GitHub repo + Actions
  - Configure Supabase auto-migrations
  - Set up Sentry.io error tracking
  - Configure environment secrets

- [ ] Day 3: Verification + Kickoff
  - End-to-end smoke test (deploy → verify)
  - Sprint 1 backlog refinement
  - Sprint 1 kickoff

**Exit Criteria:**
- ✅ Can deploy schema changes via CI/CD
- ✅ Can deploy Edge Functions via CI/CD
- ✅ Error tracking configured
- ✅ Local dev environment matches production

---

### Sprint 1: Day-10 MVP (5 days, 24 points)

**Goal:** Prove the posture narrative

**Theme:** "What can it do / what did it do / here's the evidence"

**Core Features:**
- US-007: Database Schema (5 pts)
- US-009: Fixture Data (3-5 workflows, 30-100 events) (3 pts)
- US-015: Decision Authority Graph (database-wired) (5 pts)
- US-016: Graph drill-down (3 pts)
- US-039: JSON Export + Share Link (3 pts) ✨ NEW

**Testing:**
- US-034: Schema Validation Tests (3 pts) ✨ NEW
- US-035: E2E Pipeline Tests (2 pts, simplified for fixtures) ✨ REVISED

**Day-10 Demo Deliverables:**
- ✅ Decision Authority Graph (live, database-wired)
- ✅ Decision Timeline (filterable by workflow, risk level)
- ✅ JSON Export + shareable permalink
- ✅ 3-5 realistic workflows with 30-100 decision events
- ✅ Schema validation at 100%

**Success Criteria:**
- A CISO can understand AI risk in 5 minutes
- Evidence is immutable and traceable
- Graph proves "what can it do"
- Timeline proves "what did it do"
- Export proves "here's the evidence"

---

### Sprint 2: Automation + Polish (5 days, 25 points)

**Goal:** Add discovery automation + validate with real workflow

**Core Features:**
- US-001: LangChain Adapter (5 pts)
- US-002: OpenAI Adapter (3 pts)
- US-004: Discovery Orchestrator (5 pts)
- US-019: PDF Export (5 pts) ← Moved from Sprint 1
- US-038: Real Workflow Validation (5 pts) ✨ NEW

**Testing:**
- US-036: Deterministic Replay Tests (2 pts)

**Day-20 Demo Deliverables:**
- ✅ Discovery automation working (LangChain + OpenAI)
- ✅ One real workflow validated (OSS repo or internal)
- ✅ PDF export functional
- ✅ Deterministic replay tests passing

---

### Sprint 3-4: Deferred to Phase 2

**Sprint 3:** Explainability Layer (8 pts)
**Sprint 4:** User Correction Workflows (13 pts)

**Rationale:** Validate core value (Day-10 MVP) before building trust features.

---

## New User Stories

### US-038: Real Workflow Validation

**Epic:** EPIC-001 (Discovery Engine)  
**Priority:** P1  
**Points:** 5  
**Sprint:** Sprint 2

**User Story:**
As a developer, I want to validate the discovery engine against a real AI workflow, so that I can ensure fixture assumptions match production reality.

**Acceptance Criteria:**
- [ ] Select one real AI workflow (OSS repo or internal codebase)
- [ ] Run LangChain or OpenAI adapter against real workflow
- [ ] Compare discovered decisions to fixture assumptions
- [ ] Document any discrepancies or edge cases
- [ ] Update fixtures to reflect real-world patterns
- [ ] Validate authority inference accuracy

**Dependencies:**
- US-001 (LangChain Adapter) or US-002 (OpenAI Adapter)
- US-004 (Discovery Orchestrator)

**Definition of Done:**
- Real workflow processed successfully
- Discovered decisions match expected patterns
- Fixture assumptions validated or corrected
- Edge cases documented for future adapters

---

### US-039: JSON Export + Share Link

**Epic:** EPIC-005 (Export & Reporting)  
**Priority:** P0  
**Points:** 3  
**Sprint:** Sprint 1

**User Story:**
As a CISO, I want to export decision evidence as JSON and generate a shareable link, so that I can provide immutable evidence to auditors and regulators.

**Acceptance Criteria:**
- [ ] Export decision receipt as JSON (all fields, immutable)
- [ ] Generate shareable permalink to decision receipt (read-only)
- [ ] Implement "copy to clipboard" for summary text
- [ ] JSON includes: decision_id, timestamp, workflow, authority, outcome, data_classes
- [ ] Permalink accessible without authentication (read-only evidence)
- [ ] Export preserves exact timestamp and metadata

**Dependencies:**
- US-007 (Database Schema)
- US-013 (Dashboard Shell)

**Definition of Done:**
- JSON export functional
- Shareable permalink working
- Copy to clipboard tested
- Permalink is read-only and immutable
- Export meets "trust is the product" standard

---

## Testing Strategy (Revised)

### Fixtures-First Approach

**Principle:** Fixtures serve triple duty (demo + dev + test)

**Fixture Specifications:**

**File: `fixtures/decision-events.json`**
```json
[
  {
    "id": "dec_001_refund_consequential",
    "workflow": "customer-refund-agent",
    "decision_type": "approve_refund",
    "authority_level": "consequential",
    "data_classes": ["internal", "regulated"],
    "tools_invoked": ["stripe_api", "customer_db"],
    "outcome": "approved",
    "amount": 150.00,
    "timestamp": "2026-01-07T10:30:00Z",
    "governance_state": "approved"
  },
  {
    "id": "dec_002_triage_automated",
    "workflow": "support-triage-agent",
    "decision_type": "escalate_ticket",
    "authority_level": "automated",
    "data_classes": ["internal"],
    "tools_invoked": ["zendesk_api"],
    "outcome": "escalated",
    "timestamp": "2026-01-07T11:15:00Z",
    "governance_state": "missing"
  },
  {
    "id": "dec_003_authority_drift",
    "workflow": "customer-refund-agent",
    "decision_type": "approve_refund",
    "authority_level": "irreversible",
    "data_classes": ["internal", "regulated"],
    "tools_invoked": ["stripe_api", "customer_db"],
    "outcome": "approved",
    "amount": 5000.00,
    "timestamp": "2026-01-07T14:00:00Z",
    "governance_state": "approved",
    "notes": "Authority level increased from consequential to irreversible due to amount threshold"
  }
  // ... 30-100 total events
]
```

**File: `fixtures/workflows.json`**
```json
[
  {
    "workflow_id": "customer-refund-agent",
    "name": "Customer Refund Agent",
    "decision_types": ["approve_refund", "deny_refund", "escalate_refund"],
    "max_authority_level": "irreversible",
    "data_classes": ["internal", "regulated"],
    "tools_available": ["stripe_api", "customer_db", "fraud_detection"]
  },
  {
    "workflow_id": "support-triage-agent",
    "name": "Support Triage Agent",
    "decision_types": ["escalate_ticket", "auto_resolve", "suggest_article"],
    "max_authority_level": "automated",
    "data_classes": ["internal"],
    "tools_available": ["zendesk_api", "knowledge_base"]
  }
  // ... 3-5 total workflows
]
```

---

### Testing Coverage Targets

| Test Type | Coverage Target | Sprint | Story |
|-----------|----------------|--------|-------|
| Schema & Contract | 100% | Sprint 1 | US-034 |
| E2E Pipeline | 85-90% | Sprint 1 | US-035 |
| Deterministic Replay | 80% | Sprint 2 | US-036 |
| Negative & Failure | 70-80% | Sprint 2 | US-037 |
| UI Snapshot | 50-60% | Sprint 1 | Embedded in US-015, US-016 |

---

## Adjustments Summary

### Story Point Changes

| Story | Original Points | Revised Points | Reason |
|-------|----------------|----------------|---------|
| US-009 (Sample Data) | 5 | 3 | Fixtures instead of real codebases |
| US-019 (PDF Export) | 5 (Sprint 1) | 5 (Sprint 2) | Deferred to Sprint 2 |
| US-035 (E2E Tests) | 5 | 2 | Simplified for fixtures |

### New Stories

| Story | Points | Sprint | Type |
|-------|--------|--------|------|
| US-034: Schema Validation Tests | 3 | Sprint 1 | Testing |
| US-038: Real Workflow Validation | 5 | Sprint 2 | Feature |
| US-039: JSON Export + Share Link | 3 | Sprint 1 | Feature |

### Sprint Point Totals

| Sprint | Original Points | Revised Points | Change |
|--------|----------------|----------------|---------|
| Sprint 0 | N/A | N/A (setup only) | +Sprint 0 |
| Sprint 1 | 31 | 24 | -7 pts |
| Sprint 2 | 31 | 30 | -1 pt |

---

## Risk Assessment (Updated)

### Sprint 0 Risks

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Supabase project creation delays | Low | Medium | User has Supabase experience |
| CI/CD config issues | Medium | High | Start with manual deploy, automate incrementally |
| Edge Function deployment fails | Low | Medium | Hello world test on Day 1 |

### Sprint 1 Risks

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Fixture data doesn't prove narrative | Low | High | User provided clear fixture spec |
| Graph rendering performance | Low | Medium | 30-100 events is manageable scale |
| JSON export edge cases | Low | Low | Simple data structure, well-defined schema |

### Sprint 2 Risks

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Real workflow validation finds gaps | Medium | Medium | Expected; use to refine fixtures |
| Discovery orchestration complexity | Medium | High | Start with sequential, parallelize later |
| PDF generation library issues | Low | Medium | Use proven library (jsPDF or Puppeteer) |

---

## Agent Consensus

All 5 agents approved the revised sprint plan with unanimous consensus:

**📋 John (PM):** ✅ "Day-10 MVP scope is perfectly aligned. JSON + share link beats PDF for early adopters."

**🏃 Bob (Scrum Master):** ✅ "Sprint 0 de-risks Sprint 1. 24 points is achievable solo in 5 days."

**💻 Amelia (Developer):** ✅ "Fixtures-first lets me move fast with deterministic tests. Database-wired graph avoids demo-ware smell."

**🧪 Murat (Test Architect):** ✅ "Testing strategy now matches 'trust is the product' philosophy. Fixtures enable audit-grade rigor."

**🏗️ Winston (Architect):** ✅ "Sprint 0 establishes solid foundation. No technical debt for Day-10 critical path."

---

## Final Verdict

**Status:** ✅ **APPROVED FOR EXECUTION**

**Sprint 0 starts:** NOW (2026-01-07)  
**Sprint 1 starts:** 2026-01-10 (after Sprint 0 completion)  
**Day-10 Demo:** 2026-01-17  
**Sprint 2 starts:** 2026-01-20

**Next Actions:**
1. ✅ Begin Sprint 0 infrastructure setup
2. ✅ Create fixture files (decision-events.json, workflows.json)
3. ✅ Refine Sprint 1 backlog with updated stories
4. ✅ Execute Day-10 MVP sprint

---

## Appendix: Questions Answered

### 1. Sprint 0 vs Sprint 1
**Q:** Is infrastructure already set up, or part of Sprint 1?  
**A:** Sprint 0 (2-3 days) for pure infrastructure setup

### 2. Story Point Calibration
**Q:** Are estimates based on 2-3 devs or solo dev?  
**A:** Adjusted for solo dev + Supabase experience (~20% velocity boost)

### 3. MVP Scope
**Q:** If you had to demo on Day 10, what's the minimum viable feature set?  
**A:** Decision Authority Graph + Decision Timeline + JSON Export + Fixtures

### 4. Testing Depth
**Q:** What's your E2E testing plan? Coverage targets?  
**A:** Fixtures-first, 100% schema coverage, 85-90% E2E coverage

### 5. PDF Export Priority
**Q:** Can this be deferred to Sprint 3/4?  
**A:** Deferred to Sprint 2 (Day-15); Day-10 uses JSON + share link

---

**Document Status:** ✅ FINAL — Ready for implementation  
**Approved By:** Party Mode Review Team (5 agents)  
**Date:** 2026-01-07  
**Next Review:** After Sprint 1 completion (Day-10 demo)

