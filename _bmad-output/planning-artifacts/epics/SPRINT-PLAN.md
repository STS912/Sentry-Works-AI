# Sentry AI — 4-Week Sprint Plan

**Date:** 2026-01-07  
**Phase:** 3.2 Epics & Stories  
**Status:** ✅ READY FOR EXECUTION  
**Sprint Duration:** 1 week per sprint (Monday-Friday)  
**Team Size:** 2-3 developers  
**Target Velocity:** 20-25 points/week

---

## Sprint Overview

| Sprint | Dates | Theme | Story Points | Stories | Focus |
|--------|-------|-------|--------------|---------|-------|
| Sprint 1 | Jan 13-17 | Foundation | 31 | 9 stories | Backend + Database |
| Sprint 2 | Jan 20-24 | Core UI | 31 | 11 stories | Dashboard + Graph + Export |
| Sprint 3 | Jan 27-31 | Transparency | 8 | 3 stories | Explainability Layer |
| Sprint 4 | Feb 3-7 | Empowerment | 13 | 4 stories | User Corrections |

**Total:** 83 story points, 27 user stories, 4 weeks

---

## Sprint 1: Foundation (January 13-17, 2026)

### Theme: Backend Infrastructure & Discovery Engine

**Goals:**
- ✅ Database schema deployed to Supabase
- ✅ All 3 framework adapters functional (LangChain, OpenAI, Anthropic)
- ✅ Discovery orchestrator working end-to-end
- ✅ Sample data loaded for frontend development

**Story Points:** 31  
**Risk:** Medium (complex backend logic, new Supabase setup)

---

### Day 1 (Monday): Setup & Database

**Focus:** Infrastructure setup

**Tasks:**
- [ ] **US-007: Database Schema Setup** (5 pts)
  - Create Supabase project
  - Run `001_create_schema.sql` migration
  - Verify all tables created
  - Test constraints
  
- [ ] **US-008: PostgreSQL Functions** (3 pts)
  - Create `get_posture_overview()` function
  - Test function performance
  
- [ ] **US-009: Sample Data Loading** (2 pts)
  - Load 50+ sample decisions
  - Verify data integrity

**Deliverables:**
- Supabase project configured
- Database schema deployed
- Sample data loaded

**Total Points:** 10 pts

---

### Day 2 (Tuesday): LangChain Adapter

**Focus:** First framework adapter

**Tasks:**
- [ ] **US-001: LangChain Adapter Implementation** (5 pts)
  - Implement FrameworkAdapter interface
  - Detect `agent.invoke()` patterns
  - Detect `chain.invoke()` patterns
  - Extract tools from config
  - Infer authority level
  - Calculate coverage metrics
  - Write unit tests

**Deliverables:**
- LangChain adapter functional
- Unit tests passing
- Coverage metrics accurate

**Total Points:** 5 pts

---

### Day 3 (Wednesday): OpenAI & Anthropic Adapters

**Focus:** Remaining framework adapters

**Tasks:**
- [ ] **US-002: OpenAI Adapter Implementation** (3 pts)
  - Detect `chat.completions.create()` calls
  - Extract function calls
  - Infer authority from schemas
  - Write unit tests
  
- [ ] **US-003: Anthropic Adapter Implementation** (3 pts)
  - Detect `messages.create()` calls
  - Extract tools parameter
  - Infer authority from schemas
  - Write unit tests

**Deliverables:**
- OpenAI adapter functional
- Anthropic adapter functional
- All adapter tests passing

**Total Points:** 6 pts

---

### Day 4 (Thursday): Discovery Orchestrator

**Focus:** Orchestrator coordination logic

**Tasks:**
- [ ] **US-004: Discovery Orchestrator Implementation** (5 pts)
  - Load codebase from GitHub
  - Run adapters in parallel
  - Aggregate RawDecision[] results
  - Deduplicate decisions
  - Normalize to Decision format
  - Save to decisions table
  - Update discovery_jobs status
  - Test end-to-end on sample repo

