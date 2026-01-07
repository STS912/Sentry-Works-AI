# Additional Architecture Decision Records (ADR-003 to ADR-005)

**Date:** 2026-01-07  
**Session:** 5 (ADRs & Validation)  
**Status:** ✅ Accepted  

---

## ADR-003: Background Workers via Cron Triggers

**Status:** ✅ Accepted  
**Context:** Async job processing for Discovery and PDF Export  

### Problem Statement

Discovery and PDF export jobs can take 5-30 minutes. How should we process these async jobs?

### Considered Options

**Option 1: Cron-based Polling ✅**
- Edge Function runs every 1 min
- Polls `discovery_jobs` table for pending jobs
- Processes 1 job per execution

**Option 2: Message Queue (SQS/Redis)**
- Jobs pushed to queue
- Workers pull from queue
- More scalable (1000+ jobs/day)

**Option 3: Database Triggers**
- PostgreSQL trigger on INSERT
- Invokes Edge Function via webhook
- Real-time job processing

### Decision: Cron-based Polling

**Rationale:**
- ✅ Simplest implementation (no queue infrastructure)
- ✅ Sufficient for Phase 1 (< 100 jobs/day)
- ✅ Reliable (built-in retry logic)
- ✅ Observable (logs in Supabase Dashboard)

**Trade-offs:**
- ⚠️ 1-minute delay (vs. real-time with queue)
- ⚠️ Limited throughput (60 jobs/hour max)

**Mitigation for Scale (Phase 2):**
- Migrate to SQS/Redis if > 100 jobs/day
- Estimated effort: 2-3 days

**Configuration:**

```toml
# supabase/functions/discovery-worker/cron.toml
[discovery-worker]
schedule = "* * * * *"  # Every minute
```

---

## ADR-004: Static Analysis Approach for Discovery

**Status:** ✅ Accepted  
**Context:** How to discover AI decisions in codebases  

### Problem Statement

Need to discover AI decisions with 80%+ coverage without runtime observation. How?

### Considered Options

**Option 1: Static Analysis (AST Parsing) ✅**
- Parse Python files into Abstract Syntax Trees (AST)
- Search for LangChain/OpenAI/Anthropic patterns
- Infer decision characteristics from code

**Option 2: Runtime Instrumentation**
- Inject tracing code into customer applications
- Observe actual decision execution
- Capture runtime data

**Option 3: Hybrid (Static + Runtime)**
- Start with static analysis
- Add runtime instrumentation in Phase 2

### Decision: Static Analysis

**Rationale:**
- ✅ Non-invasive (no code changes required)
- ✅ Works for any codebase (GitHub, GitLab, upload)
- ✅ Fast discovery (5-30 min vs. days for runtime)
- ✅ Meets 80%+ coverage target (validated by research)

**Limitations:**
- ⚠️ May miss dynamic decisions (eval, exec)
- ⚠️ Limited runtime context (no actual data values)

**Mitigation:**
- Phase 2: Add runtime instrumentation for 95%+ coverage
- Focus on common patterns (LangChain, OpenAI, Anthropic)

**Coverage Target:**
- **Phase 1:** 80-85% coverage (static analysis)
- **Phase 2:** 95%+ coverage (static + runtime)

**Implementation:**

```typescript
// Pseudo-code for static analysis
function discover(codebase: string[]) {
  const ast = parse(codebase);
  const decisions = [];
  
  // Find LangChain patterns
  for (const node of ast.findAll('CallExpression')) {
    if (node.callee.includes('AgentExecutor') || 
        node.callee.includes('ChatOpenAI')) {
      decisions.push(extractDecision(node));
    }
  }
  
  return decisions;
}
```

---

## ADR-005: Redux Toolkit + SWR for State Management

**Status:** ✅ Accepted  
**Context:** Frontend state management pattern  

### Problem Statement

Frontend needs to manage:
- **UI state:** filters, sidebar collapsed, selected decision
- **Server state:** decisions, posture data, discovery jobs

How should we manage these different types of state?

### Considered Options

**Option 1: Redux Toolkit + SWR ✅**
- Redux Toolkit for UI state (filters, selections)
- SWR for server state (data fetching, caching)

**Option 2: React Query Only**
- Single library for all state
- Server state via React Query
- UI state via Query Client

**Option 3: Redux Only**
- All state in Redux (UI + server)
- Manual data fetching
- Manual cache invalidation

**Option 4: Context API Only**
- Lightweight, built-in React
- No external dependencies

### Decision: Redux Toolkit + SWR

**Rationale:**
- ✅ **Separation of concerns:** UI state vs. server state
- ✅ **Redux Toolkit:** Simple UI state management (filters, selections)
- ✅ **SWR:** Automatic data fetching, caching, revalidation
- ✅ **Minimal boilerplate:** Both libraries are lightweight
- ✅ **Real-time ready:** SWR supports WebSocket subscriptions

**State Separation:**

```typescript
// UI State (Redux)
{
  ui: {
    sidebarCollapsed: false,
    activeView: 'graph',
    selectedDecisionId: 'uuid-123'
  },
  decisions: {
    filters: { risk_level: ['high', 'critical'] },
    sort: { field: 'risk_level', order: 'desc' },
    pagination: { limit: 100, offset: 0 }
  }
}

// Server State (SWR)
// - decisions (from PostgreSQL)
// - postureData (from PostgreSQL function)
// - discoveryJobs (from PostgreSQL)
```

**Why Not Other Options:**

- **React Query only:** Good, but Redux Toolkit better for complex UI state
- **Redux only:** Too much boilerplate for data fetching
- **Context API only:** Doesn't handle server state caching

