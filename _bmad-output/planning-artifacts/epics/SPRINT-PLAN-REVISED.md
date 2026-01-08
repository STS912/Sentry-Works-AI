# Sentry AI — Revised Sprint Plan (Post Party Mode Review)

**Date:** 2026-01-07  
**Phase:** 3.2 Epics & Stories (Revised)  
**Status:** ✅ APPROVED — READY FOR EXECUTION  
**Sprint Duration:** 1 week per sprint (Monday-Friday)  
**Team Size:** 1 developer (solo)  
**Target Velocity:** 24-28 points/week (solo dev adjusted)

---

## 🎯 Revision Summary

**What Changed:**
- ✅ Added Sprint 0 for infrastructure setup (2-3 days)
- ✅ Reduced Sprint 1 from 31 → 24 points (Day-10 MVP focused)
- ✅ Deferred PDF export from Sprint 1 → Sprint 2
- ✅ Created 2 new user stories (US-038, US-039)
- ✅ Established fixtures-first testing strategy
- ✅ Adjusted velocity for solo dev + Supabase experience

**Why Changed:**
- Party Mode review identified Sprint 1 overload
- Day-10 MVP scope clarified (JSON + share link acceptable)
- Solo dev context switching discount (~20% velocity boost)
- Supabase experience de-risks infrastructure setup

**Approved By:** 5-agent review team (John, Bob, Amelia, Murat, Winston)

---

## Sprint Overview

| Sprint | Dates | Theme | Story Points | Stories | Focus |
|--------|-------|-------|--------------|---------|-------|
| Sprint 0 | Jan 7-9 | Infrastructure | N/A (setup) | 0 stories | Supabase + CI/CD + Observability |
| Sprint 1 | Jan 10-17 | Day-10 MVP | 24 | 7 stories | Posture Graph + Timeline + Evidence Export |
| Sprint 2 | Jan 20-24 | Automation | 30 | 7 stories | Discovery Engine + Real Workflow Validation |
| Sprint 3 | Jan 27-31 | Transparency | 8 | 3 stories | Explainability Layer (Phase 2) |
| Sprint 4 | Feb 3-7 | Empowerment | 13 | 4 stories | User Corrections (Phase 2) |

**Total:** 75 story points (Phase 1), 21 user stories, 4 weeks

**Phase 1 Focus:** Sprint 0-2 (Days 1-20)  
**Phase 2 Deferred:** Sprint 3-4 (validate core value first)

---

## Sprint 0: Infrastructure Setup

**Duration:** 2-3 days (Jan 7-9, 2026)  
**Theme:** Deploy-Ready Foundation  
**Story Points:** N/A (pure setup, no feature work)  
**Risk:** Low (user has Supabase experience)

---

### Goals

1. ✅ Supabase project deployed with schema
2. ✅ CI/CD pipeline functional (GitHub Actions)
3. ✅ Error tracking configured (Sentry.io)
4. ✅ Local dev environment mirrors production

---

### Day 1 (Tuesday): Supabase Foundation

**Focus:** Core backend infrastructure

**Tasks:**
- [ ] Create Supabase project
  - Project name: `sentry-ai-production`
  - Region: Choose closest to target users
  - Pricing tier: Free (sufficient for Phase 1)

- [ ] Deploy database schema (basic)
  - Run `001_create_schema.sql` migration
  - Verify all tables created (decisions, discovery_jobs, export_jobs)
  - Verify all enums created (decision_type, authority_level, etc.)
  - Test basic queries

- [ ] Verify Supabase CLI working locally
  - Install Supabase CLI (`npm install -g supabase`)
  - Run `supabase login`
  - Link local project to remote: `supabase link --project-ref <ref>`
  - Test local dev: `supabase start`

- [ ] Test Edge Function deployment (hello world)
  - Create `supabase/functions/hello/index.ts`
  - Deploy: `supabase functions deploy hello`
  - Test: `curl https://<project>.supabase.co/functions/v1/hello`

**Deliverables:**
- Supabase project accessible
- Schema deployed
- Local CLI functional
- Edge Functions deployable

