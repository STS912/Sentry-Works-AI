# Sentry Phase 1 — System Architecture

**Date:** 2026-01-07  
**Session:** 1 of 5 (System Architecture & Discovery Engine)  
**Status:** 🟢 IN PROGRESS  
**Stack:** Vite + React SPA, Supabase, TypeScript

---

## Executive Summary

Sentry Phase 1 is a **read-only AI decision discovery platform** that maps decision authority across AI-first SaaS applications. The architecture is optimized for:
- **< 30 min automated discovery** (80%+ coverage)
- **< 5 min visibility** (Decision Authority Graph)
- **Zero runtime overhead** (static analysis only)
- **Single-tenant simplicity** (auth deferred to Phase 2)

**Architecture Pattern:** Client-heavy SPA with serverless backend functions for discovery orchestration.

---

## 1. System Architecture Overview

### 1.1 High-Level Component Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                          USER INTERFACE                             │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │          Vite + React SPA (Client-Heavy Dashboard)            │  │
│  │  ┌─────────────┐  ┌──────────────┐  ┌──────────────────────┐ │  │
│  │  │  Connect    │  │   Decision   │  │  Decision Authority  │ │  │
│  │  │  Sources    │  │   Inventory  │  │       Graph          │ │  │
│  │  │  (Phase 1)  │  │   (Detail)   │  │   (Executive View)   │ │  │
│  │  └─────────────┘  └──────────────┘  └──────────────────────┘ │  │
│  │  ┌─────────────┐  ┌──────────────┐  ┌──────────────────────┐ │  │
│  │  │   Filters   │  │   Export     │  │    High-Risk Paths   │ │  │
│  │  │  (Multi-    │  │  (PDF/Link)  │  │    (Phase 1 Scope)   │ │  │
│  │  │dimensional) │  │              │  │                      │ │  │
│  │  └─────────────┘  └──────────────┘  └──────────────────────┘ │  │
│  │                                                               │  │
│  │  State Management: Redux Toolkit + RTK Query                 │  │
│  │  Data Fetching: SWR (real-time) + Supabase Client            │  │
│  │  UI Components: Template (Radix UI + Tailwind CSS)           │  │
│  └───────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                                 │
                                 │ HTTPS (Supabase Client)
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     SUPABASE BACKEND LAYER                          │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │                      PostgreSQL Database                       │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐   │  │
│  │  │  decisions   │  │  discovery_  │  │  export_jobs      │   │  │
│  │  │  (canonical) │  │  jobs        │  │                   │   │  │
│  │  └──────────────┘  └──────────────┘  └───────────────────┘   │  │
│  └───────────────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │              Supabase Edge Functions (Deno)                   │  │
│  │  ┌──────────────────┐  ┌────────────────┐  ┌──────────────┐  │  │
│  │  │  discovery-      │  │  export-pdf    │  │  posture-    │  │  │
│  │  │  orchestrate     │  │  (generate     │  │  aggregate   │  │  │
│  │  │  (trigger scan)  │  │  summary)      │  │  (pre-calc)  │  │  │
│  │  └──────────────────┘  └────────────────┘  └──────────────┘  │  │
│  └───────────────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │                   Supabase Storage                            │  │
│  │  - Uploaded config files                                      │  │
│  │  - Generated reports (PDF)                                    │  │
│  │  - Discovery job artifacts                                    │  │
│  └───────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                                 │
                                 │ Invokes (serverless)
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      DISCOVERY ENGINE                               │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │              Discovery Orchestrator (TypeScript)              │  │
│  │  - Job scheduling                                             │  │
│  │  - Adapter coordination                                       │  │
│  │  - Error handling & retry logic                               │  │
│  │  - Progress tracking                                          │  │
│  └───────────────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │                    Framework Adapters                         │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────────────────┐  │  │
│  │  │ LangChain  │  │   OpenAI   │  │      Anthropic         │  │  │
│  │  │  Adapter   │  │   Adapter  │  │       Adapter          │  │  │
│  │  │            │  │            │  │                        │  │  │
│  │  │ - Config   │  │ - API call │  │ - Claude API calls     │  │  │
│  │  │   parsing  │  │   detect   │  │ - Tool use detection   │  │  │
│  │  │ - Agent    │  │ - Function │  │ - Prompt analysis      │  │  │
│  │  │   detect   │  │   calling  │  │                        │  │  │
│  │  │ - Tool     │  │ - Assistant│  │                        │  │  │
│  │  │   extract  │  │   API      │  │                        │  │  │
│  │  └────────────┘  └────────────┘  └────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │              Normalization & Classification                   │  │
│  │  - Framework-specific → Canonical decision schema             │  │
│  │  - Derive authority_level (advisory/automated/irreversible)   │  │
│  │  - Infer data_classes (public/internal/sensitive/regulated)   │  │
│  │  - Calculate risk_level (low/medium/high/critical)            │  │
│  │  - Determine governance_state (defined/missing/unknown)       │  │
│  └───────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                                 │
                                 │ Reads (GitHub API / Git CLI)
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       CODE REPOSITORIES                             │
│  - GitHub repos                                                     │
│  - GitLab repos                                                     │
│  - Local file system (Phase 1)                                     │
│  - Uploaded config files (Phase 1)                                 │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 2. Architecture Layers