**Deliverables:**
- Orchestrator functional
- End-to-end discovery working
- Status tracking operational

**Total Points:** 5 pts

---

### Day 5 (Friday): Polish & RLS

**Focus:** Security and status tracking

**Tasks:**
- [ ] **US-006: Discovery Job Status Tracking** (2 pts)
  - Implement status polling endpoint
  - Add progress tracking
  - Test error handling
  
- [ ] **US-010: Supabase RLS Policies** (3 pts)
  - Enable RLS on all tables
  - Create policies for authenticated users
  - Test access control

**Deliverables:**
- Discovery job status tracking working
- RLS policies configured and tested
- Sprint 1 demo ready

**Total Points:** 5 pts

---

### Sprint 1 Demo (Friday EOD)

**Demo Script:**
1. Show database schema in Supabase
2. Trigger discovery on sample GitHub repo
3. Show discovery job status updating
4. Show decisions populated in database
5. Show sample data with classifications

**Success Criteria:**
- [ ] All 9 user stories completed
- [ ] All unit tests passing (>80% coverage)
- [ ] Discovery runs end-to-end in < 30 minutes
- [ ] Database queries < 500ms

---

## Sprint 2: Core UI (January 20-24, 2026)

### Theme: Dashboard, Decision Authority Graph, Export

**Goals:**
- ✅ Dashboard live with navigation
- ✅ Decision Authority Graph interactive
- ✅ Posture overview metrics working
- ✅ High-risk decision list functional
- ✅ PDF export working

**Story Points:** 31  
**Risk:** Medium (complex frontend visualization)

---

### Day 1 (Monday): Classification & Dashboard Layout

**Focus:** Complete Discovery Engine + start frontend

**Tasks:**
- [ ] **US-005: Classification Algorithms** (5 pts)
  - Implement `inferDataClasses()`
  - Implement `inferAuthorityLevel()`
  - Implement `calculateRiskLevel()`
  - Test with sample decisions
  
- [ ] **US-016: Dashboard Layout** (3 pts)
  - Create dashboard shell
  - Add header + sidebar navigation
  - Add responsive layout
  - Integrate with routing

**Deliverables:**
- Classification algorithms working
- Dashboard layout complete

**Total Points:** 8 pts

---

### Day 2 (Tuesday): Posture Overview & Graph Foundation

**Focus:** Dashboard metrics + start visualization

**Tasks:**
- [ ] **US-017: Posture Overview Cards** (5 pts)
  - Implement PostureOverview component
  - Fetch from GET /api/posture/overview
  - Display metrics cards
  - Add auto-refresh with SWR
  
- [ ] **US-011: Pie Chart Component** (5 pts)
  - Implement DecisionAuthorityGraph component
  - Use Recharts for pie chart
  - Add authority level segments
  - Add risk level color coding
  - Add animations

**Deliverables:**
- Posture overview cards displaying data
- Decision Authority Graph rendering

**Total Points:** 10 pts

---

### Day 3 (Wednesday): Graph Interactions & Legend

**Focus:** Make graph interactive

**Tasks:**
- [ ] **US-012: Authority Level Legend** (2 pts)
  - Add legend below chart
  - Show counts and percentages
  - Add descriptions
  
- [ ] **US-013: Graph Drill-Down Interaction** (3 pts)
  - Add click handlers to segments
  - Filter decision list on click
  - Update URL with filter
  - Add "Clear filter" button
  
- [ ] **US-014: Risk Level Color Coding** (3 pts)
  - Apply risk-based colors
  - Test accessibility (color contrast)
  
- [ ] **US-015: Graph Loading States** (2 pts)
  - Add skeleton loader
  - Add error states
  - Add empty states

**Deliverables:**
- Graph fully interactive
- Legend informative
- Loading states polished

**Total Points:** 10 pts

---

### Day 4 (Thursday): Decision List & Refresh

**Focus:** High-risk decision list