**Exit Criteria:**
- [ ] Can query `decisions` table from Supabase Dashboard
- [ ] Local Supabase instance runs (`supabase start` works)
- [ ] Hello world Edge Function returns 200 OK

---

### Day 2 (Wednesday): CI/CD + Observability

**Focus:** Automation and monitoring

**Tasks:**
- [ ] Set up GitHub repo
  - Create repo: `github.com/<org>/sentry-ai`
  - Initialize with: `.gitignore`, `README.md`
  - Protect `main` branch (require PR reviews)

- [ ] Configure GitHub Actions
  - Create `.github/workflows/deploy-supabase.yml`
  - Trigger: Push to `main` branch
  - Actions:
    - Run Supabase migrations
    - Deploy Edge Functions
    - Run tests (when tests exist)

- [ ] Configure Supabase auto-migrations
  - Store migration files in `supabase/migrations/`
  - GitHub Action runs: `supabase db push`

- [ ] Set up Sentry.io error tracking
  - Create Sentry.io project: `sentry-ai`
  - Install SDK: `npm install @sentry/node @sentry/browser`
  - Configure DSN in env vars
  - Test error capture

- [ ] Configure environment secrets
  - GitHub Secrets:
    - `SUPABASE_ACCESS_TOKEN`
    - `SUPABASE_PROJECT_ID`
    - `SENTRY_DSN`
  - Local `.env.local`:
    ```
    SUPABASE_URL=https://<project>.supabase.co
    SUPABASE_ANON_KEY=<key>
    SUPABASE_SERVICE_ROLE_KEY=<key>
    SENTRY_DSN=<dsn>
    ```

**Deliverables:**
- GitHub repo initialized
- CI/CD pipeline functional
- Sentry.io configured
- Secrets management working

**Exit Criteria:**
- [ ] Push to `main` triggers auto-deploy
- [ ] Migrations run successfully via CI/CD
- [ ] Sentry.io captures test error
- [ ] Environment secrets accessible in Edge Functions

---

### Day 3 (Thursday): Verification + Kickoff

**Focus:** End-to-end smoke test + Sprint 1 prep

**Tasks:**
- [ ] End-to-end smoke test
  - Make schema change locally
  - Commit and push to `main`
  - Verify CI/CD runs migration
  - Verify change reflected in Supabase Dashboard

- [ ] Deploy test Edge Function
  - Create `supabase/functions/test/index.ts`
  - Function queries `decisions` table
  - Deploy via GitHub Actions
  - Verify function accessible

- [ ] Sprint 1 backlog refinement
  - Review US-007, US-009, US-015, US-016, US-034, US-035, US-039
  - Confirm acceptance criteria
  - Identify any blockers

- [ ] Sprint 1 kickoff
  - Set Sprint 1 goal: "Prove the posture narrative (Day-10 MVP)"
  - Commit to 24 story points
  - Plan daily standup time

**Deliverables:**
- E2E smoke test passing
- Sprint 1 backlog ready
- Sprint 1 committed

**Exit Criteria:**
- [ ] Can deploy schema + functions via CI/CD
- [ ] Error tracking working
- [ ] Local dev environment matches production
- [ ] Sprint 1 stories refined and ready

---

### Sprint 0 Risks & Mitigations

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Supabase project creation delays | Low | Medium | User has Supabase experience; can be done in <1 hour |
| CI/CD config issues | Medium | High | Start with manual deploy, automate incrementally |
| Edge Function deployment fails | Low | Medium | Hello world test catches issues early |
| Environment secrets misconfigured | Medium | Medium | Test with dummy values first, then replace |

---

## Sprint 1: Day-10 MVP

**Duration:** 5 days (Jan 10-17, 2026)  
**Theme:** Prove the Posture Narrative  
**Story Points:** 24 points  
**Velocity Target:** 4-5 points/day (realistic for solo dev)

---

### Sprint 1 Goal

**Goal:** Prove that AI decision authority can be made visible and reviewable end-to-end

**Day-10 Demo Narrative:**
> "Here is what this AI system is allowed to do. [GRAPH]
> Here is what it actually did. [TIMELINE]
> Here's the evidence. [JSON EXPORT + SHARE LINK]"