### 2.1 Presentation Layer (React SPA)

**Technology:** Vite + React 18 + TypeScript

**Responsibilities:**
- Render Decision Authority Graph (executive view)
- Display decision inventory (filterable table)
- Handle user interactions (connect sources, trigger discovery, export)
- Manage client-side state (Redux Toolkit)
- Optimistic UI updates (< 5 min visibility target)

**Key Components:**
- `ConnectSources` - GitHub/GitLab/File upload integration
- `DecisionInventory` - Filterable table of all discovered decisions
- `DecisionAuthorityGraph` - Visual executive dashboard
- `HighRiskPaths` - Filtered view of high-risk decisions (Phase 1 scope)
- `DecisionDetail` - Drill-down view for individual decision
- `ExportSummary` - PDF/link generation UI

**State Management:**
```typescript
// Redux Toolkit Store Structure
{
  decisions: {
    items: Decision[],
    filters: FilterState,
    loading: boolean,
    error: string | null
  },
  discovery: {
    jobs: DiscoveryJob[],
    currentJob: DiscoveryJob | null,
    progress: number,
    status: 'idle' | 'running' | 'complete' | 'failed'
  },
  posture: {
    overview: PostureOverview,
    graphData: GraphData,
    cachedAt: timestamp
  },
  ui: {
    sidebarOpen: boolean,
    activeTab: string,
    modals: ModalState
  }
}
```

**Performance Targets:**
- Initial load: < 2s
- Graph rendering: < 1s for 1000 decisions
- Filter application: < 500ms
- Real-time updates: < 100ms perceived latency

---

### 2.2 API Layer (Supabase)

**Technology:** Supabase Edge Functions (Deno runtime)

**Responsibilities:**
- Orchestrate discovery jobs
- Aggregate posture data
- Generate exports (PDF)
- Provide REST + PostgreSQL direct access

**Edge Functions:**

#### `discovery-orchestrate`
- **Trigger:** User clicks "Scan Repository"
- **Flow:**
  1. Create discovery_job record
  2. Invoke Discovery Engine (async)
  3. Update job status
  4. Return job ID to client
- **Timeout:** 300s (5 min serverless limit)
- **Strategy:** Async job with progress polling

#### `export-pdf`
- **Trigger:** User clicks "Export Summary"
- **Flow:**
  1. Query decisions from PostgreSQL
  2. Generate PDF (puppeteer or similar)
  3. Upload to Supabase Storage
  4. Return signed URL
- **Timeout:** 60s
- **Caching:** Pre-generate on demand, cache for 1 hour

#### `posture-aggregate` (Deferred to Phase 2)
- **Purpose:** Pre-calculate and cache posture metrics for faster dashboard loading
- **Rationale:** Phase 1 uses real-time aggregation via `get_posture_overview()` PostgreSQL function
- **Phase 2 Enhancement:** Add caching layer if performance requires (target: posture queries < 500ms without cache)
- **Note:** Not included in Phase 1 scope

**REST API Endpoints (Phase 1):**
- `POST /functions/v1/discovery-orchestrate` - Start discovery
- `POST /functions/v1/export-pdf` - Generate PDF (async)

**Phase 2 (Deferred):**
- `GET /functions/v1/posture-aggregate` - Pre-calculate posture metrics

