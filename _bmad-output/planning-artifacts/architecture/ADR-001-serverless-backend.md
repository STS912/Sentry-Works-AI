# ADR-001: Serverless Backend Architecture (Supabase Edge Functions)

**Status:** ✅ Accepted  
**Date:** 2026-01-07  
**Deciders:** Architecture Team (Session 4)  
**Context:** Phase 1 backend implementation strategy  

---

## Context and Problem Statement

Sentry Phase 1 requires backend compute for:
- Discovery Engine (async jobs, 5-30 min runtime)
- PDF Export generation (sync/async, 10-60s runtime)
- API endpoints for data access
- Background job processing

**Key Requirements:**
- Fast deployment (< 5 min from commit to production)
- Minimal operational overhead
- Automatic scaling (0 to 100 concurrent requests)
- Cost-effective for MVP (< $100/mo)
- Integrated with PostgreSQL (low latency)

**Question:** What backend architecture should we use?

---

## Decision Drivers

1. **Development Velocity:** Sentry is a 3-week MVP (1 engineer)
2. **Operational Simplicity:** No dedicated DevOps resources
3. **Cost Constraints:** Target < $100/mo for production
4. **Scaling Requirements:** 0-100 concurrent requests (Phase 1)
5. **Integration:** Must work seamlessly with Supabase PostgreSQL
6. **Deployment Speed:** Fast iteration cycles (multiple deploys/day)

---

## Considered Options

### Option 1: Supabase Edge Functions (Serverless)

**Description:** Deno-based serverless functions on Supabase global network

**Pros:**
- ✅ Zero infrastructure management (fully managed)
- ✅ Automatic scaling (0 to thousands of concurrent executions)
- ✅ Integrated with Supabase (direct PostgreSQL access, no VPC)
- ✅ Fast deployments (< 30s)
- ✅ TypeScript native (Deno runtime)
- ✅ Built-in logging and monitoring
- ✅ Cost-effective ($0/mo free tier, $25/mo Pro)
- ✅ Global distribution (low latency)

**Cons:**
- ⚠️ 10s default timeout (60s max on Pro tier)
- ⚠️ Cold start latency (1-2s, acceptable for async jobs)
- ⚠️ Limited to 100 concurrent executions (Pro tier)
- ⚠️ Vendor lock-in (Supabase-specific)

**Cost:** $0-25/mo

---

### Option 2: AWS Lambda + API Gateway

**Description:** Traditional serverless with AWS Lambda

**Pros:**
- ✅ Mature ecosystem (10+ years)
- ✅ Unlimited scaling
- ✅ Fine-grained timeout control (15 min max)
- ✅ Language flexibility (Node.js, Python, Go, etc.)

**Cons:**
- ❌ Complex setup (VPC, security groups, IAM)
- ❌ Separate database connection (requires VPC peering)
- ❌ API Gateway required (additional cost + complexity)
- ❌ Slower deployments (2-5 min)
- ❌ More expensive ($50-100/mo for similar workload)
- ❌ Operational overhead (CloudWatch, X-Ray, etc.)

**Cost:** $50-100/mo

---

### Option 3: Traditional Node.js Server (EC2/Fargate)

**Description:** Long-running server on AWS EC2 or Fargate

**Pros:**
- ✅ No timeout limits
- ✅ Full control over environment
- ✅ Can handle long-running jobs natively

**Cons:**
- ❌ High operational overhead (server management, patching)
- ❌ Manual scaling (requires load balancer, auto-scaling groups)
- ❌ Always-on cost (even at 0 traffic)
- ❌ Slow deployments (5-10 min)
- ❌ Requires DevOps expertise
- ❌ Most expensive ($100-200/mo minimum)

**Cost:** $100-200/mo

---

### Option 4: Vercel Serverless Functions

**Description:** Serverless functions on Vercel (same platform as frontend)

**Pros:**
- ✅ Integrated with frontend deployment
- ✅ Zero-config (automatic detection)
- ✅ Fast deployments (< 1 min)
- ✅ TypeScript native

**Cons:**
- ❌ 10s timeout (non-negotiable, even on Pro)
- ❌ Not designed for long-running jobs (Discovery Engine needs 5-30 min)
- ❌ Separate from database (requires Supabase connection over internet)
- ❌ Higher latency (not co-located with database)
- ❌ Limited to frontend-adjacent use cases

**Cost:** $20/mo (Pro tier)

---

## Decision Outcome

**Chosen Option:** **Option 1 - Supabase Edge Functions** ✅

**Rationale:**

