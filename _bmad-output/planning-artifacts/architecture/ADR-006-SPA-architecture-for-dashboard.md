# ADR-006: Vite + React SPA Architecture for Dashboard

**Date:** 2026-01-07  
**Status:** ✅ ACCEPTED  
**Deciders:** Product + Engineering Team  
**Context:** Template viability assessment revealed existing dashboard template using Vite + React vs. PRD specification of Next.js 14

---

## Context and Problem Statement

Phase 1 PRD originally specified Next.js 14 App Router for frontend architecture. During template viability assessment, we discovered a high-quality template using Vite + React 18 that provides 70-80% of required UI components already built.

**Key question:** Should we migrate the template to Next.js to match PRD, or update PRD to match template stack?

---

## Decision Drivers

1. **Time to market** - Phase 1 needs to launch quickly for regulatory compliance window (5-7 months)
2. **Product type** - Sentry is a B2B dashboard application (like Wiz, DataDog), not a marketing site
3. **State complexity** - Phase 2+ will require complex state management (decision events, filters, real-time updates)
4. **Development velocity** - Need fast iteration cycles during Phase 1
5. **Template quality** - Existing template is production-ready with high code quality
6. **Future scalability** - Architecture must support Phase 2+ features

---

## Considered Options

### Option A: Migrate Template to Next.js 14 (Original PRD)

**Pros:**
- ✅ Matches original PRD specification
- ✅ SSR/SSG capabilities for performance
- ✅ Built-in API routes
- ✅ Vercel-optimized deployment
- ✅ "Modern" framework choice

**Cons:**
- ❌ 2-week migration effort (routing, Server Components, Redux removal)
- ❌ App Router learning curve (newer paradigm)
- ❌ SSR benefits don't apply to auth-gated dashboard
- ❌ API routes unnecessary (Supabase provides backend)
- ❌ Slower build times vs. Vite
- ❌ More complex deployment (server + client)

**Timeline:** 6 weeks (2 weeks migration + 4 weeks development)

---

### Option B: Keep Template Stack, Update PRD (CHOSEN)

**Pros:**
- ✅ Zero migration effort - use template as-is
- ✅ Vite HMR faster for development iteration
- ✅ Redux Toolkit scales better for complex dashboard state
- ✅ SPA architecture simpler for dashboard deployment
- ✅ Template already production-ready (high quality)
- ✅ Better performance for client-heavy dashboard
- ✅ Broader React ecosystem compatibility

**Cons:**
- ❌ No SSR (not needed for auth-gated dashboard)
- ❌ No built-in API routes (Supabase provides backend)
- ❌ Deviates from original PRD
- ❌ Not "latest" framework choice

**Timeline:** 4 weeks (0 weeks migration + 4 weeks development)

---

## Decision Outcome

**Chosen option:** **Option B - Keep Template Stack (Vite + React SPA), Update PRD**

**Rationale:**

### 1. Dashboard Applications Don't Need SSR

**Sentry's architecture:**
- Auth-gated application (no public pages)
- All data behind authentication
- No SEO requirements
- No social media crawlers

**SSR benefits don't apply:**
- ❌ SEO: Not relevant (B2B dashboard)
- ❌ Initial page load: Minimal impact (data fetched client-side from Supabase)
- ❌ Social sharing: Not relevant (private dashboard)

**Industry precedent:**
- Wiz (cloud security): React SPA
- DataDog (monitoring): React SPA
- Sentry.io (error tracking): React SPA
- Linear (project management): React SPA

**Conclusion:** Most successful B2B dashboards use SPA architecture, not SSR.

---

### 2. Vite Provides Superior Development Experience

**Development velocity comparison:**

| Metric | Vite | Next.js 14 |
|--------|------|------------|
| **HMR speed** | < 50ms | 100-500ms |
| **Cold start** | ~500ms | 1-3s |
| **Build time** | Fast | Slower |
| **Config complexity** | Low | Medium-High |

**For Phase 1:** Fast iteration > framework features

**Vite advantages:**
- ⚡ Instant HMR (< 50ms updates)
- 🚀 Fast cold starts (~500ms)
- 🎯 Simple configuration
- 📦 Smaller bundle sizes
- 🔧 Better debugging experience

---

### 3. Redux Toolkit Scales Better for Dashboard State

**Phase 2+ state complexity:**

```javascript
// Phase 2 state requirements:
{
  decisions: {...},           // Decision inventory
  decisionEvents: {...},      // Runtime events (Phase 2)
  filters: {...},             // Multi-dimensional filters
  selections: {...},          // User selections
  investigations: {...},      // Investigation workspace
  realtime: {...},            // Live event streams
  ui: {...}                   // UI state (sidebar, tabs, modals)
}
```

**Why Redux Toolkit wins:**
- ✅ Centralized state (easier debugging)
- ✅ Redux DevTools (time-travel debugging)
- ✅ RTK Query (powerful data fetching)
- ✅ Proven at scale (used by major dashboards)
- ✅ Better for complex filters, selections, multi-panel UIs

**React Context limitations:**
- ⚠️ Performance issues with frequent updates
- ⚠️ No built-in dev tools
- ⚠️ Prop drilling for deep component trees
- ⚠️ Re-render optimization requires manual work

**Conclusion:** Redux Toolkit is better suited for complex dashboard state management.

---

### 4. Template Eliminates 2 Weeks of Migration Work

**Migration effort avoided:**
- ❌ No Next.js App Router learning curve
- ❌ No Server vs Client Component refactoring
- ❌ No routing migration (React Router → App Router)
- ❌ No Redux removal/Context migration
- ❌ No build configuration changes

**Time saved:** 2 weeks = faster time to market

**Risk reduced:** Zero migration bugs, zero technical debt from migration

---