**Direct PostgreSQL Access:**
- Supabase Client queries `decisions` table directly
- No API layer needed for read operations
- Reduces latency (< 100ms queries)

---

### 2.3 Data Layer (Supabase PostgreSQL)

**Technology:** PostgreSQL 15+ (Supabase managed)

**Core Tables:**

#### `decisions` (canonical)
```sql
CREATE TABLE decisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  workflow TEXT NOT NULL,
  decision_type TEXT NOT NULL CHECK (decision_type IN ('approve', 'deny', 'modify', 'trigger', 'recommend')),
  authority_level TEXT NOT NULL CHECK (authority_level IN ('advisory', 'automated', 'irreversible')),
  data_classes TEXT[] NOT NULL DEFAULT '{}',
  tools_invoked TEXT[] DEFAULT '{}',
  owner TEXT,
  governance_state TEXT NOT NULL DEFAULT 'unknown' CHECK (governance_state IN ('defined', 'missing', 'unknown')),
  risk_level TEXT NOT NULL DEFAULT 'medium' CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  status TEXT NOT NULL DEFAULT 'production' CHECK (status IN ('pilot', 'production', 'deprecated')),
  last_reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_decisions_workflow ON decisions(workflow);
CREATE INDEX idx_decisions_authority_level ON decisions(authority_level);
CREATE INDEX idx_decisions_risk_level ON decisions(risk_level);
CREATE INDEX idx_decisions_governance_state ON decisions(governance_state);
```

#### `discovery_jobs` (tracking)
```sql
CREATE TABLE discovery_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_type TEXT NOT NULL, -- 'github' | 'gitlab' | 'upload'
  source_identifier TEXT NOT NULL, -- repo URL or file path
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'complete', 'failed')),
  progress INTEGER DEFAULT 0, -- 0-100
  decisions_discovered INTEGER DEFAULT 0,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  error_message TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

#### Phase 2 Enhancements (Not in Phase 1)

**`posture_cache` table:**
- Deferred to Phase 2
- Purpose: Cache pre-calculated posture metrics if performance requires
- Phase 1 uses real-time aggregation via `get_posture_overview()` PostgreSQL function
- See `data-model-specification.md` for canonical Phase 1 schema (decisions, discovery_jobs, export_jobs)

**Phase 1 Data Access Patterns:**
- **Read-heavy:** 95% reads, 5% writes (discovery upserts)
- **Query patterns:**
  - Filter by authority_level, risk_level, governance_state
  - Aggregate by workflow, authority_level
  - Full-text search on name, description
- **Performance:** All queries < 500ms for 10k decisions

---

### 2.4 Discovery Engine (Serverless Functions)

**Technology:** TypeScript (Node.js runtime)

**Architecture:** Pluggable adapter pattern

**Core Components:**

#### Discovery Orchestrator
```typescript
interface DiscoveryOrchestrator {
  async scan(config: ScanConfig): Promise<DiscoveryResult>;
  async getProgress(jobId: string): Promise<ProgressUpdate>;
  async cancel(jobId: string): Promise<void>;
}

interface ScanConfig {
  sourceType: 'github' | 'gitlab' | 'upload';
  sourceIdentifier: string; // repo URL or file path
  frameworks: ('langchain' | 'openai' | 'anthropic')[];
  options?: {
    branchName?: string;
    includeDeprecated?: boolean;
  };
}

interface DiscoveryResult {
  jobId: string;
  decisionsDiscovered: number;
  errors: DiscoveryError[];
  coverage: {
    langchain?: CoverageMetrics;
    openai?: CoverageMetrics;
    anthropic?: CoverageMetrics;
  };
}
```

#### Adapter Interface
```typescript
interface FrameworkAdapter {
  name: string; // 'langchain' | 'openai' | 'anthropic'
  detect(codebase: Codebase): Promise<Decision[]>;
  getCoverage(): CoverageMetrics;
}

interface Decision {
  // Raw extracted data (framework-specific)
  rawData: Record<string, any>;
  // Normalized to canonical schema
  normalized: NormalizedDecision;
  // Metadata
  source: {
    file: string;
    line: number;
    framework: string;
  };
}

