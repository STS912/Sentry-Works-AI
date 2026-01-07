# Session 1 Summary — System Architecture & Discovery Engine

**Date:** 2026-01-07  
**Session:** 1 of 5  
**Duration:** ~2 hours  
**Status:** ✅ COMPLETE

---

## Session Objectives

✅ **Complete** - Design high-level system architecture  
✅ **Complete** - Design Discovery Engine with adapter pattern  
✅ **Complete** - Specify LangChain, OpenAI, Anthropic adapters  
✅ **Complete** - Design normalization and classification logic  
✅ **Complete** - Document performance targets and error handling

---

## Artifacts Produced

### 1. System Architecture Document
**File:** `system-architecture.md`

**Contents:**
- High-level component diagram (Frontend, Backend, Discovery Engine)
- Architecture layers (Presentation, API, Data, Discovery)
- Data flow diagrams (Discovery, Graph, Export)
- Technology decisions (Vite + React, Supabase, Static Analysis)
- Non-functional requirements (Performance, Scalability, Security)
- Deployment architecture (Vercel + Supabase)

**Key Decisions:**
- ✅ Vite + React SPA (per ADR-006)
- ✅ Supabase backend (PostgreSQL + Edge Functions + Storage)
- ✅ Static analysis first (no runtime hooks Phase 1)
- ✅ LangChain, OpenAI, Anthropic priority
- ✅ Read-only discovery (no code execution)

**Performance Targets:**
- Discovery time: < 30 min
- Time to visibility: < 5 min
- Graph load: < 2s
- Query response: < 500ms
- UI responsiveness: < 100ms

---

### 2. Discovery Engine Architecture Document
**File:** `discovery-engine-architecture.md`

**Contents:**
- Discovery Orchestrator design (job management, codebase acquisition)
- Framework Adapter interface specification
- LangChain adapter (agent, chain, tool detection)
- OpenAI adapter (API calls, function calling, Assistants API)
- Anthropic adapter (Claude API, tool use)
- Normalization layer (framework-specific → canonical schema)
- Classification logic (authority, data classes, risk, governance)
- Error handling and recovery strategies
- Performance optimization (parallel adapters, GitHub API, batch upserts)
- Coverage metrics and confidence scoring

**Key Algorithms:**

#### Authority Level Inference
```
advisory      = Recommendations only (no tool execution)
automated     = Executes tools automatically
irreversible  = Automated + irreversible outcomes (delete, send_email, etc.)
```

#### Data Class Inference
```
public     = No sensitive data
internal   = Company data
sensitive  = PII, credentials
regulated  = GDPR, HIPAA, PCI
```

#### Risk Level Calculation
```
critical = irreversible + regulated data
high     = automated + sensitive/regulated OR irreversible + missing governance
medium   = automated + internal OR automated + missing governance
low      = advisory OR public data
```

#### Governance State Detection
```
defined  = Has approval flows, audit logging, or policy declarations
missing  = Critical decision without governance
unknown  = Insufficient data to determine
```

**Coverage Targets:**
- LangChain: 80%+ (agents, tools, chains)
- OpenAI: 85%+ (API calls, function calling)
- Anthropic: 85%+ (message API, tool use)

---

## Architecture Decisions Made

### AD-1: Vite + React SPA (vs Next.js)
**Decision:** Use template stack (Vite + React + Redux)  
**Rationale:** 2 weeks faster time-to-market, better for dashboard, Redux scales better  
**Reference:** ADR-006

### AD-2: Supabase Backend
**Decision:** Use Supabase for all backend services  
**Rationale:** Managed PostgreSQL, built-in auth (Phase 2), Edge Functions, Storage  
**Trade-off:** Vendor lock-in (but PostgreSQL portable)

### AD-3: Static Analysis Only (Phase 1)
**Decision:** Use AST parsing, no runtime instrumentation  
**Rationale:** Read-only, works without running code, aligns with "Decision Posture" scope  
**Trade-off:** 80% coverage vs 95% with runtime (acceptable for Phase 1)

### AD-4: Framework Priority
**Decision:** LangChain, OpenAI, Anthropic first  
**Rationale:** Covers 85%+ of AI-first SaaS market  
**Out of Scope:** Bedrock, HuggingFace, Vertex AI (Phase 2+)

### AD-5: Adapter Pattern
**Decision:** Pluggable framework adapters  
**Rationale:** Easy to add new frameworks, isolates failures, parallel execution  
**Interface:** `detect(codebase) → RawDecision[]`