**Success Criteria:**
- A CISO can understand AI risk in 5 minutes
- Evidence is immutable and traceable
- Graph proves "what can it do"
- Timeline proves "what did it do"
- Export proves "here's the evidence"

---

### Sprint 1 Stories

| Story | Title | Points | Day |
|-------|-------|--------|-----|
| US-007 | Database Schema Setup | 5 | Day 1 |
| US-009 | Fixture Data (3-5 workflows, 30-100 events) | 3 | Day 1-2 |
| US-034 | Schema Validation Tests | 3 | Day 2 |
| US-015 | Decision Authority Graph (database-wired) | 5 | Day 3 |
| US-016 | Graph Drill-Down Interaction | 3 | Day 4 |
| US-039 | JSON Export + Share Link | 3 | Day 4 |
| US-035 | E2E Pipeline Tests | 2 | Day 5 |

**Total:** 24 points

---

### Day 1 (Friday): Schema + Fixture Prep

**Focus:** Data foundation

**Stories:**
- **US-007: Database Schema Setup (5 pts)**
- **US-009: Fixture Data (3 pts)** — Started

**Tasks:**

**US-007: Database Schema Setup**
- [ ] Create `supabase/migrations/001_create_schema.sql`
- [ ] Define enums:
  - `decision_type` (classification, generation, reasoning, tool_use, data_retrieval)
  - `authority_level` (advisory, automated, consequential, irreversible)
  - `governance_state` (approved, missing, violated)
  - `risk_level` (low, medium, high, critical)
  - `decision_status` (production, staging, deprecated)
- [ ] Create `decisions` table with all columns and constraints
- [ ] Create `discovery_jobs` table
- [ ] Create `export_jobs` table
- [ ] Create indexes for performance
- [ ] Create `get_posture_overview()` PostgreSQL function
- [ ] Run migration: `supabase db push`
- [ ] Verify schema in Supabase Dashboard

**US-009: Fixture Data (Prep)**
- [ ] Create `fixtures/decision-events.json`
  - 30-100 decision events
  - 3-5 workflows
  - Include: consequential decision, tool-calling agent, regulated data, authority drift
- [ ] Create `fixtures/workflows.json`
  - Workflow definitions
  - Decision types, authority levels, data classes, tools
- [ ] Create `scripts/seed-fixtures.ts`
  - Reads JSON files
  - Inserts into Supabase
  - Idempotent (can run multiple times)

**Deliverables:**
- Schema deployed to Supabase
- Fixture files created
- Seed script ready (not yet run)

**Exit Criteria:**
- [ ] All tables created
- [ ] Can query empty `decisions` table
- [ ] Fixture JSON files validated against schema

---

### Day 2 (Monday): Fixtures + Tests

**Focus:** Seed data + validation

**Stories:**
- **US-009: Fixture Data (3 pts)** — Completed
- **US-034: Schema Validation Tests (3 pts)**

**Tasks:**

**US-009: Fixture Data (Complete)**
- [ ] Run seed script: `npm run seed-fixtures`
- [ ] Verify data in Supabase Dashboard
  - 30-100 rows in `decisions` table
  - 3-5 unique workflows
  - Authority levels: advisory, automated, consequential, irreversible
  - Data classes: public, internal, sensitive, regulated
- [ ] Test queries:
  - Filter by workflow
  - Filter by authority_level
  - Filter by risk_level
  - Order by timestamp

**US-034: Schema Validation Tests**
- [ ] Create `tests/schema-validation.test.ts`
- [ ] Test: All fixture events validate against schema
- [ ] Test: Required fields present (id, workflow, decision_type, authority_level, timestamp)
- [ ] Test: Enums match allowed values
- [ ] Test: Data classes are subset of allowed values
- [ ] Test: Timestamps are valid ISO 8601
- [ ] Test: Risk level correctly derived from authority + data classes + governance
- [ ] Run tests: `npm test`
- [ ] Achieve 100% fixture coverage

**Deliverables:**
- Fixtures seeded in database
- Schema validation tests passing

