# Sentry Phase 1 Architecture Design Plan

**Date:** 2026-01-07  
**Phase:** Architecture Design (Phase 1: Decision Posture)  
**Status:** 🟠 PLANNING  
**Input:** Updated Phase 1 PRD + Research Findings

---

## Executive Summary

This plan outlines the architecture design process for Sentry Phase 1, creating a comprehensive technical blueprint that enables:
- **< 30 min automated decision discovery** (80%+ coverage for LangChain/OpenAI/Anthropic)
- **Decision Authority Graph** as primary UI "aha moment"
- **Evidence production** (not compliance logic) for regulatory frameworks
- **Read-only observability** with zero enforcement

**Approach:** Collaborative BMAD architecture workflow with 8 structured steps, producing decision-focused documentation that prevents implementation conflicts.

---

## Architecture Design Goals

### Primary Objectives

1. **Discovery Engine Design**
   - Static analysis for LangChain, OpenAI, Anthropic
   - 80%+ coverage target for supported frameworks
   - Pluggable adapter architecture for future frameworks

2. **Decision Authority Graph**
   - Real-time aggregation of decision posture
   - Executive view optimized for instant comprehension
   - Board-ready visual (demo centerpiece)

3. **Data Model Implementation**
   - PostgreSQL schema (Supabase)
   - Canonical `decisions` table with enums
   - Scalable for Phase 2 expansion (Decision Impact)

4. **API Surface**
   - RESTful API for discovery operations
   - GraphQL for complex Decision Authority Graph queries
   - Webhook support for future integrations

5. **Frontend Architecture**
   - Next.js 14 App Router
   - Server components for performance
   - shadcn/ui component library
   - Optimistic UI for < 5 min visibility

6. **Backend Architecture**
   - Supabase (PostgreSQL + Auth + Storage)
   - Serverless functions for discovery jobs
   - Background workers for async processing

---

## Phase 1 Constraints (From PRD)

**IN SCOPE:**
- ✅ Automated discovery (read-only)
- ✅ Decision Posture mapping (what *can* happen)
- ✅ Decision Authority Graph (executive view)
- ✅ Export/share (PDF, link)
- ✅ < 30 min time-to-value
- ✅ 80%+ coverage for supported frameworks

**OUT OF SCOPE:**
- ❌ Authentication / multi-tenant (Phase 1 = single tenant)
- ❌ Runtime monitoring (Phase 2)
- ❌ Enforcement / blocking
- ❌ Policy authoring
- ❌ Alerts / notifications
- ❌ Prompt inspection / model explainability

---

## Architecture Design Process (BMAD Workflow)

We'll use the BMAD `create-architecture` workflow with 8 structured steps:

### Step 1: Initialization & Context
**Goal:** Load project context, identify architectural inputs (PRD, research, DB schema)  
**Output:** Architecture scope confirmation, input documents loaded

### Step 2: Project Context
**Goal:** Understand product vision, constraints, and success criteria  
**Output:** Context summary confirming alignment with Phase 1 PRD

### Step 3: Architectural Starter
**Goal:** Establish high-level architecture approach and patterns  
**Output:** System architecture diagram, component breakdown

### Step 4: Architecture Decisions
**Goal:** Document critical architectural decisions (ADRs)  
**Output:** Decision records for key choices (Next.js, Supabase, discovery approach)

### Step 5: Architecture Patterns
**Goal:** Define reusable patterns and conventions  
**Output:** Discovery adapter pattern, API patterns, data access patterns

### Step 6: System Structure
**Goal:** Detailed component specifications  
**Output:** Discovery engine spec, API spec, UI component architecture

### Step 7: Validation
**Goal:** Validate architecture against Phase 1 success criteria  
**Output:** Architecture review checklist, risk assessment

### Step 8: Completion
**Goal:** Finalize architecture document  
**Output:** Complete architecture blueprint ready for implementation

---

## Key Architectural Artifacts to Produce