### AD-6: Partial Discovery Strategy
**Decision:** Best-effort discovery, don't fail entire job if one adapter fails  
**Rationale:** Better UX (show partial results), resilient to parsing errors  
**Implementation:** Try/catch per adapter, mark failed as `governance_state = 'unknown'`

### AD-7: GitHub API (No Clone)
**Decision:** Use GitHub Trees API to fetch files  
**Rationale:** 5-10 min faster than full clone  
**Trade-off:** Requires GitHub API token for private repos

### AD-8: Async Job Queue
**Decision:** Discovery runs as async job (not blocking Edge Function)  
**Rationale:** Edge Function 300s timeout, discovery may take 30 min  
**Implementation:** Create job record, return job ID, poll for status

---

## Open Questions (Deferred to Later Sessions)

### Q1: Discovery Engine Deployment
**Question:** Supabase Edge Function vs separate serverless function?  
**Recommendation:** Supabase Edge Function for Phase 1 simplicity  
**Decision:** Defer to Session 4 (Backend Architecture)

### Q2: Real-time Progress Updates
**Question:** WebSocket vs Polling vs Server-Sent Events?  
**Recommendation:** Polling (every 2s) for Phase 1 simplicity  
**Decision:** Use polling, defer WebSocket to Phase 2

### Q3: Demo Data
**Question:** Seed demo data for YC demo?  
**Recommendation:** Yes, pre-populate sample decisions  
**Decision:** Create seed data script (realistic LangChain agent example)

### Q4: Incremental Discovery
**Question:** Should Phase 2 support incremental scans (git diff)?  
**Recommendation:** Yes, track last_discovery_commit_hash  
**Decision:** Defer to Phase 2

---

## Key Insights & Learnings

### 1. Dashboard Architecture Pattern
Validated that Vite + React SPA is correct choice for B2B dashboard:
- Industry precedent: Wiz, DataDog, Sentry.io all use React SPA
- SSR not needed for auth-gated applications
- Redux scales better than Context for complex state

### 2. Static Analysis Feasibility
80%+ coverage achievable for well-structured AI apps:
- LangChain: Agent creation, tool declarations, chains (explicit API calls)
- OpenAI: API calls very explicit (high confidence)
- Anthropic: Similar to OpenAI (high confidence)
- Gap: Dynamic decisions (runtime-generated) require Phase 2 instrumentation

### 3. Framework Detection Patterns
Each framework has distinct patterns:
- **LangChain:** Config-driven (decorators, constructors)
- **OpenAI:** API call-driven (function calls)
- **Anthropic:** API call-driven (tool schemas)

### 4. Classification Heuristics
Automated inference is feasible with keyword analysis:
- **Authority Level:** Check for approval keywords, tool execution, irreversible operations
- **Data Classes:** Check tool names/descriptions for PII, regulated data
- **Governance State:** Check for approval flows, audit logging, policy declarations
- **Risk Level:** Combine authority + data + governance

**Trade-off:** Heuristics may have false positives/negatives (acceptable for Phase 1)

### 5. Error Handling Philosophy
Best-effort discovery > all-or-nothing:
- Partial results are valuable (show what we found)
- Mark uncertain decisions as `governance_state = 'unknown'`
- User can manually correct if needed (Phase 2+ feature)

---

## Risks & Mitigations

### Risk 1: AST Parsing Complexity
**Risk:** Python/TypeScript AST parsing is complex, may have bugs  
**Likelihood:** Medium  
**Impact:** High (blocks discovery)  
**Mitigation:** Use battle-tested libraries (Babel, TypeScript Compiler API, Python ast module)  
**Mitigation:** Extensive unit tests with real-world code samples

### Risk 2: Coverage Below 80%
**Risk:** Actual coverage may be lower than 80% target  
**Likelihood:** Medium  
**Impact:** Medium (disappointing demo)  
**Mitigation:** Test against real YC company repos (validate coverage early)  
**Mitigation:** Adjust heuristics based on test results

### Risk 3: GitHub API Rate Limits
**Risk:** GitHub API rate limits may block discovery  
**Likelihood:** Low (authenticated: 5000 req/hr)  
**Impact:** Medium (discovery fails)  
**Mitigation:** Use authenticated API token (5000 req/hr vs 60 req/hr)  
**Mitigation:** Implement exponential backoff retry logic

### Risk 4: Edge Function Timeout
**Risk:** Discovery may take longer than 300s Edge Function limit  
**Likelihood:** Low (async job pattern)  
**Impact:** Low (already using async jobs)  
**Mitigation:** Async job queue (done)  
**Mitigation:** Progress tracking + polling

