# Sentry AI — Epics & User Stories

**Date:** 2026-01-07  
**Phase:** 3.2 Epics & Stories  
**Status:** ✅ READY FOR IMPLEMENTATION  
**Sprint Duration:** 1 week per sprint  
**Total Sprints:** 4 sprints (4 weeks)

---

## Executive Summary

This document breaks down the Sentry AI Phase 1 architecture into actionable implementation tasks organized as **7 epics** and **32 user stories**. Each story includes acceptance criteria, story point estimates, and sprint assignments.

**Implementation Capacity:**
- **Total Story Points:** 89 points
- **Sprint Velocity Target:** 20-25 points/week
- **Duration:** 4 weeks (January 2026)

**Epic Breakdown:**
1. **EPIC-001:** Discovery Engine & Static Analysis (23 points)
2. **EPIC-002:** Decision Registry & Data Model (13 points)
3. **EPIC-003:** Decision Authority Graph (18 points)
4. **EPIC-004:** Dashboard & Posture Overview (15 points)
5. **EPIC-005:** Export & Reporting (8 points)
6. **EPIC-006:** Explainability Layer (8 points)
7. **EPIC-007:** User Correction Workflows (13 points)

---

## Table of Contents

1. [Epic Definitions](#epic-definitions)
2. [User Stories by Epic](#user-stories-by-epic)
3. [Sprint Plan](#sprint-plan)
4. [Story Point Estimation Guide](#story-point-estimation-guide)
5. [Acceptance Criteria Standards](#acceptance-criteria-standards)

---

## Epic Definitions

### EPIC-001: Discovery Engine & Static Analysis

**Theme:** Automated AI Decision Detection  
**Priority:** P0 (Critical — Core functionality)  
**Sprint:** Sprint 1-2  
**Story Points:** 23

**Description:**
Build the Discovery Engine that automatically detects AI decisions from codebases using static analysis. Implement the adapter pattern with three framework-specific adapters (LangChain, OpenAI, Anthropic) and the orchestrator that coordinates detection, normalization, and classification.

**Goals:**
- ✅ Detect 80%+ of AI decisions from supported frameworks
- ✅ Complete discovery in < 30 minutes for typical codebases
- ✅ Classify decisions by type, authority, data classes, risk

**Success Criteria:**
- [ ] LangChain adapter detects agent.invoke, chain patterns
- [ ] OpenAI adapter detects chat.completions.create calls
- [ ] Anthropic adapter detects messages.create calls
- [ ] Discovery orchestrator runs all adapters in parallel
- [ ] Normalization produces consistent decision format
- [ ] Classification algorithms assign accurate authority/risk levels
- [ ] Discovery job status tracked in database

**Dependencies:**
- EPIC-002 (database schema must exist)

**User Stories:** 6 stories (US-001 through US-006)

---

### EPIC-002: Decision Registry & Data Model

**Theme:** Data Foundation  
**Priority:** P0 (Critical — Required for all features)  
**Sprint:** Sprint 1  
**Story Points:** 13

**Description:**
Implement the PostgreSQL database schema on Supabase, including the `decisions` table (canonical registry), `discovery_jobs` and `export_jobs` tables, all enums, constraints, indexes, and PostgreSQL functions.

**Goals:**
- ✅ Schema supports 100% of Phase 1 requirements
- ✅ Type safety via PostgreSQL enums
- ✅ Performance: Queries < 500ms for 10k decisions
- ✅ Data integrity via CHECK constraints

**Success Criteria:**
- [ ] Decisions table created with all columns and constraints
- [ ] All 6 enums defined (decision_type, authority_level, data_class, etc.)
- [ ] Discovery_jobs and export_jobs tables created
- [ ] Indexes created for performance
- [ ] get_posture_overview() function implemented
- [ ] Sample data loaded for testing
- [ ] Supabase configured with RLS policies

**Dependencies:**
- None (foundational)

**User Stories:** 4 stories (US-007 through US-010)

---

### EPIC-003: Decision Authority Graph

**Theme:** Core Visualization  
**Priority:** P0 (Critical — "Aha artifact")  
**Sprint:** Sprint 2  
**Story Points:** 18

**Description:**
Build the Decision Authority Graph, the primary visualization that shows AI decision posture as an interactive pie chart. Visualize decisions by authority level (constrained, supervised, autonomous) with drill-down to risk levels and governance gaps.

**Goals:**
- ✅ Interactive pie chart showing authority distribution
- ✅ Color-coded by risk level (green/yellow/orange/red)
- ✅ Click to drill down to decision list
- ✅ < 500ms load time for 1000 decisions

**Success Criteria:**
- [ ] Pie chart renders using D3.js or Recharts
- [ ] Segments represent authority levels (constrained, supervised, autonomous)
- [ ] Color intensity shows risk level
- [ ] Hover shows decision count and percentage
- [ ] Click filters decision list by authority level
- [ ] Legend explains authority levels
- [ ] Responsive design (mobile + desktop)

**Dependencies:**
- EPIC-002 (database with decisions)
- EPIC-004 (posture API endpoint)

**User Stories:** 5 stories (US-011 through US-015)

---

### EPIC-004: Dashboard & Posture Overview

**Theme:** User Interface  
**Priority:** P0 (Critical — Primary UX)  
**Sprint:** Sprint 2  
**Story Points:** 15

**Description:**
Build the main dashboard with posture overview metrics, high-risk decision list, navigation, and layout. Integrate with Supabase API for real-time data fetching using SWR.

**Goals:**
- ✅ Dashboard shows key metrics (total decisions, high-risk count, governance gaps)
- ✅ High-risk decision list with sorting and filtering
- ✅ Real-time data via SWR (auto-refresh)
- ✅ < 2 second page load

**Success Criteria:**
- [ ] Dashboard layout matches design (header, sidebar, main content)
- [ ] Posture overview cards show metrics
- [ ] High-risk decision list displays decisions with risk_level high/critical
- [ ] Filtering by status, governance_state works
- [ ] Sorting by risk_level, created_at works
- [ ] Click decision navigates to detail page
- [ ] Navigation sidebar works

**Dependencies:**
- EPIC-002 (database)
- EPIC-003 (Decision Authority Graph component)

**User Stories:** 4 stories (US-016 through US-019)

---

### EPIC-005: Export & Reporting

**Theme:** Data Export  
**Priority:** P1 (High — Phase 1 requirement)  
**Sprint:** Sprint 2  
**Story Points:** 8

**Description:**
Implement PDF export functionality with async job processing. Users can export decision summaries as PDFs, track export status, and download completed reports.

**Goals:**
- ✅ PDF export completes in < 60 seconds
- ✅ Async job processing (no blocking)
- ✅ Status tracking and polling
- ✅ Download URL generated and accessible

**Success Criteria:**
- [ ] Export button triggers PDF generation
- [ ] Export job created in export_jobs table
- [ ] Edge Function generates PDF (puppeteer or similar)
- [ ] PDF uploaded to Supabase Storage
- [ ] Status polling shows progress (pending → running → complete)
- [ ] Download link provided when complete
- [ ] Error handling for failed exports

**Dependencies:**
- EPIC-002 (export_jobs table)

**User Stories:** 3 stories (US-020 through US-022)

---

### EPIC-006: Explainability Layer

**Theme:** User Trust & Transparency  
**Priority:** P1 (High — Critical for user trust)  
**Sprint:** Sprint 3  
**Story Points:** 8

**Description:**
Add explainability to inferred classifications so users understand WHY Sentry classified a decision with specific attributes. Store structured reasoning in `inference_reasoning` JSONB column, expose via API, and display in UI via ExplainabilityPanel component.

**Goals:**
- ✅ Users can view reasoning for all inferred classifications
- ✅ Evidence is specific and actionable
- ✅ < 3 clicks to view full reasoning

**Success Criteria:**
- [ ] inference_reasoning column added to decisions table
- [ ] Discovery Engine generates reasoning during classification
- [ ] API endpoint GET /api/decisions/{id}/reasoning returns reasoning
- [ ] ExplainabilityPanel component displays reasoning with evidence
- [ ] "Why?" button visible on all inferred fields
- [ ] Confidence levels displayed

**Dependencies:**
- EPIC-001 (Discovery Engine)
- EPIC-002 (database schema)

**User Stories:** 3 stories (US-023 through US-025)

---

### EPIC-007: User Correction Workflows

**Theme:** User Empowerment & Feedback Loop  
**Priority:** P1 (High — Critical for user trust)  
**Sprint:** Sprint 4  
**Story Points:** 13

**Description:**
Enable users to correct false positive classifications when Sentry infers incorrectly. Track corrections in `user_corrections` table, apply corrections to decision display, and provide analytics dashboard to track inference quality.

**Goals:**
- ✅ Users can correct any inferred classification
- ✅ Corrections tracked for pattern analysis
- ✅ < 5 clicks from viewing wrong classification to submitting correction
- ✅ Correction rate < 10% = good inference quality

**Success Criteria:**
- [ ] user_corrections table created
- [ ] decisions_with_corrections view applies corrections
- [ ] API endpoint POST /api/decisions/{id}/corrections accepts corrections
- [ ] CorrectionModal component allows correction submission
- [ ] Corrected decisions display user-corrected values
- [ ] Correction analytics dashboard shows correction rate by field
- [ ] Quality indicator: <5% = excellent, 5-10% = good, >10% = poor

**Dependencies:**
- EPIC-001 (Discovery Engine)
- EPIC-002 (database schema)
- EPIC-006 (Explainability Layer)

**User Stories:** 4 stories (US-026 through US-029)

---

## User Stories by Epic

### EPIC-001: Discovery Engine & Static Analysis

#### US-001: LangChain Adapter Implementation
**As a** developer  
**I want** the LangChain adapter to detect AI decisions from LangChain code  
**So that** decisions using LangChain agents and chains are automatically discovered

**Story Points:** 5  
**Sprint:** Sprint 1  
**Priority:** P0

**Acceptance Criteria:**
- [ ] AC1: Adapter detects `agent.invoke()` calls as orchestration decisions
- [ ] AC2: Adapter detects `chain.invoke()` calls as transformation/generation decisions
- [ ] AC3: Adapter extracts tools from agent configuration
- [ ] AC4: Adapter infers authority level based on presence of human approval steps
- [ ] AC5: Adapter returns RawDecision[] format
- [ ] AC6: Coverage metrics calculated (files scanned, decisions found)
- [ ] AC7: Confidence score (0-1) assigned to each decision
- [ ] AC8: Unit tests pass for LangChain code samples

**Technical Notes:**
- See `adapter-interface-specification.md` for FrameworkAdapter interface
- See `discovery-engine-architecture.md` for LangChain detection patterns
- Supported file extensions: `.py`, `.ts`, `.js`

---

#### US-002: OpenAI Adapter Implementation
**As a** developer  
**I want** the OpenAI adapter to detect AI decisions from OpenAI API calls  
**So that** decisions using OpenAI chat completions are automatically discovered

**Story Points:** 3  
**Sprint:** Sprint 1  
**Priority:** P0

**Acceptance Criteria:**
- [ ] AC1: Adapter detects `chat.completions.create()` calls as generation decisions
- [ ] AC2: Adapter extracts function calls from `functions` parameter
- [ ] AC3: Adapter infers authority level from function schemas (required/optional params)
- [ ] AC4: Adapter returns RawDecision[] format
- [ ] AC5: Coverage metrics calculated
- [ ] AC6: Confidence score assigned
- [ ] AC7: Unit tests pass for OpenAI code samples

**Technical Notes:**
- See `adapter-interface-specification.md` for FrameworkAdapter interface
- See `discovery-engine-architecture.md` for OpenAI detection patterns
- Supported file extensions: `.py`, `.ts`, `.js`

---

#### US-003: Anthropic Adapter Implementation
**As a** developer  
**I want** the Anthropic adapter to detect AI decisions from Anthropic API calls  
**So that** decisions using Claude are automatically discovered

**Story Points:** 3  
**Sprint:** Sprint 1  
**Priority:** P0

**Acceptance Criteria:**
- [ ] AC1: Adapter detects `messages.create()` calls as generation decisions
- [ ] AC2: Adapter extracts tools from `tools` parameter
- [ ] AC3: Adapter infers authority level from tool schemas
- [ ] AC4: Adapter returns RawDecision[] format
- [ ] AC5: Coverage metrics calculated
- [ ] AC6: Confidence score assigned
- [ ] AC7: Unit tests pass for Anthropic code samples

**Technical Notes:**
- See `adapter-interface-specification.md` for FrameworkAdapter interface
- See `discovery-engine-architecture.md` for Anthropic detection patterns
- Supported file extensions: `.py`, `.ts`, `.js`

---

#### US-004: Discovery Orchestrator Implementation
**As a** developer  
**I want** the Discovery Orchestrator to coordinate all adapters and aggregate results  
**So that** a single discovery run processes all supported frameworks

**Story Points:** 5  
**Sprint:** Sprint 1  
**Priority:** P0

**Acceptance Criteria:**
- [ ] AC1: Orchestrator loads codebase files from GitHub repo
- [ ] AC2: Orchestrator runs all adapters in parallel
- [ ] AC3: Orchestrator aggregates RawDecision[] from all adapters
- [ ] AC4: Orchestrator deduplicates decisions (same file + line)
- [ ] AC5: Orchestrator normalizes to Decision format
- [ ] AC6: Orchestrator saves to decisions table
- [ ] AC7: Orchestrator updates discovery_jobs status (pending → running → complete)
- [ ] AC8: Orchestrator completes in < 30 minutes for typical codebase

**Technical Notes:**
- See `discovery-engine-architecture.md` for orchestrator flow
- See `backend-deployment-architecture.md` for Edge Function implementation

---

#### US-005: Classification Algorithms Implementation
**As a** developer  
**I want** classification algorithms to infer decision attributes accurately  
**So that** decisions are categorized correctly for risk assessment

**Story Points:** 5  
**Sprint:** Sprint 2  
**Priority:** P0

**Acceptance Criteria:**
- [ ] AC1: `inferDataClasses()` assigns data_classes based on tool keywords
- [ ] AC2: `inferDataClasses()` supports multiple classes per decision
- [ ] AC3: `inferDataClasses()` defaults to 'public' only if no sensitive data detected
- [ ] AC4: `inferAuthorityLevel()` assigns constrained/supervised/autonomous correctly
- [ ] AC5: `calculateRiskLevel()` uses authority × data_classes matrix
- [ ] AC6: Risk matrix: autonomous + regulated = high risk
- [ ] AC7: Risk matrix: constrained + public = low risk
- [ ] AC8: Unit tests pass for classification logic

**Technical Notes:**
- See `discovery-engine-architecture.md` for classification algorithms
- See `BUGFIX-data-class-inference.md` for corrected logic
- See `BUGFIX-public-classification-logic.md` for 'public' assignment rules

---

#### US-006: Discovery Job Status Tracking
**As a** governance officer  
**I want** to see the status of my discovery jobs  
**So that** I know when results are ready

**Story Points:** 2  
**Sprint:** Sprint 1  
**Priority:** P0

**Acceptance Criteria:**
- [ ] AC1: Discovery job created with status 'pending' when triggered
- [ ] AC2: Status updates to 'running' when processing starts
- [ ] AC3: Status updates to 'complete' when finished
- [ ] AC4: Status updates to 'failed' if error occurs
- [ ] AC5: Progress percentage tracked (0-100%)
- [ ] AC6: GET /api/discovery/jobs/{id} returns current status
- [ ] AC7: Frontend polls every 5 seconds for status updates
- [ ] AC8: Error message displayed if discovery fails

**Technical Notes:**
- See `data-model-specification.md` for discovery_jobs table schema
- See `api-surface-design.md` for status polling pattern

---

### EPIC-002: Decision Registry & Data Model

#### US-007: Database Schema Setup
**As a** developer  
**I want** the PostgreSQL schema created on Supabase  
**So that** all tables, enums, and constraints are ready for data

**Story Points:** 5  
**Sprint:** Sprint 1  
**Priority:** P0

**Acceptance Criteria:**
- [ ] AC1: Supabase project created and configured
- [ ] AC2: All 6 enums created (decision_type, authority_level, data_class, governance_state, risk_level, decision_status)
- [ ] AC3: Decisions table created with all columns and constraints
- [ ] AC4: discovery_jobs table created
- [ ] AC5: export_jobs table created
- [ ] AC6: CHECK constraints validate enum values
- [ ] AC7: Indexes created for performance (risk_level, status, governance_state)
- [ ] AC8: Migration SQL runs successfully without errors

**Technical Notes:**
- See `data-model-specification.md` for complete schema
- Run migration: `001_create_schema.sql`

---

#### US-008: PostgreSQL Functions Implementation
**As a** developer  
**I want** PostgreSQL functions for aggregations  
**So that** posture overview calculations are fast

**Story Points:** 3  
**Sprint:** Sprint 1  
**Priority:** P0

**Acceptance Criteria:**
- [ ] AC1: `get_posture_overview()` function created
- [ ] AC2: Function returns total_decisions count
- [ ] AC3: Function returns decisions_by_type breakdown
- [ ] AC4: Function returns decisions_by_authority breakdown
- [ ] AC5: Function returns decisions_by_risk breakdown
- [ ] AC6: Function returns governance_gaps count
- [ ] AC7: Function returns governance_gaps_by_risk breakdown
- [ ] AC8: Function returns high_risk_count
- [ ] AC9: Function executes in < 500ms for 10k decisions

**Technical Notes:**
- See `data-model-specification.md` for function definition
- See `api-surface-design.md` for API endpoint using this function

---

#### US-009: Sample Data Loading
**As a** developer  
**I want** sample decisions loaded for testing  
**So that** I can test UI and API without running discovery

**Story Points:** 2  
**Sprint:** Sprint 1  
**Priority:** P1

**Acceptance Criteria:**
- [ ] AC1: At least 50 sample decisions inserted
- [ ] AC2: Sample data covers all decision types
- [ ] AC3: Sample data covers all authority levels
- [ ] AC4: Sample data includes high-risk decisions
- [ ] AC5: Sample data includes governance gaps
- [ ] AC6: Sample data includes various workflows
- [ ] AC7: Seed SQL script runs successfully

**Technical Notes:**
- See `data-model-specification.md` for sample data
- Use realistic workflow names (e.g., "customer-support-agent", "doc-generator")

---

#### US-010: Supabase RLS Policies
**As a** developer  
**I want** Row Level Security policies configured  
**So that** data access is properly controlled

**Story Points:** 3  
**Sprint:** Sprint 1  
**Priority:** P1

**Acceptance Criteria:**
- [ ] AC1: RLS enabled on decisions table
- [ ] AC2: RLS enabled on discovery_jobs table
- [ ] AC3: RLS enabled on export_jobs table
- [ ] AC4: Authenticated users can read all decisions
- [ ] AC5: Authenticated users can create discovery jobs
- [ ] AC6: Authenticated users can create export jobs
- [ ] AC7: Anonymous users cannot access any data
- [ ] AC8: RLS policies tested and working

**Technical Notes:**
- See Supabase docs for RLS policy syntax
- Consider service role key for Edge Functions

---

### EPIC-003: Decision Authority Graph

#### US-011: Pie Chart Component Implementation
**As a** governance officer  
**I want** to see an interactive pie chart of AI decisions by authority level  
**So that** I understand my organization's decision posture at a glance

**Story Points:** 5  
**Sprint:** Sprint 2  
**Priority:** P0

**Acceptance Criteria:**
- [ ] AC1: Pie chart renders using Recharts or D3.js
- [ ] AC2: Chart segments represent authority levels (constrained, supervised, autonomous)
- [ ] AC3: Segment size proportional to decision count
- [ ] AC4: Color intensity indicates risk level (green/yellow/orange/red)
- [ ] AC5: Hover shows tooltip with count and percentage
- [ ] AC6: Chart animates on load
- [ ] AC7: Chart responsive (mobile + desktop)
- [ ] AC8: Chart loads in < 500ms for 1000 decisions

**Technical Notes:**
- See `component-specification.md` for DecisionAuthorityGraph component
- See `frontend-architecture.md` for visualization patterns

---

#### US-012: Authority Level Legend
**As a** governance officer  
**I want** a legend explaining authority levels  
**So that** I understand what each segment means

**Story Points:** 2  
**Sprint:** Sprint 2  
**Priority:** P0

**Acceptance Criteria:**
- [ ] AC1: Legend displays all authority levels (constrained, supervised, autonomous)
- [ ] AC2: Legend shows color for each level
- [ ] AC3: Legend shows decision count for each level
- [ ] AC4: Legend shows percentage for each level
- [ ] AC5: Legend includes descriptions (e.g., "Constrained: AI provides options, human decides")
- [ ] AC6: Legend positioned below chart

**Technical Notes:**
- Authority level descriptions in PRD
- See `component-specification.md` for legend design

---

#### US-013: Graph Drill-Down Interaction
**As a** governance officer  
**I want** to click a chart segment to filter decisions  
**So that** I can explore specific authority levels

**Story Points:** 3  
**Sprint:** Sprint 2  
**Priority:** P0

**Acceptance Criteria:**
- [ ] AC1: Click on segment filters decision list
- [ ] AC2: Filter applies authority_level = clicked segment
- [ ] AC3: Decision list updates immediately (< 200ms)
- [ ] AC4: URL updates with filter parameter
- [ ] AC5: Filter persists on page refresh
- [ ] AC6: "Clear filter" button resets to all decisions
- [ ] AC7: Segment highlights when active

**Technical Notes:**
- Use Redux for filter state
- See `frontend-architecture.md` for state management

---

#### US-014: Risk Level Color Coding
**As a** governance officer  
**I want** chart segments color-coded by risk level  
**So that** I can identify high-risk decisions quickly

**Story Points:** 3  
**Sprint:** Sprint 2  
**Priority:** P0

**Acceptance Criteria:**
- [ ] AC1: Low risk = green (#10B981)
- [ ] AC2: Medium risk = yellow (#F59E0B)
- [ ] AC3: High risk = orange (#F97316)
- [ ] AC4: Critical risk = red (#EF4444)
- [ ] AC5: Segment color = highest risk level in that authority level
- [ ] AC6: Color intensity gradient for mixed risk segments
- [ ] AC7: Accessible color contrast (WCAG AA)

**Technical Notes:**
- Colors from PRD design
- Consider colorblind-friendly palette

---

#### US-015: Graph Loading States
**As a** governance officer  
**I want** loading indicators while graph data fetches  
**So that** I know the system is working

**Story Points:** 2  
**Sprint:** Sprint 2  
**Priority:** P1

**Acceptance Criteria:**
- [ ] AC1: Skeleton loader displays while fetching data
- [ ] AC2: Spinner shows if data takes > 2 seconds
- [ ] AC3: Error message displays if fetch fails
- [ ] AC4: "Retry" button allows retry after error
- [ ] AC5: Empty state message if no decisions exist
- [ ] AC6: Loading states match design system

**Technical Notes:**
- Use SWR for data fetching
- See `frontend-architecture.md` for loading patterns

---

### EPIC-004: Dashboard & Posture Overview

#### US-016: Dashboard Layout Implementation
**As a** governance officer  
**I want** a dashboard with navigation and main content area  
**So that** I can access all Sentry features

**Story Points:** 3  
**Sprint:** Sprint 2  
**Priority:** P0

**Acceptance Criteria:**
- [ ] AC1: Dashboard has header with logo and user menu
- [ ] AC2: Dashboard has sidebar navigation (Dashboard, Decisions, Settings)
- [ ] AC3: Dashboard has main content area
- [ ] AC4: Navigation highlights active page
- [ ] AC5: Responsive layout (mobile + desktop)
- [ ] AC6: Sidebar collapsible on mobile
- [ ] AC7: Layout matches design system

**Technical Notes:**
- Use shadcn/ui components
- See `frontend-architecture.md` for layout structure

---

#### US-017: Posture Overview Cards
**As a** governance officer  
**I want** key metrics displayed as cards  
**So that** I can see my AI posture at a glance

**Story Points:** 5  
**Sprint:** Sprint 2  
**Priority:** P0

**Acceptance Criteria:**
- [ ] AC1: Total Decisions card shows count
- [ ] AC2: High-Risk Decisions card shows count (high + critical)
- [ ] AC3: Governance Gaps card shows count (missing governance)
- [ ] AC4: Cards show trend indicator (↑ ↓ →)
- [ ] AC5: Cards color-coded by severity
- [ ] AC6: Cards link to filtered views
- [ ] AC7: Data fetched from GET /api/posture/overview
- [ ] AC8: Data refreshes every 30 seconds via SWR

**Technical Notes:**
- See `api-surface-design.md` for API endpoint
- See `component-specification.md` for PostureOverview component

---

#### US-018: High-Risk Decision List
**As a** governance officer  
**I want** a list of high-risk decisions on the dashboard  
**So that** I can prioritize governance actions

**Story Points:** 5  
**Sprint:** Sprint 2  
**Priority:** P0

**Acceptance Criteria:**
- [ ] AC1: List displays decisions with risk_level = high or critical
- [ ] AC2: List shows decision name, workflow, risk level, governance state
- [ ] AC3: List sorted by risk level (critical first) then created_at
- [ ] AC4: List filterable by status (production, draft, deprecated)
- [ ] AC5: List filterable by governance_state
- [ ] AC6: Click decision navigates to detail page
- [ ] AC7: List paginated (20 per page)
- [ ] AC8: Data fetched from GET /api/decisions with filters

**Technical Notes:**
- See `api-surface-design.md` for API endpoint
- See `component-specification.md` for DecisionList component

---

#### US-019: Dashboard Data Refresh
**As a** governance officer  
**I want** dashboard data to refresh automatically  
**So that** I always see current information

**Story Points:** 2  
**Sprint:** Sprint 2  
**Priority:** P1

**Acceptance Criteria:**
- [ ] AC1: SWR auto-refreshes data every 30 seconds
- [ ] AC2: Manual refresh button in header
- [ ] AC3: Refresh indicator shows when fetching
- [ ] AC4: Stale data marked with timestamp
- [ ] AC5: Error handling for failed refreshes
- [ ] AC6: Offline mode indicator

**Technical Notes:**
- Use SWR refreshInterval option
- See `frontend-architecture.md` for data fetching patterns

---

### EPIC-005: Export & Reporting

#### US-020: PDF Export Trigger
**As a** governance officer  
**I want** to export decision summaries as PDF  
**So that** I can share reports with stakeholders

**Story Points:** 3  
**Sprint:** Sprint 2  
**Priority:** P1

**Acceptance Criteria:**
- [ ] AC1: "Export PDF" button visible on dashboard
- [ ] AC2: Click triggers POST /api/export/pdf
- [ ] AC3: Export job created with status 'pending'
- [ ] AC4: Export ID returned to frontend
- [ ] AC5: Job tracking UI appears (modal or notification)
- [ ] AC6: Export options: filters (risk_level, status), format options
- [ ] AC7: Button disabled while export in progress

**Technical Notes:**
- See `api-surface-design.md` for async export pattern
- See `data-model-specification.md` for export_jobs table

---

#### US-021: Export Status Polling
**As a** governance officer  
**I want** to see export progress  
**So that** I know when my PDF is ready

**Story Points:** 3  
**Sprint:** Sprint 2  
**Priority:** P1

**Acceptance Criteria:**
- [ ] AC1: Frontend polls GET /api/export/jobs/{id} every 3 seconds
- [ ] AC2: Status displayed: pending → running → complete
- [ ] AC3: Progress bar shows percentage (0-100%)
- [ ] AC4: Estimated time remaining displayed
- [ ] AC5: Notification shown when complete
- [ ] AC6: Download link provided when status = complete
- [ ] AC7: Error message shown if status = failed
- [ ] AC8: Polling stops after complete or failed

**Technical Notes:**
- Use SWR with refreshInterval for polling
- See `backend-deployment-architecture.md` for background worker

---

#### US-022: PDF Download
**As a** governance officer  
**I want** to download my exported PDF  
**So that** I can view and share the report

**Story Points:** 2  
**Sprint:** Sprint 2  
**Priority:** P1

**Acceptance Criteria:**
- [ ] AC1: Download button appears when export complete
- [ ] AC2: Click opens PDF in new tab
- [ ] AC3: PDF includes decision summary table
- [ ] AC4: PDF includes Decision Authority Graph image
- [ ] AC5: PDF includes posture metrics
- [ ] AC6: PDF includes report metadata (generated date, filters applied)
- [ ] AC7: PDF accessible for 7 days
- [ ] AC8: Download URL is signed and expires after 24 hours

**Technical Notes:**
- Use Supabase Storage for PDF files
- See `backend-deployment-architecture.md` for storage setup

---

### EPIC-006: Explainability Layer

#### US-023: Inference Reasoning Data Model
**As a** developer  
**I want** inference reasoning stored in the database  
**So that** users can view why classifications were made

**Story Points:** 3  
**Sprint:** Sprint 3  
**Priority:** P1

**Acceptance Criteria:**
- [ ] AC1: inference_reasoning column added to decisions table (JSONB)
- [ ] AC2: Discovery Engine populates reasoning during classification
- [ ] AC3: Reasoning includes data_classes explanation with evidence
- [ ] AC4: Reasoning includes authority_level explanation
- [ ] AC5: Reasoning includes risk_level calculation formula
- [ ] AC6: Reasoning includes confidence scores
- [ ] AC7: Reasoning includes tools_involved for each classification
- [ ] AC8: Migration runs successfully

**Technical Notes:**
- See `EXPLAINABILITY-CORRECTION-EPICS.md` for schema
- See `discovery-engine-architecture.md` for reasoning generation

---

#### US-024: Reasoning API Endpoint
**As a** developer  
**I want** an API endpoint to fetch inference reasoning  
**So that** frontend can display explanations

**Story Points:** 2  
**Sprint:** Sprint 3  
**Priority:** P1

**Acceptance Criteria:**
- [ ] AC1: GET /api/decisions/{id}/reasoning endpoint created
- [ ] AC2: Endpoint returns inference_reasoning JSONB
- [ ] AC3: Endpoint returns 200 OK with reasoning
- [ ] AC4: Endpoint returns 404 if decision not found
- [ ] AC5: Endpoint returns 200 with empty reasoning if no inference data
- [ ] AC6: Response matches schema in API specification
- [ ] AC7: Endpoint tested with Postman/curl

**Technical Notes:**
- See `api-surface-design.md` for endpoint spec
- Use Supabase direct query (no Edge Function needed)

---

#### US-025: Explainability Panel UI
**As a** governance officer  
**I want** to see why Sentry classified a decision  
**So that** I can validate the accuracy of inferences

**Story Points:** 3  
**Sprint:** Sprint 3  
**Priority:** P1

**Acceptance Criteria:**
- [ ] AC1: "Why?" button visible next to each inferred field
- [ ] AC2: Click opens ExplainabilityPanel accordion
- [ ] AC3: Panel shows reason (text explanation)
- [ ] AC4: Panel shows evidence (bulleted list)
- [ ] AC5: Panel shows tools involved (badge list)
- [ ] AC6: Panel shows confidence level (badge: high/medium/low)
- [ ] AC7: Panel collapsible/expandable
- [ ] AC8: Panel accessible (keyboard navigation, ARIA labels)

**Technical Notes:**
- See `component-specification.md` for ExplainabilityPanel component
- Use shadcn/ui Accordion component

---

### EPIC-007: User Correction Workflows

#### US-026: User Corrections Data Model
**As a** developer  
**I want** user corrections tracked in the database  
**So that** we can learn from false positives

**Story Points:** 3  
**Sprint:** Sprint 4  
**Priority:** P1

**Acceptance Criteria:**
- [ ] AC1: user_corrections table created
- [ ] AC2: Table tracks decision_id, field_corrected, original_value, corrected_value
- [ ] AC3: Table tracks corrected_by, corrected_at, correction_reason
- [ ] AC4: decisions_with_corrections view created
- [ ] AC5: View applies latest correction per field
- [ ] AC6: View includes has_corrections flag
- [ ] AC7: Indexes created for performance
- [ ] AC8: Migration runs successfully

**Technical Notes:**
- See `EXPLAINABILITY-CORRECTION-EPICS.md` for schema
- See `data-model-specification.md` for view definition

---

#### US-027: Correction Submission API
**As a** developer  
**I want** an API endpoint to submit corrections  
**So that** users can fix false positives

**Story Points:** 3  
**Sprint:** Sprint 4  
**Priority:** P1

**Acceptance Criteria:**
- [ ] AC1: POST /api/decisions/{id}/corrections endpoint created
- [ ] AC2: Endpoint validates field_corrected is valid (data_classes, authority_level, etc.)
- [ ] AC3: Endpoint validates corrected_value is valid enum value
- [ ] AC4: Endpoint stores original_value from decisions table
- [ ] AC5: Endpoint inserts correction into user_corrections table
- [ ] AC6: Endpoint returns 200 OK with correction record
- [ ] AC7: Endpoint returns 400 if validation fails
- [ ] AC8: Endpoint requires authentication

**Technical Notes:**
- See `api-surface-design.md` for endpoint spec
- Use Supabase Edge Function for validation logic

---

#### US-028: Correction Modal UI
**As a** governance officer  
**I want** to correct false positive classifications  
**So that** my dashboard shows accurate risk

**Story Points:** 5  
**Sprint:** Sprint 4  
**Priority:** P1

**Acceptance Criteria:**
- [ ] AC1: "Correct this" button visible next to inferred fields
- [ ] AC2: Click opens CorrectionModal dialog
- [ ] AC3: Modal shows current value (inferred)
- [ ] AC4: Modal shows input for corrected value (select/multi-select based on field)
- [ ] AC5: Modal shows textarea for reason (optional)
- [ ] AC6: Submit button triggers POST /api/decisions/{id}/corrections
- [ ] AC7: Success toast notification on submission
- [ ] AC8: Decision detail page refreshes with corrected value

**Technical Notes:**
- See `component-specification.md` for CorrectionModal component
- Use shadcn/ui Dialog component

---

#### US-029: Correction Analytics Dashboard
**As a** system admin  
**I want** to view correction analytics  
**So that** I can track inference quality

**Story Points:** 2  
**Sprint:** Sprint 4  
**Priority:** P2

**Acceptance Criteria:**
- [ ] AC1: Analytics page shows correction rate by field
- [ ] AC2: Analytics page shows most corrected decisions
- [ ] AC3: Analytics page shows correction trends over time
- [ ] AC4: Quality indicator: <5% = excellent, 5-10% = good, >10% = poor
- [ ] AC5: Data fetched from GET /api/analytics/corrections
- [ ] AC6: Charts use Recharts for visualization
- [ ] AC7: Exportable as CSV

**Technical Notes:**
- See `EXPLAINABILITY-CORRECTION-EPICS.md` for analytics queries
- Admin-only feature (consider RLS policy)

---

## Sprint Plan

### Sprint 1: Foundation (Week 1)

**Goal:** Database foundation + Discovery Engine core

**Story Points:** 21  
**Focus:** Backend infrastructure

**Stories:**
- US-001: LangChain Adapter (5 pts)
- US-002: OpenAI Adapter (3 pts)
- US-003: Anthropic Adapter (3 pts)
- US-004: Discovery Orchestrator (5 pts)
- US-006: Discovery Job Status (2 pts)
- US-007: Database Schema Setup (5 pts)
- US-008: PostgreSQL Functions (3 pts)
- US-009: Sample Data Loading (2 pts)
- US-010: Supabase RLS Policies (3 pts)

**Deliverables:**
- ✅ Database schema deployed
- ✅ All adapters functional
- ✅ Discovery orchestrator working
- ✅ Sample data loaded

**Definition of Done:**
- [ ] All unit tests passing
- [ ] Discovery runs end-to-end on sample repo
- [ ] Database queries < 500ms

---

### Sprint 2: Core UI + Classification (Week 2)

**Goal:** Dashboard + Decision Authority Graph + Classification

**Story Points:** 23  
**Focus:** Frontend + finishing Discovery Engine

**Stories:**
- US-005: Classification Algorithms (5 pts)
- US-011: Pie Chart Component (5 pts)
- US-012: Authority Level Legend (2 pts)
- US-013: Graph Drill-Down (3 pts)
- US-014: Risk Level Colors (3 pts)
- US-015: Graph Loading States (2 pts)
- US-016: Dashboard Layout (3 pts)
- US-017: Posture Overview Cards (5 pts)
- US-018: High-Risk Decision List (5 pts)
- US-019: Dashboard Data Refresh (2 pts)
- US-020: PDF Export Trigger (3 pts)
- US-021: Export Status Polling (3 pts)
- US-022: PDF Download (2 pts)

**Deliverables:**
- ✅ Dashboard live with Decision Authority Graph
- ✅ Posture overview metrics working
- ✅ High-risk decision list functional
- ✅ PDF export working

**Definition of Done:**
- [ ] All UI components render correctly
- [ ] Dashboard loads in < 2 seconds
- [ ] Export completes in < 60 seconds

---

### Sprint 3: Explainability (Week 3)

**Goal:** Add transparency and trust features

**Story Points:** 8  
**Focus:** Explainability layer

**Stories:**
- US-023: Inference Reasoning Data Model (3 pts)
- US-024: Reasoning API Endpoint (2 pts)
- US-025: Explainability Panel UI (3 pts)

**Deliverables:**
- ✅ Inference reasoning stored for all decisions
- ✅ Reasoning API endpoint working
- ✅ ExplainabilityPanel component live

**Definition of Done:**
- [ ] 100% of decisions have reasoning
- [ ] Reasoning viewable in < 3 clicks
- [ ] User satisfaction: "I understand why" > 80%

---

### Sprint 4: User Corrections (Week 4)

**Goal:** Enable user feedback and correction workflows

**Story Points:** 13  
**Focus:** User correction workflows + analytics

**Stories:**
- US-026: User Corrections Data Model (3 pts)
- US-027: Correction Submission API (3 pts)
- US-028: Correction Modal UI (5 pts)
- US-029: Correction Analytics Dashboard (2 pts)

**Deliverables:**
- ✅ User corrections tracked in database
- ✅ Correction submission working
- ✅ CorrectionModal component live
- ✅ Analytics dashboard showing correction rates

**Definition of Done:**
- [ ] Users can correct any classification
- [ ] Corrections apply immediately
- [ ] Correction rate < 10%
- [ ] Analytics dashboard accessible to admins

---

## Story Point Estimation Guide

**Fibonacci Scale:** 1, 2, 3, 5, 8, 13

**1 Point:** Trivial (< 2 hours)
- Configuration change
- Simple UI tweak
- Copy/paste with minor changes

**2 Points:** Simple (2-4 hours)
- Single component with minimal logic
- Simple API endpoint (CRUD)
- Straightforward database change

**3 Points:** Moderate (4-8 hours)
- Component with moderate complexity
- API endpoint with validation
- Database migration with constraints

**5 Points:** Complex (1-2 days)
- Complex component with state management
- API with business logic
- Multi-step workflow

**8 Points:** Very Complex (2-3 days)
- Multiple interconnected components
- Complex business logic
- Integration across multiple systems

**13 Points:** Epic-level (3-5 days)
- Should be broken down into smaller stories
- Indicates unknown complexity

---

## Acceptance Criteria Standards

**Format:** Each AC must be:
- ✅ Testable (can verify pass/fail)
- ✅ Specific (no ambiguity)
- ✅ Independent (can test in isolation)
- ✅ Valuable (contributes to user story goal)

**Numbering:** Use AC1, AC2, AC3... format

**Coverage Areas:**
- Functional requirements (what it does)
- Non-functional requirements (performance, accessibility)
- Error handling (what happens when things fail)
- Edge cases (boundary conditions)

**Example (Good):**
```
- [ ] AC1: Button displays "Export PDF" text
- [ ] AC2: Click triggers POST /api/export/pdf
- [ ] AC3: Response returns export_id within 2 seconds
- [ ] AC4: Error toast shown if API returns 500
```

**Example (Bad):**
```
- [ ] AC1: Button works properly
- [ ] AC2: Export functionality implemented
```

---

## Implementation Checklist

### Before Starting Sprint 1:
- [ ] Review all user stories with team
- [ ] Clarify any ambiguous acceptance criteria
- [ ] Set up development environment
- [ ] Create GitHub project board
- [ ] Assign stories to developers

### During Each Sprint:
- [ ] Daily standups (15 min)
- [ ] Update story status (To Do → In Progress → Review → Done)
- [ ] Write unit tests before code (TDD)
- [ ] Code review all PRs
- [ ] Test acceptance criteria before marking Done

### After Each Sprint:
- [ ] Sprint demo (show working features)
- [ ] Sprint retrospective (what went well, what to improve)
- [ ] Update velocity metrics
- [ ] Plan next sprint

---

## Success Metrics

**Sprint Velocity:**
- Target: 20-25 points/week
- Track actual vs. planned
- Adjust estimates based on velocity

**Story Completion Rate:**
- Target: 100% of committed stories completed per sprint
- Track carry-over stories (should be < 10%)

**Quality Metrics:**
- Unit test coverage: > 80%
- All acceptance criteria met before Done
- Zero critical bugs in production

**User Satisfaction:**
- User testing after Sprint 2 (dashboard + graph)
- Target: 80% user satisfaction with UI/UX
- Collect feedback on explainability (Sprint 3)

---

## Related Documents

**Architecture:**
- `system-architecture.md` — High-level system design
- `discovery-engine-architecture.md` — Discovery Engine details
- `data-model-specification.md` — Database schema (canonical)
- `api-surface-design.md` — API contracts (canonical)
- `adapter-interface-specification.md` — Adapter interfaces (canonical)
- `frontend-architecture.md` — Frontend patterns
- `component-specification.md` — React components

**Planning:**
- `SPRINT-PLAN.md` — Detailed 4-week sprint breakdown
- `IMPLEMENTATION-READINESS.md` — Implementation checklist
- `EXPLAINABILITY-CORRECTION-EPICS.md` — Epic 6 & 7 details

**Process:**
- `CANONICAL-SOURCE-HIERARCHY.md` — Source of truth hierarchy
- `VALIDATION-GATE-CHECKLIST.md` — Quality gates

---

**Document Status:** ✅ READY FOR IMPLEMENTATION  
**Next Step:** Create sprint backlog in GitHub Projects  
**Start Date:** Week of January 13, 2026 (Sprint 1)  
**Target Completion:** Week of February 10, 2026 (End of Sprint 4)

---

**Total Estimated Effort:** 89 story points ≈ 4 weeks with 2-3 developers