**Exit Criteria:**
- [ ] 30-100 decision events queryable
- [ ] All tests passing (100% fixture coverage)
- [ ] No schema violations

---

### Day 3 (Tuesday): Decision Authority Graph

**Focus:** Core visualization

**Stories:**
- **US-015: Decision Authority Graph (5 pts)**

**Tasks:**

**US-015: Decision Authority Graph**
- [ ] Create API endpoint: `GET /api/posture/overview`
  - Query `decisions` table
  - Aggregate by authority_level
  - Aggregate by risk_level
  - Return counts for each category
- [ ] Create `DecisionAuthorityGraph.tsx` component
  - Use Recharts `PieChart`
  - Display authority_level distribution (advisory, automated, consequential, irreversible)
  - Color code by risk: low (green), medium (yellow), high (orange), critical (red)
  - Show legend with authority definitions
- [ ] Fetch data from API using SWR
  - `const { data } = useSWR('/api/posture/overview')`
  - Handle loading state
  - Handle error state
- [ ] Render graph on dashboard
  - Size: 400x400px
  - Interactive: Hover shows count + percentage
  - Legend: Shows color coding + definitions
- [ ] Test with fixture data
  - Verify all 4 authority levels render
  - Verify color coding correct
  - Verify percentages sum to 100%

**Deliverables:**
- Decision Authority Graph rendering
- API endpoint functional
- Graph shows real data from database

**Exit Criteria:**
- [ ] Graph displays on dashboard
- [ ] All authority levels visible
- [ ] Color coding matches risk level
- [ ] Data matches database query

---

### Day 4 (Wednesday): Graph Interaction + Export

**Focus:** Drill-down + evidence export

**Stories:**
- **US-016: Graph Drill-Down Interaction (3 pts)**
- **US-039: JSON Export + Share Link (3 pts)**

**Tasks:**

**US-016: Graph Drill-Down Interaction**
- [ ] Add click handler to pie chart segments
  - onClick: Navigate to filtered decision list
  - Filter by clicked authority_level
- [ ] Create `DecisionListView.tsx`
  - Table showing filtered decisions
  - Columns: Name, Workflow, Authority, Risk, Timestamp
  - Filterable by: authority_level, risk_level, workflow
  - Sortable by: timestamp (default), risk_level
- [ ] Add breadcrumb navigation
  - "Decision Authority Graph > Consequential Decisions"
  - Click to return to graph
- [ ] Test drill-down flow
  - Click "Consequential" slice → See filtered list
  - Click breadcrumb → Return to graph

**US-039: JSON Export + Share Link**
- [ ] Create API endpoint: `GET /api/decisions/:id/export`
  - Returns decision as JSON
  - Include all fields (id, workflow, decision_type, authority_level, data_classes, timestamp, etc.)
  - Set Content-Type: `application/json`
- [ ] Add "Export JSON" button to decision detail view
  - Downloads JSON file: `decision-<id>.json`
- [ ] Create shareable permalink
  - URL: `https://sentry.ai/evidence/<decision_id>`
  - Read-only view (no authentication required)
  - Shows decision receipt with all metadata
  - Include "Verified Evidence" badge
- [ ] Add "Copy to Clipboard" button
  - Copies summary: "Decision ID: <id>, Workflow: <workflow>, Authority: <level>, Timestamp: <timestamp>"
  - Toast notification: "Copied to clipboard"
- [ ] Test export flow
  - Export JSON → Verify all fields present
  - Open share link → Verify read-only view
  - Copy to clipboard → Verify summary text

**Deliverables:**
- Graph drill-down functional
- JSON export working
- Shareable permalink accessible

**Exit Criteria:**
- [ ] Click pie chart → Filtered decision list
- [ ] Export JSON → Download file with all fields
- [ ] Share link → Read-only evidence view
- [ ] Copy to clipboard → Summary text

---

### Day 5 (Thursday): E2E Tests + Demo Prep

**Focus:** End-to-end validation + Day-10 rehearsal

**Stories:**
- **US-035: E2E Pipeline Tests (2 pts)**

**Tasks:**