**Tasks:**
- [ ] **US-018: High-Risk Decision List** (5 pts)
  - Implement DecisionList component
  - Fetch from GET /api/decisions with filters
  - Add sorting (risk level, date)
  - Add filtering (status, governance_state)
  - Add pagination
  - Link to detail pages
  
- [ ] **US-019: Dashboard Data Refresh** (2 pts)
  - Configure SWR auto-refresh
  - Add manual refresh button
  - Handle offline mode

**Deliverables:**
- High-risk decision list functional
- Auto-refresh working

**Total Points:** 7 pts

---

### Day 5 (Friday): PDF Export

**Focus:** Export functionality

**Tasks:**
- [ ] **US-020: PDF Export Trigger** (3 pts)
  - Add "Export PDF" button
  - Trigger POST /api/export/pdf
  - Show export options dialog
  
- [ ] **US-021: Export Status Polling** (3 pts)
  - Implement polling with SWR
  - Show progress UI
  - Handle complete/failed states
  
- [ ] **US-022: PDF Download** (2 pts)
  - Implement Edge Function for PDF generation
  - Upload to Supabase Storage
  - Provide download link

**Deliverables:**
- PDF export working end-to-end
- Sprint 2 demo ready

**Total Points:** 8 pts

---

### Sprint 2 Demo (Friday EOD)

**Demo Script:**
1. Navigate to dashboard
2. Show posture overview cards updating
3. Interact with Decision Authority Graph
4. Click segment to filter decision list
5. Sort and filter high-risk decisions
6. Trigger PDF export
7. Download completed PDF

**Success Criteria:**
- [ ] All 11 user stories completed
- [ ] Dashboard loads in < 2 seconds
- [ ] Graph interactive and responsive
- [ ] Export completes in < 60 seconds
- [ ] User testing scheduled for Week 3

---

## Sprint 3: Transparency (January 27-31, 2026)

### Theme: Explainability Layer

**Goals:**
- ✅ Inference reasoning stored for all decisions
- ✅ Reasoning API endpoint working
- ✅ ExplainabilityPanel component live
- ✅ User trust improved

**Story Points:** 8  
**Risk:** Low (straightforward implementation)

---

### Day 1-2 (Monday-Tuesday): Data Model & API

**Focus:** Backend for explainability

**Tasks:**
- [ ] **US-023: Inference Reasoning Data Model** (3 pts)
  - Add inference_reasoning column to decisions table
  - Update Discovery Engine to generate reasoning
  - Populate reasoning for all classifications
  - Test reasoning structure
  
- [ ] **US-024: Reasoning API Endpoint** (2 pts)
  - Create GET /api/decisions/{id}/reasoning
  - Test with sample decisions
  - Validate response schema

**Deliverables:**
- Reasoning stored in database
- API endpoint functional

**Total Points:** 5 pts

---

### Day 3-4 (Wednesday-Thursday): Explainability UI

**Focus:** Frontend component

**Tasks:**
- [ ] **US-025: Explainability Panel UI** (3 pts)
  - Implement ExplainabilityPanel component
  - Add "Why?" buttons to decision detail page
  - Display reason, evidence, tools, confidence
  - Make accessible (keyboard nav, ARIA)
  - Test with various decisions

**Deliverables:**
- ExplainabilityPanel component complete
- Integrated into decision detail page

**Total Points:** 3 pts

---

### Day 5 (Friday): User Testing & Polish

**Focus:** Validate with users

**Tasks:**
- [ ] Conduct user testing with 3-5 governance officers
- [ ] Collect feedback on explainability clarity
- [ ] Polish UI based on feedback
- [ ] Prepare Sprint 3 demo

**Deliverables:**
- User testing completed
- Feedback incorporated
- Sprint 3 demo ready

**Total Points:** 0 pts (testing)

---

### Sprint 3 Demo (Friday EOD)

**Demo Script:**
1. Navigate to decision detail page
2. Show inferred classifications
3. Click "Why?" button for data_classes
4. Show reasoning with evidence
5. Click "Why?" for authority_level
6. Show confidence scores
7. Present user testing results