interface NormalizedDecision {
  name: string;
  description?: string;
  workflow: string;
  decision_type: DecisionType;
  authority_level: AuthorityLevel;
  data_classes: DataClass[];
  tools_invoked: string[];
  governance_state: GovernanceState;
  risk_level: RiskLevel;
}
```

**Adapter Flow:**
1. **Detection:** Scan codebase for framework-specific patterns
2. **Extraction:** Extract decision metadata (tools, data access, authority)
3. **Normalization:** Map to canonical `decisions` schema
4. **Classification:** Infer risk_level, governance_state
5. **Upsert:** Write to PostgreSQL (idempotent)

---

## 3. Data Flow Diagrams

### 3.1 Discovery Flow (Happy Path)

```
┌─────────┐                                                           
│  User   │                                                           
└────┬────┘                                                           
     │                                                                
     │ 1. Click "Connect Repository"                                 
     ▼                                                                
┌─────────────────┐                                                  
│ React UI        │                                                  
│ (ConnectSources)│                                                  
└────┬────────────┘                                                  
     │                                                                
     │ 2. POST /functions/v1/discovery-orchestrate                   
     ▼                                                                
┌─────────────────────────┐                                          
│ Supabase Edge Function  │                                          
│ (discovery-orchestrate) │                                          
└────┬────────────────────┘                                          
     │                                                                
     │ 3. Create discovery_job record                                
     ▼                                                                
┌──────────────┐                                                     
│ PostgreSQL   │                                                     
│ (discovery_  │                                                     
│  jobs)       │                                                     
└──────────────┘                                                     
     │                                                                
     │ 4. Return jobId to client                                     
     ▼                                                                
┌─────────────────┐                                                  
│ React UI        │                                                  
│ (DiscoveryPage) │─────┐                                            
└─────────────────┘     │                                            
                        │ 5. Poll job status (every 2s)              
                        │                                            
     ┌──────────────────┘                                            
     │                                                                
     │ 6. Invoke Discovery Engine (async, serverless)                
     ▼                                                                
┌─────────────────────────┐                                          
│ Discovery Orchestrator  │                                          
│ (TypeScript worker)     │                                          
└────┬────────────────────┘                                          
     │                                                                
     │ 7. Clone/read repository                                      
     ▼                                                                
┌─────────────────────────┐                                          
│ GitHub / File System    │                                          
└────┬────────────────────┘                                          
     │                                                                
     │ 8. Pass codebase to adapters                                  
     ▼                                                                
┌─────────────────────────┐                                          
│ Framework Adapters      │                                          
│ (LangChain, OpenAI,     │                                          
│  Anthropic)             │                                          
└────┬────────────────────┘                                          
     │                                                                
     │ 9. Detect decisions (AST parsing)                             
     │ 10. Normalize to canonical schema                             
     │ 11. Classify (risk, governance)                               
     ▼                                                                
┌─────────────────────────┐                                          
│ PostgreSQL              │                                          
│ (decisions table)       │                                          
│ - Upsert discovered     │                                          
│   decisions             │                                          
└────┬────────────────────┘                                          
     │                                                                
     │ 12. Update discovery_job (status = 'complete')                
     ▼                                                                
┌──────────────┐                                                     
│ PostgreSQL   │                                                     
│ (discovery_  │                                                     
│  jobs)       │                                                     
└──────────────┘                                                     
     │                                                                
     │ 13. Client polls, sees 'complete'                             
     ▼                                                                
┌─────────────────┐                                                  
│ React UI        │                                                  
│ (DiscoveryPage) │                                                  
│ - Show success  │                                                  
│ - Redirect to   │                                                  
│   Decision      │                                                  
│   Inventory     │                                                  
└─────────────────┘                                                  
```

**Time Target:** < 30 minutes for typical SaaS codebase

---

### 3.2 Decision Authority Graph Flow

```
┌─────────┐                                                           
│  User   │                                                           
└────┬────┘                                                           
     │                                                                
     │ 1. Navigate to Decision Authority Graph                       
     ▼                                                                
┌─────────────────────────┐                                          
│ React UI                │                                          
│ (DecisionAuthorityGraph)│                                          
└────┬────────────────────┘                                          
     │                                                                
     │ 2. Query Supabase (direct PostgreSQL)                         
     ▼                                                                
┌──────────────────────────┐                                         
│ Supabase Client          │                                         
│ - SELECT from decisions  │                                         
│ - WHERE risk_level       │                                         
│   IN ('high', 'critical')│                                         
│ - GROUP BY               │                                         
│   authority_level        │                                         
└────┬─────────────────────┘                                         
     │                                                                
     │ 3. Return aggregated data                                     
     ▼                                                                