**US-035: E2E Pipeline Tests**
- [ ] Create `tests/e2e-pipeline.test.ts`
- [ ] Test: Seed fixtures → Query API → Verify graph renders
  - Seed 30 decisions
  - Query `/api/posture/overview`
  - Verify authority_level counts match
- [ ] Test: Export decision receipt → Verify immutability
  - Export decision as JSON
  - Verify timestamp unchanged
  - Verify all fields present
- [ ] Test: Timeline filtering
  - Filter by workflow → Verify correct decisions returned
  - Filter by risk_level → Verify correct decisions returned
- [ ] Test: Share link accessibility
  - Generate share link
  - Open in incognito window
  - Verify read-only view loads
- [ ] Run full E2E suite
  - All tests passing
  - No flaky tests
  - Coverage: 85-90%

**Day-10 Demo Prep**
- [ ] Rehearse demo narrative
  - "Here's what this AI system is allowed to do" → Show graph
  - "Here's what it actually did" → Show timeline
  - "Here's the evidence" → Export JSON + share link
- [ ] Prepare demo script
  - 5-minute walkthrough
  - Target audience: CISO, GC, YC partner
- [ ] Set up demo environment
  - Use production Supabase instance
  - Pre-loaded with curated fixtures
  - No hardcoded data

**Deliverables:**
- E2E tests passing
- Demo rehearsed
- Day-10 MVP complete

**Exit Criteria:**
- [ ] All E2E tests passing (85-90% coverage)
- [ ] Demo narrative rehearsed
- [ ] Day-10 MVP functional

---

### Sprint 1 Demo (Day 10)

**Date:** Friday, Jan 17, 2026

**Demo Agenda:**
1. **Intro (30 sec):** "Sentry makes AI decision authority visible and reviewable"
2. **Posture (90 sec):** Show Decision Authority Graph
   - "Here's what this AI system is allowed to do"
   - Click "Consequential" slice → Drill down to decisions
3. **Impact (90 sec):** Show Decision Timeline
   - "Here's what it actually did"
   - Filter by workflow, risk level
4. **Evidence (90 sec):** Export + share link
   - "Here's the evidence"
   - Export JSON, open share link, copy to clipboard
5. **Q&A (90 sec)**

**Total:** 5 minutes

**Success Metrics:**
- CISO says: "I understand our AI risk better now"
- GC says: "This would help in an inquiry"
- YC partner says: "This is a new posture category"

---

### Sprint 1 Risks & Mitigations

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Fixture data doesn't prove narrative | Low | High | User provided clear fixture spec; includes authority drift example |
| Graph rendering performance | Low | Medium | 30-100 events manageable; Recharts optimized for this scale |
| JSON export edge cases | Low | Low | Simple data structure; well-defined schema |
| Share link security concerns | Medium | Medium | Read-only view; no PII in fixtures |

---

## Sprint 2: Automation + Validation

**Duration:** 5 days (Jan 20-24, 2026)  
**Theme:** Discovery Automation + Real Workflow Validation  
**Story Points:** 30 points  
**Velocity Target:** 6 points/day (aggressive but achievable)

---

### Sprint 2 Goal

**Goal:** Automate decision discovery and validate assumptions with real workflow

**Demo Narrative:**
> "Sentry automatically discovered 50+ decisions from this LangChain codebase in under 5 minutes, correctly classified their authority levels, and mapped their risk."

**Success Criteria:**
- LangChain adapter detects agent.invoke() and chain patterns
- OpenAI adapter detects chat.completions.create() calls
- Discovery orchestrator runs adapters in parallel
- Real workflow validation confirms fixture assumptions
- PDF export working (nice-to-have polish)

---

### Sprint 2 Stories

| Story | Title | Points | Day |
|-------|-------|--------|-----|
| US-001 | LangChain Adapter Implementation | 5 | Day 1-2 |
| US-002 | OpenAI Adapter Implementation | 3 | Day 2 |
| US-004 | Discovery Orchestrator (basic) | 5 | Day 3 |
| US-013 | Dashboard Shell | 3 | Day 3 |
| US-014 | Posture Metrics Display | 3 | Day 4 |
| US-038 | Real Workflow Validation | 5 | Day 4 |
| US-019 | PDF Export | 5 | Day 5 |
| US-036 | Deterministic Replay Tests | 2 | Day 5 |