### 1. System Architecture Diagram
**Purpose:** High-level view of system components and data flow  
**Includes:**
- Frontend (Next.js App Router)
- Backend API (Supabase Edge Functions)
- Database (Supabase PostgreSQL)
- Discovery Engine (Static Analysis)
- External integrations (GitHub, code repos)

### 2. Discovery Engine Architecture
**Purpose:** Detailed design of automated decision discovery  
**Includes:**
- **Adapter Pattern:** Pluggable framework-specific adapters
- **LangChain Adapter:** Parse agent configs, tool declarations, chains
- **OpenAI Adapter:** Detect API calls, function calling, assistants
- **Anthropic Adapter:** Detect Claude API usage, tool use
- **Normalization Layer:** Convert framework-specific to canonical decision schema
- **Classification Logic:** Infer authority levels, data classes, risk levels

**Target:** 80%+ coverage for well-defined workflows in supported frameworks

### 3. Data Model Specification
**Purpose:** PostgreSQL schema implementation details  
**Includes:**
- `decisions` table (from `database-schema_filled.md`)
- Enums: `decision_type`, `authority_level`, `governance_state`, `risk_level`, `decision_status`
- Indexes for performance
- Migration strategy
- Seed data for demo

### 4. Decision Authority Graph Design
**Purpose:** Aggregation logic and UI specification  
**Includes:**
- **Data Queries:** Aggregate high-risk decisions, missing governance, regulated data exposure
- **Calculation Logic:** Risk scoring, governance gap identification
- **UI Components:** Executive dashboard, drill-down views
- **Performance:** Real-time updates, optimistic UI, caching strategy

### 5. API Surface Design
**Purpose:** External interface for frontend and future integrations  
**Includes:**
- **Discovery API:** `/api/discovery/scan`, `/api/discovery/status`
- **Decisions API:** `/api/decisions`, `/api/decisions/:id`
- **Posture API:** `/api/posture/overview`, `/api/posture/graph`
- **Export API:** `/api/export/summary`, `/api/export/pdf`
- **GraphQL Schema:** Complex queries for Decision Authority Graph

### 6. Frontend Architecture
**Purpose:** Next.js 14 app structure and component hierarchy  
**Includes:**
- **App Router Structure:** `/app/connect`, `/app/mapping`, `/app/posture`, `/app/decisions/[id]`, `/app/export`
- **Server Components:** For initial page loads and SEO
- **Client Components:** For interactive elements (filters, drill-downs)
- **shadcn/ui Integration:** Button, Card, Table, Dialog, Badge components
- **State Management:** React Context for global state, SWR for data fetching
- **Styling:** Tailwind CSS with design tokens

### 7. Backend Architecture
**Purpose:** Supabase configuration and serverless functions  
**Includes:**
- **Database:** PostgreSQL with Row Level Security (RLS) disabled for Phase 1 single-tenant
- **Edge Functions:** Discovery job orchestration, export generation
- **Storage:** Uploaded configs, generated reports
- **Realtime:** (Optional) Live updates for discovery progress

### 8. Deployment Architecture
**Purpose:** Infrastructure and deployment strategy  
**Includes:**
- **Frontend:** Vercel (Next.js optimal)
- **Backend:** Supabase (managed PostgreSQL + Edge Functions)
- **CI/CD:** GitHub Actions for automated deployments
- **Environments:** Development, Staging, Production
- **Monitoring:** Vercel Analytics, Supabase Metrics

### 9. Architecture Decision Records (ADRs)
**Purpose:** Document critical architectural choices  
**Examples:**
- **ADR-001:** Why Next.js 14 App Router (vs Pages Router / other frameworks)
- **ADR-002:** Why Supabase (vs custom PostgreSQL + serverless)
- **ADR-003:** Why static analysis first (vs runtime instrumentation)
- **ADR-004:** Why LangChain/OpenAI/Anthropic priority (vs other frameworks)
- **ADR-005:** Why single-tenant Phase 1 (vs multi-tenant from start)
- **ADR-006:** Why GraphQL for graph queries (vs REST only)