### 5. Supabase Provides Backend (Don't Need Next.js API Routes)

**Backend architecture:**
```
┌──────────────┐
│  React App   │
│  (Vite)      │
└──────────────┘
       │
       │ Supabase Client
       ▼
┌──────────────┐
│  Supabase    │
│  - Database  │
│  - Auth      │
│  - Functions │
└──────────────┘
```

**Next.js API routes would add unnecessary layer:**
```
React → Next.js API → Supabase  ❌ Extra hop, more complexity
React → Supabase               ✅ Direct, simpler
```

**Conclusion:** Supabase client library eliminates need for Next.js API routes.

---

### 6. SPA Deployment Simpler and More Flexible

**Vite SPA deployment:**
- Build: `npm run build` → static files
- Deploy: Upload to Vercel/Netlify/S3+CloudFront/any CDN
- Cost: Lower (static hosting cheaper than serverless)
- Complexity: Low (no server runtime)

**Next.js deployment:**
- Build: `npm run build` → server + client bundles
- Deploy: Vercel (optimized) or custom Node.js server
- Cost: Higher (serverless functions)
- Complexity: Medium (server runtime required)

**Flexibility:** SPA can deploy anywhere; Next.js ties to Vercel or custom server setup.

---

## Consequences

### Positive

1. **✅ Faster Time to Market**
   - 4 weeks vs. 6 weeks (33% faster)
   - Zero migration risk
   - Template provides 70-80% of UI

2. **✅ Better Development Experience**
   - Vite HMR < 50ms (vs Next.js 100-500ms)
   - Simpler mental model (SPA vs SSR)
   - Faster build times

3. **✅ Scales Better for Dashboard**
   - Redux handles complex state (Phase 2+)
   - Real-time updates easier with SPA
   - Better debugging tools (Redux DevTools)

4. **✅ Cost Efficiency**
   - Static hosting cheaper than serverless
   - Lower infrastructure complexity
   - Saves $25k-$40k vs. ground-up development

5. **✅ Flexibility**
   - Can deploy to any static host
   - Not locked into Vercel
   - Easier to add different backends later

### Negative

1. **⚠️ No SSR/SSG**
   - Not relevant for auth-gated dashboard
   - Mitigation: N/A (not needed)

2. **⚠️ No Built-in API Routes**
   - Supabase provides backend
   - Mitigation: Use Supabase Edge Functions if needed

3. **⚠️ Deviates from Original PRD**
   - PRD specified Next.js 14
   - Mitigation: Update PRD to reflect this decision (done)

4. **⚠️ Not "Latest" Framework**
   - Vite + React is "traditional" vs "modern" Next.js
   - Mitigation: Both are mature, production-ready stacks

### Neutral

1. **Learning Curve**
   - Redux Toolkit vs Context: Similar complexity
   - React Router vs App Router: Both well-documented
   - Overall: Minimal difference

---

## Validation Against Requirements

**Phase 1 Success Criteria:**
- ✅ < 30 min discovery time → Backend architecture (unaffected)
- ✅ < 5 min visibility → SPA fast, Redux + SWR supports this
- ✅ 80% coverage → Backend architecture (unaffected)
- ✅ Decision Authority Graph → Template provides this
- ✅ Export functionality → Client-side PDF generation works fine

**All success criteria achievable with SPA architecture.**

---

## Industry Precedent

**Successful B2B dashboards using React SPA (not Next.js):**

| Product | Stack | Reasoning |
|---------|-------|-----------|
| **Wiz** | React SPA | Cloud security posture (similar to Sentry) |
| **DataDog** | React SPA | Complex dashboard, real-time updates |
| **Sentry.io** | React SPA | Error tracking dashboard |
| **Linear** | React SPA | Project management dashboard |
| **Retool** | React SPA | Internal tool builder |

**When these companies use Next.js:**
- Marketing sites (landing pages, docs)
- Public-facing content
- SEO-critical pages

**When they use React SPA:**
- **Dashboards** (auth-gated, complex state)
- Internal tools
- Real-time applications

**Conclusion:** Industry precedent supports SPA for dashboard applications.

---

## Alternative Considered: Hybrid Approach

**Idea:** Use Next.js for marketing site, React SPA for dashboard

**Assessment:**
- ✅ Gets benefits of both
- ❌ Two separate codebases
- ❌ Phase 1 has no marketing site (pure dashboard)
- ❌ Adds complexity

**Conclusion:** Not worth it for Phase 1. Can add marketing site later if needed.

---

## Migration Path (If We Change Our Mind Later)

**If we decide to migrate to Next.js in future:**

1. React components work in Next.js (minimal changes)
2. Redux works in Next.js (with Client Components)
3. Can migrate incrementally (page by page)
4. Low risk (well-trodden path)

**Conclusion:** Decision is reversible if needed, but unlikely to be necessary.

---

## References

- Template Viability Assessment: `_bmad-output/planning-artifacts/TEMPLATE-VIABILITY-ASSESSMENT.md`
- Phase 1 PRD (updated): `/specs/phase-1-prd.md`
- Industry precedent: Wiz, DataDog, Sentry.io, Linear architectures

---

## Decision Log

**Decision made:** 2026-01-07  
**Decision by:** Product + Engineering Team  
**Status:** ✅ ACCEPTED  
**Review date:** Phase 2 kickoff (re-evaluate if requirements change)

**Action items completed:**
- ✅ Update Phase 1 PRD with Vite + React stack
- ✅ Document decision in ADR-006
- ✅ Update architecture plan to remove migration overhead
- ✅ Proceed with 4-week timeline (vs. 6-week)

---

**Summary:** Vite + React SPA is the correct architectural choice for Sentry Phase 1, providing faster time to market, better development experience, and superior scalability for dashboard applications.