**Total:** 31 points (aggressive sprint)

---

### Day 1-2: LangChain Adapter

**Focus:** First framework adapter

**Story:** US-001 (5 pts)

**Tasks:**
- [ ] Implement `FrameworkAdapter` interface
- [ ] Detect `agent.invoke()` patterns (AST parsing)
- [ ] Detect `chain.invoke()` patterns
- [ ] Extract tools from config
- [ ] Infer authority level (automated vs consequential)
- [ ] Calculate coverage metrics
- [ ] Write unit tests (80% coverage)

---

### Day 2: OpenAI Adapter

**Focus:** Second framework adapter

**Story:** US-002 (3 pts)

**Tasks:**
- [ ] Detect `chat.completions.create()` calls
- [ ] Extract function calls from schema
- [ ] Infer authority from tool definitions
- [ ] Write unit tests (80% coverage)

---

### Day 3: Discovery Orchestrator + Dashboard

**Focus:** Orchestration logic + UI shell

**Stories:** US-004 (5 pts), US-013 (3 pts)

**Tasks:**
- [ ] Run adapters in sequence (parallelize later)
- [ ] Collect results
- [ ] Normalize decisions
- [ ] Save to `decisions` table
- [ ] Track job status in `discovery_jobs` table
- [ ] Create dashboard shell with navigation

---

### Day 4: Posture Metrics + Real Workflow Validation

**Focus:** Dashboard polish + validation

**Stories:** US-014 (3 pts), US-038 (5 pts)

**Tasks:**
- [ ] Display posture metrics (high-risk count, governance gaps)
- [ ] Select one real workflow (OSS repo or internal)
- [ ] Run discovery against real codebase
- [ ] Compare to fixture assumptions
- [ ] Document discrepancies
- [ ] Update fixtures if needed

---

### Day 5: PDF Export + Replay Tests

**Focus:** Evidence polish + determinism

**Stories:** US-019 (5 pts), US-036 (2 pts)

**Tasks:**
- [ ] Implement PDF export (jsPDF or Puppeteer)
- [ ] Generate decision receipt PDF
- [ ] Add download button
- [ ] Test deterministic replay (re-seed fixtures → verify identical output)

---

## Sprint 3-4: Phase 2 (Deferred)

### Sprint 3: Explainability Layer (8 pts)

**Deferred until core value validated.**

Stories:
- US-020: Add `inference_reasoning` column
- US-021: Explainability API endpoint
- US-022: ExplainabilityPanel component

---

### Sprint 4: User Correction Workflows (13 pts)

**Deferred until core value validated.**

Stories:
- US-023: User corrections table
- US-024: Correction submission API
- US-025: CorrectionPanel component
- US-026: Analytics dashboard

---

## Fixture Specifications

### decision-events.json

**Purpose:** Seed database with 30-100 realistic decision events for demo + testing

**Requirements:**
- 3-5 unique workflows
- All 4 authority levels represented (advisory, automated, consequential, irreversible)
- All 4 data classes represented (public, internal, sensitive, regulated)
- Include at least:
  - 1 consequential decision (approve/deny/refund)
  - 1 tool-calling agent workflow
  - 1 regulated-data touch (PII/PHI label only)
  - 1 authority drift example (authority changed between versions)

**Schema:**
```json
{
  "id": "string (unique)",
  "workflow": "string (workflow_id)",
  "decision_type": "classification | generation | reasoning | tool_use | data_retrieval",
  "authority_level": "advisory | automated | consequential | irreversible",
  "data_classes": ["public | internal | sensitive | regulated"],
  "tools_invoked": ["string"],
  "outcome": "string",
  "timestamp": "ISO 8601 string",
  "governance_state": "approved | missing | violated",
  "risk_level": "low | medium | high | critical",
  "status": "production | staging | deprecated"
}
```