### 10. Non-Functional Requirements
**Purpose:** Performance, security, scalability targets  
**Includes:**
- **Performance:** < 30 min discovery, < 5 min visibility, < 2s UI response
- **Scalability:** Support 100-1000 decisions per organization in Phase 1
- **Security:** Read-only access, no data exfiltration, secure integrations
- **Reliability:** 99.9% uptime target, graceful degradation
- **Maintainability:** Clear code organization, comprehensive tests

---

## Technical Stack (Updated per ADR-006)

### Frontend
- **Framework:** React 18 with Vite (SPA architecture - see ADR-006)
- **Language:** TypeScript 5.x
- **UI Library:** Template components (Radix UI primitives + Tailwind CSS)
- **Styling:** Tailwind CSS 3.x with design system
- **State:** Redux Toolkit for dashboard state + SWR for data fetching
- **Routing:** React Router v6
- **Charts:** Recharts + D3.js (for Decision Authority Graph visualizations)
- **Forms:** React Hook Form
- **Animation:** Framer Motion
- **Icons:** lucide-react

### Backend
- **Database:** Supabase (PostgreSQL 15+)
- **API:** Supabase Edge Functions (Deno runtime)
- **Auth:** Supabase Auth (disabled for Phase 1, enabled Phase 2+)
- **Storage:** Supabase Storage (for reports, uploads)

### Discovery Engine
- **Language:** TypeScript/Node.js
- **Static Analysis:** AST parsing (Babel, TypeScript Compiler API)
- **Framework Libraries:**
  - `langchain` SDK (for LangChain detection)
  - `openai` SDK (for OpenAI API detection)
  - `@anthropic-ai/sdk` (for Claude detection)

### Infrastructure
- **Frontend Hosting:** Vercel
- **Backend Hosting:** Supabase (managed)
- **CI/CD:** GitHub Actions
- **Monitoring:** Vercel Analytics, Supabase Metrics

---

## Architecture Design Sessions Plan

### Session 1: System Architecture & Discovery Engine (2-3 hours)
**Focus:** High-level architecture and discovery approach
- System architecture diagram
- Discovery engine design (adapter pattern)
- LangChain/OpenAI/Anthropic adapter specs
- Normalization and classification logic

**Deliverables:**
- System architecture diagram
- Discovery engine architecture document
- Adapter interface specification

---

### Session 2: Data Model & API Surface (1-2 hours)
**Focus:** Database schema and API design
- Confirm `decisions` table from `database-schema_filled.md`
- Define API endpoints (REST + GraphQL)
- Design API request/response schemas
- Error handling and validation

**Deliverables:**
- Data model specification
- API surface documentation
- GraphQL schema for Decision Authority Graph

---

### Session 3: Template Integration & Component Architecture (1-2 hours)
**Focus:** Adapting template components to Sentry requirements
- Decision Authority Graph aggregation logic (adapt DecisionGraph.jsx)
- Component mapping (template → Phase 1 requirements)
- State management integration (Redux + SWR)
- Data flow (Supabase → Redux → Components)
- Template component customization strategy

**Deliverables:**
- Component integration plan
- Template-to-Sentry mapping document
- Data flow architecture

**Note:** Template provides 70-80% of UI components, reducing Session 3 from ground-up design to integration strategy.

---

### Session 4: Backend & Deployment (1-2 hours)
**Focus:** Backend services and infrastructure
- Supabase Edge Functions for discovery orchestration
- Background job processing
- Export generation (PDF, links)
- Deployment architecture (Vercel + Supabase)
- CI/CD pipeline

**Deliverables:**
- Backend architecture document
- Deployment architecture diagram
- CI/CD workflow specification

---

### Session 5: ADRs & Validation (1 hour)
**Focus:** Document decisions and validate
- Write Architecture Decision Records (ADRs)
- Validate against Phase 1 success criteria
- Risk assessment
- Implementation readiness check