┌─────────────────────────┐                                          
│ Redux Store             │                                          
│ (posture.graphData)     │                                          
└────┬────────────────────┘                                          
     │                                                                
     │ 4. Render graph visualization                                 
     ▼                                                                
┌─────────────────────────┐                                          
│ React Component         │                                          
│ (D3.js / Recharts)      │                                          
│ - Authority levels      │                                          
│ - Risk breakdown        │                                          
│ - Governance gaps       │                                          
└─────────────────────────┘                                          
```

**Time Target:** < 2s from navigation to rendered graph

---

### 3.3 Export Flow

```
┌─────────┐                                                           
│  User   │                                                           
└────┬────┘                                                           
     │                                                                
     │ 1. Click "Export Summary"                                     
     ▼                                                                
┌─────────────────┐                                                  
│ React UI        │                                                  
│ (ExportPage)    │                                                  
└────┬────────────┘                                                  
     │                                                                
     │ 2. POST /functions/v1/export-pdf                              
     ▼                                                                
┌─────────────────────────┐                                          
│ Supabase Edge Function  │                                          
│ (export-pdf)            │                                          
└────┬────────────────────┘                                          
     │                                                                
     │ 3. Query decisions from PostgreSQL                            
     ▼                                                                
┌──────────────┐                                                     
│ PostgreSQL   │                                                     
│ (decisions)  │                                                     
└──────┬───────┘                                                     
       │                                                              
       │ 4. Generate PDF (puppeteer / html-to-pdf)                   
       ▼                                                              
┌─────────────────────────┐                                          
│ Edge Function           │                                          
│ - Render HTML template  │                                          
│ - Convert to PDF        │                                          
└────┬────────────────────┘                                          
     │                                                                
     │ 5. Upload to Supabase Storage                                 
     ▼                                                                
┌──────────────────┐                                                 
│ Supabase Storage │                                                 
│ (reports/)       │                                                 
└────┬─────────────┘                                                 
     │                                                                
     │ 6. Return signed URL (7-day expiry)                           
     ▼                                                                