**Success Criteria:**
- [ ] All 3 user stories completed
- [ ] 100% of decisions have reasoning
- [ ] Reasoning viewable in < 3 clicks
- [ ] User feedback: "I understand why" > 80%

---

## Sprint 4: Empowerment (February 3-7, 2026)

### Theme: User Correction Workflows

**Goals:**
- ✅ Users can correct false positives
- ✅ Corrections tracked for learning
- ✅ Analytics dashboard shows quality metrics
- ✅ Feedback loop closed

**Story Points:** 13  
**Risk:** Low (building on Sprint 3)

---

### Day 1-2 (Monday-Tuesday): Data Model & API

**Focus:** Backend for corrections

**Tasks:**
- [ ] **US-026: User Corrections Data Model** (3 pts)
  - Add user_corrections table
  - Create decisions_with_corrections view
  - Add indexes for performance
  - Test correction application
  
- [ ] **US-027: Correction Submission API** (3 pts)
  - Create POST /api/decisions/{id}/corrections
  - Add validation logic
  - Test with various corrections
  - Handle edge cases

**Deliverables:**
- Corrections tracked in database
- API endpoint functional

**Total Points:** 6 pts

---

### Day 3-4 (Wednesday-Thursday): Correction UI

**Focus:** Frontend for corrections

**Tasks:**
- [ ] **US-028: Correction Modal UI** (5 pts)
  - Implement CorrectionModal component
  - Add "Correct this" buttons
  - Create form inputs for each field type
  - Handle submission and error states
  - Show success notifications
  - Refresh decision detail with corrected values

**Deliverables:**
- CorrectionModal component complete
- Integrated into decision detail page
- Corrections applying immediately

**Total Points:** 5 pts

---

### Day 5 (Friday): Analytics & Final Polish

**Focus:** Quality metrics and wrap-up

**Tasks:**
- [ ] **US-029: Correction Analytics Dashboard** (2 pts)
  - Create analytics page
  - Show correction rate by field
  - Show most corrected decisions
  - Add quality indicators
  - Make exportable as CSV

- [ ] Final Phase 1 testing
- [ ] Bug fixes and polish
- [ ] Prepare final demo

**Deliverables:**
- Analytics dashboard live
- Phase 1 complete
- Final demo ready

**Total Points:** 2 pts

---

### Sprint 4 & Phase 1 Final Demo (Friday EOD)

**Demo Script:**
1. **Discovery Engine:** Trigger discovery, show classification
2. **Dashboard:** Show Decision Authority Graph, metrics
3. **Explainability:** Show "Why?" reasoning
4. **Corrections:** Submit a correction for false positive
5. **Analytics:** Show correction rate dashboard
6. **Export:** Generate and download PDF report
7. **Retrospective:** What we learned, next steps

**Success Criteria:**
- [ ] All 4 user stories completed
- [ ] All 27 user stories from Phase 1 complete
- [ ] Users can correct any classification
- [ ] Correction rate < 10%
- [ ] Phase 1 ready for production deployment

---

## Daily Standup Template

**Time:** 9:00 AM (15 minutes)  
**Format:** Each developer answers:

1. **Yesterday:** What I completed
2. **Today:** What I'm working on
3. **Blockers:** Any impediments

**Example:**
- Yesterday: Completed US-001 LangChain adapter, wrote unit tests
- Today: Starting US-002 OpenAI adapter
- Blockers: Need API keys for testing

---

## Sprint Ceremonies

### Sprint Planning (Monday 9:00 AM, 2 hours)

**Agenda:**
1. Review sprint goal
2. Review user stories
3. Clarify acceptance criteria
4. Estimate (if not already estimated)
5. Commit to sprint backlog
6. Assign stories to developers

**Artifacts:**
- Sprint backlog (committed stories)
- Sprint goal statement
- Definition of Done

---

### Daily Standup (9:00 AM, 15 minutes)

**Agenda:**
1. Each person shares: yesterday, today, blockers
2. Update story status on board
3. Identify dependencies