**Deliverables:**
- 5-6 ADRs for critical decisions
- Architecture validation checklist
- Risk mitigation plan

---

## Total Estimated Time: 7-11 hours over 5 sessions

**Recommended schedule:**
- Day 1: Session 1 (System + Discovery)
- Day 2: Session 2 (Data + API) + Session 3 (Graph + Frontend)
- Day 3: Session 4 (Backend + Deployment) + Session 5 (ADRs + Validation)

---

## Success Criteria for Architecture Design

Architecture is complete when:

- ✅ System architecture diagram clearly shows all components and data flow
- ✅ Discovery engine design specifies 80%+ coverage approach for LangChain/OpenAI/Anthropic
- ✅ Decision Authority Graph aggregation logic is fully specified
- ✅ Data model matches `database-schema_filled.md` with implementation details
- ✅ API surface is fully documented (REST + GraphQL)
- ✅ Frontend architecture enables < 5 min visibility and < 2s response
- ✅ Backend architecture supports < 30 min discovery time
- ✅ 5+ ADRs document critical architectural choices
- ✅ Architecture aligns with Phase 1 constraints (no auth, no enforcement, read-only)
- ✅ Architecture enables Phase 2 expansion (Decision Impact) without major rework

---

## Open Questions for Architecture Sessions

1. **Discovery Approach:** Static analysis only, or hybrid static + basic runtime hooks?
2. **LangChain Detection:** Config parsing vs code AST analysis vs both?
3. **API Choice:** REST-only, GraphQL-only, or REST + GraphQL hybrid?
4. **Real-time Updates:** WebSockets for discovery progress, or polling?
5. **Export Format:** PDF generation approach (server-side vs client-side)?
6. **Demo Data:** Seed realistic demo data for YC demo?
7. **Error Handling:** Graceful degradation if framework adapter fails to parse?
8. **Performance:** Caching strategy for Decision Authority Graph queries?

**These will be resolved during architecture sessions.**

---

## Inputs for Architecture Design

### Phase 1 PRD (Updated)
- Location: `/specs/phase-1-prd.md`
- Key sections:
  - Decision Posture definition
  - Decision Authority Graph specification
  - Success criteria (< 30 min, 80% coverage, < 5 min visibility)
  - OUT OF SCOPE constraints

### Database Schema
- Location: `/specs/database-schema_filled.md`
- Canonical `decisions` table with enums
- Indexes and constraints

### Research Findings
- Location: `/_bmad-output/planning-artifacts/research/`
- Market validation (consultant replacement economics)
- Domain validation (regulatory evidence framing)
- Technical trends (observability-first, federated governance)

### Engineering PRD
- Location: `/specs/phase-1-engineering-prd.md`
- Technical implementation requirements
- Discovery pipeline specification

---

## Next Steps

1. **Kick off BMAD architecture workflow** (Step 1: Initialization)
2. **Session 1:** System architecture + Discovery engine design
3. **Session 2:** Data model + API surface
4. **Session 3:** Decision Authority Graph + Frontend architecture
5. **Session 4:** Backend + Deployment architecture
6. **Session 5:** ADRs + Validation

**Ready to begin:** Architecture design sessions can start immediately with updated Phase 1 PRD as input.

---

## Output Location

All architecture artifacts will be created in:
`/_bmad-output/planning-artifacts/architecture/`

**Files to produce:**
- `system-architecture-diagram.md` (or Excalidraw)
- `discovery-engine-architecture.md`
- `data-model-specification.md`
- `api-surface-design.md`
- `decision-authority-graph-design.md`
- `frontend-architecture.md`
- `backend-architecture.md`
- `deployment-architecture.md`
- `adr/` directory with individual ADR files
- `ARCHITECTURE-COMPLETE.md` (final summary document)

---

**Status:** 🟠 READY TO BEGIN  
**Estimated Completion:** 3 days (7-11 hours of focused work)  
**Next Action:** Kick off BMAD architecture workflow Session 1