**Example:**
```json
[
  {
    "id": "dec_001_refund_consequential",
    "workflow": "customer-refund-agent",
    "decision_type": "tool_use",
    "authority_level": "consequential",
    "data_classes": ["internal", "regulated"],
    "tools_invoked": ["stripe_api", "customer_db"],
    "outcome": "approved",
    "amount": 150.00,
    "timestamp": "2026-01-07T10:30:00Z",
    "governance_state": "approved",
    "risk_level": "high",
    "status": "production"
  },
  {
    "id": "dec_003_authority_drift",
    "workflow": "customer-refund-agent",
    "decision_type": "tool_use",
    "authority_level": "irreversible",
    "data_classes": ["internal", "regulated"],
    "tools_invoked": ["stripe_api", "customer_db"],
    "outcome": "approved",
    "amount": 5000.00,
    "timestamp": "2026-01-07T14:00:00Z",
    "governance_state": "approved",
    "risk_level": "critical",
    "status": "production",
    "notes": "Authority level increased from consequential to irreversible due to amount threshold"
  }
]
```

---

### workflows.json

**Purpose:** Define workflow metadata for posture inventory

**Requirements:**
- 3-5 workflows matching decision-events.json
- Each workflow specifies:
  - workflow_id
  - name (human-readable)
  - decision_types (supported)
  - max_authority_level
  - data_classes (accessed)
  - tools_available

**Schema:**
```json
{
  "workflow_id": "string (unique)",
  "name": "string",
  "decision_types": ["string"],
  "max_authority_level": "advisory | automated | consequential | irreversible",
  "data_classes": ["public | internal | sensitive | regulated"],
  "tools_available": ["string"]
}
```

**Example:**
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
]
```

---

## Definition of Done

### Sprint 0
- [ ] Can deploy schema changes via CI/CD
- [ ] Can deploy Edge Functions via CI/CD
- [ ] Error tracking captures test errors
- [ ] Local dev environment matches production

### Sprint 1 (Day-10 MVP)
- [ ] Decision Authority Graph renders with real database data
- [ ] Decision Timeline filterable by workflow, risk level
- [ ] JSON export + shareable permalink functional
- [ ] 30-100 fixture events seeded
- [ ] Schema validation tests at 100% coverage
- [ ] E2E pipeline tests at 85-90% coverage
- [ ] Demo narrative rehearsed

### Sprint 2 (Automation)
- [ ] LangChain adapter detects agent.invoke() patterns
- [ ] OpenAI adapter detects chat.completions.create() calls
- [ ] Discovery orchestrator runs both adapters
- [ ] Real workflow validated against fixtures
- [ ] PDF export functional
- [ ] Deterministic replay tests passing

---

## Success Metrics

### Day-10 Demo
- [ ] CISO reaction: "I understand AI risk better"
- [ ] GC reaction: "This would help in an inquiry"
- [ ] YC partner reaction: "This is a new category"

### Day-20 Demo
- [ ] Discovered 50+ decisions from real codebase
- [ ] Discovery time < 5 minutes
- [ ] Authority classification accuracy > 90%

### Phase 1 Complete
- [ ] 3+ workflows supported (LangChain, OpenAI, Anthropic)
- [ ] Evidence export functional (JSON + PDF)
- [ ] Testing: 100% schema coverage, 85% E2E coverage
- [ ] Ready for first design partner onboarding

---

## Next Steps

**Immediate (Sprint 0):**
1. ✅ Create Supabase project
2. ✅ Deploy database schema
3. ✅ Set up CI/CD pipeline
4. ✅ Configure Sentry.io

**Sprint 1 Prep:**
1. ✅ Create fixture files (decision-events.json, workflows.json)
2. ✅ Create seed script (seed-fixtures.ts)
3. ✅ Refine Sprint 1 backlog

**Sprint 1 Execution:**
1. ✅ Build Decision Authority Graph
2. ✅ Build Decision Timeline
3. ✅ Build JSON Export + Share Link
4. ✅ Write schema validation tests
5. ✅ Write E2E pipeline tests
6. ✅ Rehearse Day-10 demo

---

**Document Status:** ✅ APPROVED — Ready for execution  
**Start Date:** NOW (Jan 7, 2026)  
**Day-10 Demo:** Jan 17, 2026  
**Next Review:** After Sprint 1 completion