**Artifacts:**
- Updated sprint board

---

### Sprint Review (Friday 4:00 PM, 1 hour)

**Agenda:**
1. Demo completed user stories
2. Show working software
3. Collect stakeholder feedback
4. Update product backlog based on feedback

**Attendees:**
- Development team
- Product owner
- Stakeholders (optional)

**Artifacts:**
- Demo recording
- Feedback notes

---

### Sprint Retrospective (Friday 5:00 PM, 1 hour)

**Agenda:**
1. What went well?
2. What didn't go well?
3. What will we improve next sprint?
4. Action items

**Format:** Start/Stop/Continue

**Artifacts:**
- Retrospective notes
- Action items for next sprint

---

## Risk Management

### High Risks

**Risk 1: Discovery Engine Performance**
- **Impact:** High (< 30 min requirement)
- **Likelihood:** Medium
- **Mitigation:** Profile early, optimize hot paths, consider parallel processing
- **Owner:** Backend lead

**Risk 2: Decision Authority Graph Complexity**
- **Impact:** Medium (core visualization)
- **Likelihood:** Medium
- **Mitigation:** Use Recharts (battle-tested), prototype early, user test
- **Owner:** Frontend lead

**Risk 3: Supabase Learning Curve**
- **Impact:** Medium (new technology)
- **Likelihood:** Medium
- **Mitigation:** Team training, documentation review, pair programming
- **Owner:** Tech lead

---

### Medium Risks

**Risk 4: Classification Accuracy**
- **Impact:** Medium (user trust)
- **Likelihood:** Low (algorithms defined)
- **Mitigation:** Extensive testing, correction workflows (Sprint 4)
- **Owner:** Discovery Engine developer

**Risk 5: Explainability Clarity**
- **Impact:** Medium (user understanding)
- **Likelihood:** Low (simple UI)
- **Mitigation:** User testing in Sprint 3, iterate on wording
- **Owner:** UX/Frontend developer

---

## Dependency Management

### External Dependencies

**GitHub API:**
- **Need:** Codebase access for discovery
- **Risk:** Rate limits
- **Mitigation:** Cache repos, use authenticated API
- **Status:** ✅ Available

**Supabase:**
- **Need:** Database, storage, auth
- **Risk:** Service downtime
- **Mitigation:** Status page monitoring, fallback plans
- **Status:** ✅ Available

**Puppeteer/PDF Generation:**
- **Need:** PDF export
- **Risk:** Memory issues, timeouts
- **Mitigation:** Lightweight templates, pagination
- **Status:** ⏸️ Sprint 2

---

### Internal Dependencies

**Sprint 1 → Sprint 2:**
- Database schema must be complete
- Discovery Engine must populate decisions
- Sample data loaded

**Sprint 2 → Sprint 3:**
- Dashboard must exist (for ExplainabilityPanel placement)
- Discovery Engine must be classification

**Sprint 3 → Sprint 4:**
- Explainability must exist (for context on corrections)

---

## Velocity Tracking

### Planned Velocity

| Sprint | Planned Points | Expected Velocity |
|--------|----------------|-------------------|
| Sprint 1 | 31 | 20-25 (high due to setup) |
| Sprint 2 | 31 | 22-27 (frontend heavy) |
| Sprint 3 | 8 | 8-10 (simple sprint) |
| Sprint 4 | 13 | 12-15 (polish sprint) |

**Total:** 83 points over 4 sprints = 20.75 avg points/sprint

---

### Velocity Adjustment

**After Sprint 1:**
- If actual < 25 points: Reduce Sprint 2 scope
- If actual > 25 points: Consider adding stretch goals

**After Sprint 2:**
- Recalculate average velocity
- Adjust Sprint 3-4 if needed

**Burndown Chart:**
- Track daily (points remaining)
- Identify trends (ahead/behind)
- Adjust scope proactively

---

## Definition of Done