┌─────────────────┐                                                  
│ React UI        │                                                  
│ - Download PDF  │                                                  
│   or            │                                                  
│ - Share link    │                                                  
└─────────────────┘                                                  
```

**Time Target:** < 10s for typical summary (100-1000 decisions)

---

## 4. Technology Decisions

### 4.1 Frontend: Vite + React SPA (vs Next.js)

**Decision:** Use Vite + React SPA with Redux Toolkit
**Rationale:** See ADR-006 for full justification
- ✅ 2 weeks faster time-to-market (no migration)
- ✅ Better for auth-gated dashboard (no SSR needed)
- ✅ Redux scales better for complex state (Phase 2+)
- ✅ Vite HMR < 50ms (faster dev iteration)
- ✅ Template provides 70-80% of UI components

**Trade-offs:**
- ⚠️ No SSR/SSG (not needed for dashboard)
- ⚠️ No built-in API routes (Supabase provides backend)

---

### 4.2 Backend: Supabase (vs Custom PostgreSQL + Serverless)

**Decision:** Use Supabase for database, auth, storage, edge functions
**Rationale:**
- ✅ Managed PostgreSQL (no ops overhead)
- ✅ Built-in auth (ready for Phase 2 multi-tenant)
- ✅ Storage for uploads/exports
- ✅ Edge functions for discovery orchestration
- ✅ Real-time subscriptions (future Phase 2 events)
- ✅ Generous free tier (suitable for YC demo)

**Trade-offs:**
- ⚠️ Vendor lock-in (but PostgreSQL is portable)
- ⚠️ Edge function timeout (300s max, use async jobs)

---

### 4.3 Discovery Engine: Static Analysis First (vs Runtime Instrumentation)

**Decision:** Phase 1 uses static analysis only (AST parsing)
**Rationale:**
- ✅ Read-only (no runtime overhead)
- ✅ Works on codebases without running code
- ✅ 80% coverage achievable for well-defined workflows
- ✅ Aligns with Phase 1 "Decision Posture" scope

**Trade-offs:**
- ⚠️ Lower coverage than runtime (80% vs 95%)
- ⚠️ Misses dynamic decisions (generated at runtime)
- ⚠️ Requires framework-specific parsers

**Future:** Phase 2 adds runtime instrumentation for Decision Impact

---

### 4.4 Framework Priority: LangChain, OpenAI, Anthropic (Phase 1)

**Decision:** Focus on top 3 AI frameworks in Phase 1
**Rationale:**
- ✅ Covers 85%+ of AI-first SaaS market (from research)
- ✅ LangChain most popular for agents
- ✅ OpenAI most popular for direct API usage
- ✅ Anthropic (Claude) growing fast (30%+ YoY)
- ✅ Pluggable adapter pattern enables easy addition later

**Out of Scope (Phase 1):**
- ❌ Bedrock (too fragmented, prioritize Phase 2)
- ❌ HuggingFace (mostly non-commercial, low priority)
- ❌ Vertex AI (Google-specific, smaller TAM)

---

## 5. Non-Functional Requirements

### 5.1 Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Discovery Time** | < 30 min | 90th percentile for typical SaaS codebase |
| **Time to Visibility** | < 5 min | From "connect" to first decision visible |
| **Graph Load Time** | < 2s | Cold load of Decision Authority Graph |
| **Query Response** | < 500ms | PostgreSQL queries for decision table |
| **UI Responsiveness** | < 100ms | Perceived latency for filters/interactions |
| **Export Generation** | < 10s | PDF export for 100-1000 decisions |

### 5.2 Scalability Targets (Phase 1)

| Dimension | Target | Notes |
|-----------|--------|-------|
| **Decisions per Org** | 100-1000 | Typical AI-first SaaS company |
| **Concurrent Users** | 1-5 | Single-tenant Phase 1 |
| **Discovery Jobs** | 1 at a time | No concurrent scans in Phase 1 |
| **Database Size** | < 10 GB | Decisions + jobs + cache |

### 5.3 Reliability Targets

| Metric | Target | Strategy |
|--------|--------|----------|
| **Uptime** | 99.9% | Supabase SLA |
| **Data Durability** | 99.999999999% | PostgreSQL replication |
| **Error Recovery** | Graceful degradation | Partial discovery allowed |
| **Job Retry** | 3 attempts | Exponential backoff |

### 5.4 Security Requirements (Phase 1)

| Requirement | Status | Implementation |
|-------------|--------|----------------|
| **Data Encryption (at rest)** | ✅ | Supabase default |
| **Data Encryption (in transit)** | ✅ | HTTPS only |
| **Authentication** | ⏭️ Deferred | Phase 2 (single-tenant Phase 1) |
| **Authorization** | ⏭️ Deferred | Phase 2 (read-only Phase 1) |
| **Audit Logging** | ⏭️ Deferred | Phase 2 |
| **Data Retention** | Manual | No auto-deletion Phase 1 |

**Phase 1 Security Posture:**
- ⚠️ Single-tenant application (no multi-user)
- ⚠️ No authentication (deploy to private URL)
- ⚠️ No RLS (Row Level Security disabled)
- ✅ Read-only discovery (no code execution)
- ✅ No sensitive data stored (config metadata only)

---

## 6. Deployment Architecture

### 6.1 Production Deployment

```
┌──────────────────────────────────────────────────────────────┐
│                         VERCEL                               │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Sentry Frontend (React SPA)                           │  │
│  │  - Static assets (CDN)                                 │  │
│  │  - Edge cache (global)                                 │  │
│  │  - Auto-scaling                                        │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│  Domain: app.sentry.ai (production)                         │
│  SSL: Auto-managed (Vercel)                                 │
└──────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS
                              ▼
┌──────────────────────────────────────────────────────────────┐
│                      SUPABASE CLOUD                          │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  PostgreSQL Database                                   │  │
│  │  - Primary + Standby replicas                          │  │
│  │  - Auto-backups (daily)                                │  │
│  │  - Point-in-time recovery                              │  │
│  └────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Edge Functions (Deno)                                 │  │
│  │  - discovery-orchestrate                               │  │
│  │  - export-pdf                                          │  │
│  │  - posture-aggregate                                   │  │
│  └────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Storage                                               │  │
│  │  - Uploaded configs                                    │  │
│  │  - Generated PDFs                                      │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│  Region: us-west-2 (primary)                                │
└──────────────────────────────────────────────────────────────┘
                              │
                              │ Invokes (async)
                              ▼