**Benefits:**
- ✅ UI state persists across route changes
- ✅ Server state automatically cached and revalidated
- ✅ Filters trigger automatic data refetch
- ✅ No manual cache invalidation

---

## ADR-006: Adapter Pattern for Discovery Engine

**Status:** ✅ Accepted  
**Context:** Support for multiple AI frameworks (LangChain, OpenAI, Anthropic)  

### Problem Statement

Need to discover decisions across different AI frameworks. Each framework has different APIs and patterns.

### Considered Options

**Option 1: Adapter Pattern ✅**
- Define common interface (`DiscoveryAdapter`)
- Implement framework-specific adapters
- Orchestrator delegates to appropriate adapter

**Option 2: Single Universal Parser**
- One parser handles all frameworks
- Large if/else chain for different patterns

**Option 3: Plugin System**
- Adapters loaded dynamically
- Extensible for new frameworks

### Decision: Adapter Pattern

**Rationale:**
- ✅ **Clean separation:** Each adapter handles one framework
- ✅ **Testable:** Each adapter can be unit tested independently
- ✅ **Maintainable:** Easy to add new frameworks
- ✅ **Type-safe:** TypeScript interfaces enforce contract

**Interface:**

```typescript
interface DiscoveryAdapter {
  discover(codebase: string[]): Promise<RawDecision[]>;
  normalize(raw: RawDecision[]): Promise<NormalizedDecision[]>;
  getSupportedPatterns(): string[];
}

// Implementations:
class LangChainAdapter implements DiscoveryAdapter { ... }
class OpenAIAdapter implements DiscoveryAdapter { ... }
class AnthropicAdapter implements DiscoveryAdapter { ... }
```

**Orchestrator:**

```typescript
class DiscoveryOrchestrator {
  async discover(codebase: string[]) {
    const framework = this.detectFramework(codebase);
    const adapter = this.getAdapter(framework);
    
    const raw = await adapter.discover(codebase);
    const normalized = await adapter.normalize(raw);
    return this.classify(normalized);
  }
}
```

**Benefits:**
- ✅ Easy to add new frameworks (just implement interface)
- ✅ Clear separation of concerns
- ✅ Testable in isolation

---

## ADR-007: Vercel for Frontend Hosting

**Status:** ✅ Accepted  
**Context:** Frontend deployment platform  

### Problem Statement

Need to host React SPA with:
- Global CDN (< 2s page load)
- Automatic Git deployments
- Preview deployments for PRs
- Zero-config builds

### Considered Options

**Option 1: Vercel ✅**
- Purpose-built for React/Vite
- Zero-config (auto-detects Vite)
- Global CDN (300+ locations)
- Automatic PR previews

**Option 2: Netlify**
- Similar to Vercel
- Slightly slower builds

**Option 3: AWS S3 + CloudFront**
- Full control
- Manual configuration

### Decision: Vercel

**Rationale:**
- ✅ **Zero-config:** Detects Vite automatically
- ✅ **Fast builds:** < 1 min from commit to production
- ✅ **PR previews:** Every PR gets unique URL
- ✅ **Global CDN:** < 2s page load globally
- ✅ **Free tier:** Sufficient for < 1K users

**Benefits:**
- ✅ < 2s page load (global CDN)
- ✅ Instant rollbacks (< 10s)
- ✅ Automatic HTTPS
- ✅ Environment variables per environment

**Cost:** $0-20/mo (free tier → Pro tier)

---

## Summary of All Architectural Decisions

| ADR | Decision | Rationale | Impact |
|-----|----------|-----------|--------|
| **001** | Serverless Backend (Supabase Edge Functions) | Zero infrastructure, automatic scaling, cost-effective | 10x faster deployment, 90% less ops |
| **002** | Direct Supabase Client Access | No API middleware, fast queries, real-time ready | 200-300ms faster, 1000+ lines eliminated |
| **003** | Background Workers via Cron | Simple, reliable, sufficient for Phase 1 | Minimal infrastructure, easy to scale later |
| **004** | Static Analysis Approach | Non-invasive, fast, 80%+ coverage | Meets Phase 1 target |
| **005** | Redux Toolkit + SWR | Separation of concerns (UI vs. server state) | Clean architecture, minimal boilerplate |
| **006** | Adapter Pattern | Clean separation, testable, extensible | Easy to add frameworks |
| **007** | Vercel for Frontend | Zero-config, fast, global CDN | < 2s page load, automatic deploys |

---

## Cross-Cutting Concerns

### Security

- **Authentication:** Phase 2 (Supabase Auth + RLS)
- **Rate Limiting:** 100 req/sec (Supabase default)
- **CORS:** Configured for frontend domain
- **Secrets:** Vercel env vars + Supabase secrets

### Performance

- **Frontend:** < 2s page load (global CDN)
- **API:** < 500ms queries (direct PostgreSQL)
- **Discovery:** < 30 min (async job pattern)
- **Export:** < 60s (async job pattern)

### Observability

- **Logging:** Supabase Dashboard + Sentry.io
- **Metrics:** Supabase built-in metrics
- **Alerting:** Sentry error tracking
- **Tracing:** Structured JSON logs

### Cost

- **MVP (Free Tiers):** $0/mo
- **Production:** $45-71/mo
  - Vercel Pro: $20/mo
  - Supabase Pro: $25/mo
  - Sentry Team: $26/mo
- **At Scale (100+ customers):** $100-200/mo

---

## Validation

All architectural decisions:
- ✅ Align with Phase 1 PRD requirements
- ✅ Meet performance targets
- ✅ Fit within budget constraints
- ✅ Support future scaling (Phase 2)
- ✅ Minimize operational overhead
- ✅ Maximize development velocity

---

**Status:** ✅ All ADRs Accepted and Documented

---