**For Each User Story:**
- [ ] All acceptance criteria met
- [ ] Unit tests written and passing
- [ ] Integration tests passing (if applicable)
- [ ] Code reviewed and approved
- [ ] No linter errors
- [ ] Accessibility tested (WCAG AA)
- [ ] Responsive design tested (mobile + desktop)
- [ ] Deployed to staging environment
- [ ] Product owner acceptance

**For Each Sprint:**
- [ ] All committed stories done
- [ ] Sprint demo completed
- [ ] Retrospective completed
- [ ] Documentation updated
- [ ] No critical bugs in staging

---

## Testing Strategy

### Unit Testing (Required)

**Coverage Target:** > 80%

**Tools:**
- Frontend: Jest + React Testing Library
- Backend: Jest + Supertest

**Examples:**
- Test each adapter detection logic
- Test classification algorithms
- Test component rendering
- Test API endpoints

---

### Integration Testing (Required)

**Scope:** End-to-end workflows

**Examples:**
- Discovery orchestrator end-to-end
- API → Database → API response
- Frontend data fetching

**Tools:**
- Playwright for E2E
- Postman/curl for API testing

---

### Manual Testing (Sprint Review)

**Focus:** User experience

**Checklist:**
- [ ] Dashboard loads correctly
- [ ] Graph interactive
- [ ] Filtering works
- [ ] Export downloads
- [ ] Explainability clear
- [ ] Corrections apply

---

## Deployment Strategy

### Environments

**Development:**
- Local machines
- Direct Supabase connection
- Hot reload enabled

**Staging:**
- Vercel preview deployment
- Supabase staging project
- Auto-deploy on PR merge to `develop`

**Production:**
- Vercel production deployment
- Supabase production project
- Manual deploy after sprint demo approval

---

### Deployment Checklist

**Before Each Sprint Deploy:**
- [ ] All tests passing
- [ ] Database migrations run
- [ ] Environment variables set
- [ ] Backup database (production only)
- [ ] Deploy to staging
- [ ] Smoke test staging
- [ ] Deploy to production
- [ ] Smoke test production
- [ ] Monitor for errors (1 hour)

---

## Monitoring & Alerts

### Key Metrics

**Performance:**
- Dashboard load time (target: < 2s)
- Discovery job duration (target: < 30 min)
- API response time (target: < 500ms)

**Quality:**
- Error rate (target: < 1%)
- Crash-free rate (target: > 99%)
- User correction rate (target: < 10%)

**Usage:**
- Daily active users
- Discoveries triggered per day
- PDF exports per day

### Tools

- **Sentry.io:** Error tracking, performance monitoring
- **Supabase Dashboard:** Database metrics, API logs
- **Vercel Analytics:** Frontend performance

---

## Success Criteria (Phase 1 Complete)

### Functional Requirements

- [ ] Discovery Engine detects 80%+ of AI decisions
- [ ] Dashboard displays posture metrics
- [ ] Decision Authority Graph interactive
- [ ] PDF export works
- [ ] Explainability shows reasoning
- [ ] User corrections apply

### Non-Functional Requirements

- [ ] Discovery completes in < 30 minutes
- [ ] Dashboard loads in < 2 seconds
- [ ] API responses < 500ms
- [ ] Mobile responsive
- [ ] Accessible (WCAG AA)

### User Satisfaction

- [ ] User testing: 80%+ satisfaction
- [ ] "I understand my AI posture" > 80%
- [ ] "I trust the classifications" > 70%
- [ ] Correction rate < 10%

---

## Next Steps After Phase 1

**Phase 2 Planning (February 10-14, 2026):**
- Review Phase 1 metrics
- Gather user feedback
- Plan Phase 2 features (runtime observation)
- Update PRD and architecture

**Potential Phase 2 Features:**
- Runtime decision observation
- Advanced analytics
- Custom adapters
- Multi-tenant support
- API for external tools

---

**Document Status:** ✅ READY FOR EXECUTION  
**Start Date:** Monday, January 13, 2026  
**Target Completion:** Friday, February 7, 2026  
**Total Duration:** 4 weeks (20 working days)