┌──────────────────────────────────────────────────────────────┐
│               DISCOVERY ENGINE (Serverless)                  │
│  - Deployed as Supabase Edge Function                       │
│  - Or separate serverless function (AWS Lambda / GCP Cloud  │
│    Functions)                                                │
│  - Auto-scaling based on discovery job queue                │
└──────────────────────────────────────────────────────────────┘
```

### 6.2 Development & Staging Environments

| Environment | Frontend | Backend | Database | Purpose |
|-------------|----------|---------|----------|---------|
| **Local Dev** | `localhost:5173` | Supabase local | Local PostgreSQL | Development |
| **Staging** | `staging.sentry.ai` | Supabase staging | Staging DB | Pre-prod testing |
| **Production** | `app.sentry.ai` | Supabase prod | Prod DB | Live YC demo |

### 6.3 CI/CD Pipeline

```
GitHub Push
     │
     ▼
┌─────────────────┐
│ GitHub Actions  │
│                 │
│ 1. Lint (ESLint)│
│ 2. Type check   │
│    (tsc)        │
│ 3. Test (Vitest)│
│ 4. Build (Vite) │
└────┬────────────┘
     │
     │ On success
     ▼
┌─────────────────┐
│ Vercel Deploy   │
│ - Preview (PR)  │
│ - Production    │
│   (main branch) │
└─────────────────┘
```

**Deployment Triggers:**
- **Pull Request:** Deploy preview (staging Supabase)
- **Merge to `main`:** Deploy production (prod Supabase)
- **Manual:** Trigger via Vercel dashboard

---

## 7. Open Questions & Decisions Needed

### 7.1 Discovery Engine Deployment

**Question:** Should Discovery Engine run as:
- **Option A:** Supabase Edge Function (Deno)
- **Option B:** Separate serverless function (AWS Lambda / GCP)
- **Option C:** Long-running worker (Heroku / Render)

**Recommendation:** Option A (Supabase Edge Function) for Phase 1 simplicity
- ✅ Single platform (Supabase)
- ✅ No additional infra setup
- ⚠️ 300s timeout (mitigate with async job queue)

**Decision:** Defer to Session 4 (Backend Architecture)

---

### 7.2 Real-time Progress Updates

**Question:** How should discovery progress be communicated to UI?
- **Option A:** WebSocket (Supabase Realtime)
- **Option B:** Polling (every 2s)
- **Option C:** Server-Sent Events

**Recommendation:** Option B (Polling) for Phase 1 simplicity
- ✅ No persistent connections
- ✅ Works with serverless
- ✅ Easier to debug
- ⚠️ Slight delay (2s vs real-time)

**Decision:** Polling for Phase 1, defer WebSocket to Phase 2

---

### 7.3 Demo Data Strategy

**Question:** Should we seed demo data for YC demo?
- **Option A:** Yes, pre-populate sample decisions (LangChain agent example)
- **Option B:** No, start with empty state

**Recommendation:** Option A (Seed Demo Data)
- ✅ Faster demo (no waiting for discovery)
- ✅ Shows full functionality immediately
- ✅ Can still show live discovery

**Decision:** Create seed data script with realistic AI decision examples

---

## 8. Next Steps

### Completed in Session 1:
- ✅ High-level system architecture defined
- ✅ Component responsibilities documented
- ✅ Data flow diagrams created
- ✅ Technology decisions validated

### Coming in Session 2 (Data Model & API):
- Define detailed `decisions` table schema
- Design REST API endpoints
- Specify GraphQL schema for graph queries
- Document API request/response formats

### Coming in Session 3 (Frontend):
- Decision Authority Graph aggregation logic
- React component hierarchy
- State management (Redux) design
- UI/UX flow specifications

### Coming in Session 4 (Backend):
- Discovery Engine detailed implementation
- Framework adapter specifications
- Supabase Edge Function code structure
- Background job processing

### Coming in Session 5 (ADRs & Validation):
- Write Architecture Decision Records
- Validate against Phase 1 PRD success criteria
- Risk assessment
- Implementation readiness checklist

---

**Session 1 Status:** 🟢 IN PROGRESS (System Architecture Complete, Moving to Discovery Engine)

**Next:** Design Discovery Engine architecture with framework adapters

---