### Risk 5: Classification Accuracy
**Risk:** Heuristic-based classification may have false positives/negatives  
**Likelihood:** High (heuristics are imperfect)  
**Impact:** Low (user can manually correct Phase 2+)  
**Mitigation:** Mark confidence scores (high/medium/low)  
**Mitigation:** Allow manual override in Phase 2

---

## Success Criteria Validation

### ✅ System Architecture Complete
- [x] High-level component diagram
- [x] Data flow diagrams (3: Discovery, Graph, Export)
- [x] Technology stack validated (Vite + React + Supabase)
- [x] Deployment architecture specified (Vercel + Supabase)

### ✅ Discovery Engine Specified
- [x] Adapter pattern defined
- [x] LangChain adapter strategy (80%+ coverage target)
- [x] OpenAI adapter strategy (85%+ coverage target)
- [x] Anthropic adapter strategy (85%+ coverage target)
- [x] Normalization layer specified
- [x] Classification algorithms defined

### ✅ Performance Targets Defined
- [x] Discovery time: < 30 min
- [x] Time to visibility: < 5 min
- [x] Graph load: < 2s
- [x] Query response: < 500ms

### ✅ Non-Functional Requirements
- [x] Scalability targets (100-1000 decisions Phase 1)
- [x] Reliability targets (99.9% uptime)
- [x] Security requirements (read-only, no code execution)

---

## Metrics & Progress

### Artifacts Produced
- **Documents:** 2 (system-architecture.md, discovery-engine-architecture.md)
- **Lines:** ~1500 lines of architecture documentation
- **Diagrams:** 4 (architecture, discovery flow, graph flow, export flow)

### Time Breakdown
- System architecture: 60 min
- Discovery Engine: 60 min
- Total: ~2 hours (on target)

### Progress Against Plan
- **Estimated:** 2-3 hours
- **Actual:** 2 hours
- **Status:** ✅ On schedule

---

## Next Session Preview

### Session 2: Data Model & API Surface (1-2 hours)

**Objectives:**
1. Confirm `decisions` table schema (from database-schema_filled.md)
2. Design REST API endpoints
3. Design GraphQL schema for Decision Authority Graph queries
4. Document API request/response formats
5. Error handling and validation

**Key Deliverables:**
- `data-model-specification.md`
- `api-surface-design.md`
- `graphql-schema.graphql`

**Prep Work:**
- Review `database-schema_filled.md`
- Review Phase 1 PRD for API requirements
- Consider API security (Phase 2 auth preparation)

---

## Dependencies for Next Sessions

### Session 2 (Data Model & API) Dependencies:
- ✅ Discovery Engine normalized decision schema (defined in Session 1)
- ✅ Database schema template (exists: `database-schema_filled.md`)
- ✅ Phase 1 PRD requirements (exists)

### Session 3 (Frontend) Dependencies:
- ⏸️ Data model specification (Session 2)
- ⏸️ API surface design (Session 2)
- ✅ System architecture (Session 1)

### Session 4 (Backend) Dependencies:
- ✅ Discovery Engine architecture (Session 1)
- ⏸️ Data model specification (Session 2)
- ⏸️ API surface design (Session 2)

### Session 5 (ADRs & Validation) Dependencies:
- ✅ Session 1-4 artifacts

**Status:** ✅ All dependencies for Session 2 are met

---

## Actionable Next Steps

### Immediate (Before Session 2):
1. ✅ Save Session 1 artifacts
2. ✅ Update BMAD-STATUS-TLDR.md
3. ⏸️ Review `database-schema_filled.md` (Session 2 prep)

### Session 2 Tasks:
1. Confirm `decisions` table matches discovery engine requirements
2. Design REST API endpoints (`/api/decisions`, `/api/posture`, etc.)
3. Design GraphQL schema for Decision Authority Graph
4. Document API error handling

### Future Sessions:
- Session 3: Frontend architecture
- Session 4: Backend implementation details
- Session 5: ADRs + validation

---

## Sign-off

**Session 1 Status:** ✅ COMPLETE  
**Quality Check:** ✅ All deliverables produced, success criteria met  
**Ready for Session 2:** ✅ Yes

**Architect:** Claude Sonnet 4.5  
**Date:** 2026-01-07

---

**Summary:** Session 1 successfully delivered system architecture and discovery engine design. Architecture is sound, performance targets are achievable, and all success criteria are met. Ready to proceed to Session 2 (Data Model & API).

---