1. **Integrated with Supabase:** Direct PostgreSQL access, no VPC setup
2. **Serverless benefits:** Zero infrastructure, automatic scaling, cost-effective
3. **Fast deployments:** < 30s from commit to production
4. **Adequate for Phase 1:** Timeout limits acceptable for async job pattern
5. **Cost-effective:** $0-25/mo (vs $50-200/mo for alternatives)
6. **Development velocity:** TypeScript native, minimal setup

**Timeout Mitigation:**
- Discovery jobs: Async pattern (polling every 1 min, each poll < 10s)
- PDF exports: Async pattern (similar to discovery)
- API endpoints: All queries < 1s (well under 10s limit)

---

## Consequences

### Positive

- ✅ **Fast iteration:** Deploy 10+ times/day during development
- ✅ **Cost savings:** $75-175/mo saved vs. alternatives
- ✅ **Operational simplicity:** No servers to manage, patch, or monitor
- ✅ **Automatic scaling:** Handles traffic spikes (0 to 100 requests/sec)
- ✅ **Integrated monitoring:** Supabase Dashboard + Sentry.io

### Negative

- ⚠️ **Timeout constraints:** 10s default, 60s max (requires async patterns)
- ⚠️ **Cold starts:** 1-2s latency for infrequent functions (acceptable)
- ⚠️ **Vendor lock-in:** Supabase-specific (migration effort if needed)
- ⚠️ **Concurrent execution limits:** 100 (Pro tier) - sufficient for Phase 1

### Neutral

- 🔄 **Deno runtime:** Different from Node.js (learning curve minimal)
- 🔄 **Edge network:** Functions distributed globally (lower latency)

---

## Implementation Notes

### Edge Functions to Implement

**Discovery Engine:**
1. `discovery-trigger` - Create job, return 202 Accepted
2. `discovery-worker` - Poll pending jobs (cron: every 1 min)

**Export Worker:**
3. `export-pdf-trigger` - Create export job, return 202 Accepted
4. `export-pdf-worker` - Generate PDF (cron: every 1 min)

**Posture API:**
5. `posture-overview` - Aggregate posture data (< 200ms)

**Total:** 5 Edge Functions (~700 lines TypeScript)

---

### Deployment Commands

```bash
# Deploy all Edge Functions
supabase functions deploy

# Deploy individually
supabase functions deploy discovery-trigger
supabase functions deploy discovery-worker
supabase functions deploy export-pdf-trigger
supabase functions deploy export-pdf-worker
supabase functions deploy posture-overview

# Set secrets
supabase secrets set GITHUB_TOKEN=<token>
supabase secrets set SENTRY_DSN=<dsn>
```

---

### Monitoring

**Built-in (Supabase Dashboard):**
- Function invocations (count, duration)
- Error rates
- Logs (stdout/stderr)

**External (Sentry.io):**
- Error tracking
- Performance monitoring
- Stack traces

---

## Validation Against Requirements

| Requirement | Met? | Evidence |
|-------------|------|----------|
| Fast deployment (< 5 min) | ✅ Yes | < 30s actual |
| Minimal ops overhead | ✅ Yes | Zero infrastructure |
| Automatic scaling | ✅ Yes | 0-100 concurrent |
| Cost-effective (< $100/mo) | ✅ Yes | $0-25/mo |
| PostgreSQL integration | ✅ Yes | Direct access |
| Deployment speed | ✅ Yes | < 30s |

**All requirements met.**

---

## Risks and Mitigations

### Risk 1: Timeout Limits (10s default)

**Mitigation:** Async job pattern with polling
- Discovery/export jobs run in background
- Frontend polls for status every 5s
- Each poll completes in < 10s

**Status:** ✅ Mitigated

---

### Risk 2: Cold Start Latency (1-2s)

**Mitigation:** 
- Discovery/export are async (user doesn't wait)
- API endpoints stay warm with traffic
- Pro tier reduces cold starts

**Status:** ✅ Acceptable

---

### Risk 3: Vendor Lock-in

**Mitigation:**
- Standard TypeScript code (portable)
- Database queries via standard SQL
- Can migrate to AWS Lambda if needed (2-3 days effort)

**Status:** ✅ Acceptable for Phase 1

---

## Related Decisions

- **ADR-002:** Vercel for Frontend Hosting (complementary)
- **ADR-003:** Background Workers via Cron Triggers (depends on this)
- **ADR-004:** Hybrid Storage Strategy (depends on this)

---

## References

- [Supabase Edge Functions Documentation](https://supabase.com/docs/guides/functions)
- [Deno Runtime](https://deno.land/)
- Session 4: Backend & Deployment Architecture
- Phase 1 PRD: Non-Functional Requirements

---

**Status:** ✅ Accepted and Implemented

---

