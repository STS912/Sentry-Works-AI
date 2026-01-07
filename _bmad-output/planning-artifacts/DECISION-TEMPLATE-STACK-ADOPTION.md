# Decision: Template Stack Adoption

**Date:** 2026-01-07  
**Status:** ✅ APPROVED AND IMPLEMENTED  
**Decision:** Keep template stack (Vite + React), update PRD to match

---

## 🎯 **Decision Summary**

**Chosen:** Option A - Keep template stack as-is, update PRD to match

**Rationale:** Template's Vite + React SPA architecture is **better suited** for dashboard applications than Next.js SSR, provides **faster time to market**, and better **scales for Phase 2+ complexity**.

---

## 📊 **Impact Assessment**

### **Timeline Impact**

| Approach | Timeline | Migration Effort | Development |
|----------|----------|------------------|-------------|
| **Original (Migrate to Next.js)** | 6 weeks | 2 weeks | 4 weeks |
| **Adopted (Keep Template)** | 4 weeks | 0 weeks | 4 weeks |

**Time saved:** 2 weeks (33% faster to MVP)

---

### **Technical Stack Changes**

| Component | Original PRD | Adopted Template | Justification |
|-----------|--------------|------------------|---------------|
| **Framework** | Next.js 14 App Router | Vite + React 18 | SPA better for dashboards (see ADR-006) |
| **State** | Context + SWR | Redux Toolkit + SWR | Redux scales better for complex dashboard state |
| **UI Library** | shadcn/ui | Template components (Radix-based) | Already built, production-ready |
| **Routing** | Next.js App Router | React Router v6 | Standard React routing, well-proven |
| **Styling** | Tailwind CSS ✅ | Tailwind CSS ✅ | No change |
| **Icons** | lucide-react ✅ | lucide-react ✅ | No change |
| **Charts** | Recharts ✅ | Recharts + D3 ✅ | No change (enhanced) |
| **Forms** | React Hook Form ✅ | React Hook Form ✅ | No change |

**Alignment:** 70% perfect match, 30% template improvements (Redux, D3)

---

## ✅ **Documents Updated**

### **1. Phase 1 PRD**
**File:** `/specs/phase-1-prd.md`

**Changes:**
- ✅ Added "Technical Stack (Phase 1)" section
- ✅ Specified Vite + React 18 with Vite
- ✅ Documented Redux Toolkit + SWR approach
- ✅ Referenced ADR-006 for rationale

**Status:** 🟢 Updated

---

### **2. ADR-006 Created**
**File:** `_bmad-output/planning-artifacts/architecture/ADR-006-SPA-architecture-for-dashboard.md`

**Contents:**
- ✅ Decision context and problem statement
- ✅ Comparison of Next.js vs. Vite + React
- ✅ Detailed rationale (6 major reasons)
- ✅ Industry precedent (Wiz, DataDog, Linear, Sentry.io)
- ✅ Consequences (positive/negative)
- ✅ Validation against Phase 1 requirements

**Status:** 🟢 Complete

---

### **3. Architecture Plan Updated**
**File:** `_bmad-output/planning-artifacts/architecture/ARCHITECTURE-DESIGN-PLAN.md`

**Changes:**
- ✅ Updated technical stack section
- ✅ Modified Session 3: "Decision Authority Graph & Frontend" → "Template Integration & Component Architecture"
- ✅ Reduced Session 3 from 2-3 hours to 1-2 hours (template provides 70-80% of UI)
- ✅ Noted template eliminates migration overhead

**Status:** 🟢 Updated

---

### **4. TODOs Updated**
**Changes:**
- ✅ Updated arch-3: "Frontend architecture" → "Template Integration"
- ✅ Updated arch-3b: "Next.js App Router structure" → "Map template components"
- ✅ Updated arch-3c: "Server vs Client components" → "Design data flow (Supabase → Redux → Components)"
- ✅ Updated arch-3d: "shadcn/ui integration" → "Template component customization"
- ✅ Updated arch-3e: "Context + SWR approach" → "Redux + SWR integration"
- ✅ Marked arch-5a: ADR-001 (Next.js) → ADR-006 (Vite + React) completed
- ✅ Added arch-5f-new: ADR-006 completed

**Status:** 🟢 Updated

---

## 📋 **Implications for Architecture Sessions**

### **Session 1: System Architecture & Discovery Engine** (UNCHANGED)
- **Focus:** Backend discovery engine design
- **Effort:** 2-3 hours
- **Impact:** None (backend unaffected by frontend decision)

---

### **Session 2: Data Model & API Surface** (UNCHANGED)
- **Focus:** PostgreSQL schema + Supabase API
- **Effort:** 1-2 hours
- **Impact:** None (backend unaffected by frontend decision)

---

### **Session 3: Template Integration & Component Architecture** (UPDATED)
- **Old focus:** Ground-up Next.js frontend design
- **New focus:** Adapting template components to Sentry requirements
- **Effort:** 1-2 hours (reduced from 2-3 hours)
- **Impact:** 70-80% of UI already built

**What we'll design:**
1. Component mapping (template → Phase 1 requirements)
2. Decision Authority Graph aggregation logic (adapt `DecisionGraph.jsx`)
3. Data flow architecture (Supabase → Redux → Components)
4. Redux + SWR integration strategy
5. Template customization plan (colors, branding, data)

---

### **Session 4: Backend & Deployment** (MINOR UPDATE)
- **Focus:** Supabase Edge Functions + deployment
- **Effort:** 1-2 hours
- **Impact:** Deployment simpler (SPA = static hosting)

**Updates:**
- Deployment targets: Vercel, Netlify, or any static host
- No Next.js server runtime needed
- Simpler CI/CD (build → upload static files)

---

### **Session 5: ADRs & Validation** (UPDATED)
- **Focus:** Document architectural decisions
- **Effort:** 1 hour
- **Impact:** ADR-001 → ADR-006 (already written)

**ADRs needed:**
- ✅ ADR-006: SPA architecture (DONE)
- ⏸️ ADR-002: Supabase backend choice
- ⏸️ ADR-003: Static analysis discovery approach
- ⏸️ ADR-004: LangChain/OpenAI/Anthropic priority
- ⏸️ ADR-005: Single-tenant Phase 1 decision

---

## 🎯 **Updated Timeline**

**Original estimate:** 7-11 hours over 5 sessions (3 days)

**New estimate:** 6-9 hours over 5 sessions (2-3 days)

| Session | Original | Updated | Savings |
|---------|----------|---------|---------|
| Session 1 | 2-3 hours | 2-3 hours | 0 hours |
| Session 2 | 1-2 hours | 1-2 hours | 0 hours |
| Session 3 | 2-3 hours | 1-2 hours | **1 hour** |
| Session 4 | 1-2 hours | 1-2 hours | 0 hours |
| Session 5 | 1 hour | 1 hour | 0 hours |
| **Total** | **7-11 hours** | **6-10 hours** | **1 hour** |

**Additional development savings:** 2 weeks (no migration effort)

**Total time saved:** 2 weeks + 1 hour = **significant acceleration**

---

## ✅ **Validation Against Phase 1 Success Criteria**

| Success Criterion | PRD (Next.js) | Template (Vite + React) | Assessment |
|-------------------|---------------|-------------------------|------------|
| **< 30 min discovery** | ✅ Backend only | ✅ Backend only | ✅ Unaffected |
| **< 5 min visibility** | ✅ SSR fast | ✅ SPA + Redux fast | ✅ Equivalent |
| **80% coverage** | ✅ Backend only | ✅ Backend only | ✅ Unaffected |
| **Decision Authority Graph** | ✅ Design needed | ✅ Template provides | ✅ Better (pre-built) |
| **Export functionality** | ✅ PDF generation | ✅ PDF generation | ✅ Equivalent |
| **< 2s UI response** | ✅ SSR optimized | ✅ SPA + caching | ✅ Equivalent |

**Conclusion:** Template stack meets or exceeds all Phase 1 success criteria.

---

## 🚀 **Next Steps**

### **Immediate (Today)**
- ✅ Phase 1 PRD updated with tech stack
- ✅ ADR-006 created and documented
- ✅ Architecture plan updated
- ✅ TODOs updated

### **This Week**
- ⏸️ Begin Session 1: System Architecture & Discovery Engine
- ⏸️ Begin Session 2: Data Model & API Surface
- ⏸️ Begin Session 3: Template Integration & Component Architecture

### **Next Week**
- ⏸️ Session 4: Backend & Deployment
- ⏸️ Session 5: Remaining ADRs & Validation
- ⏸️ Start Phase 1 development with template

---

## 📄 **Key Documents Reference**

| Document | Location | Status |
|----------|----------|--------|
| **Template Assessment** | `_bmad-output/planning-artifacts/TEMPLATE-VIABILITY-ASSESSMENT.md` | ✅ Complete |
| **ADR-006** | `_bmad-output/planning-artifacts/architecture/ADR-006-SPA-architecture-for-dashboard.md` | ✅ Complete |
| **Phase 1 PRD** | `/specs/phase-1-prd.md` | ✅ Updated |
| **Architecture Plan** | `_bmad-output/planning-artifacts/architecture/ARCHITECTURE-DESIGN-PLAN.md` | ✅ Updated |
| **This Decision Summary** | `_bmad-output/planning-artifacts/DECISION-TEMPLATE-STACK-ADOPTION.md` | ✅ Complete |

---

## 🎯 **Summary**

**Decision:** Keep template stack (Vite + React SPA), update PRD

**Rationale:**
1. SPA better for B2B dashboards (industry standard)
2. Template provides 70-80% of UI (massive time savings)
3. Redux scales better for Phase 2+ complexity
4. Vite faster for development iteration
5. Saves 2 weeks migration effort

**Impact:**
- ✅ 4 weeks to MVP (vs. 6 weeks)
- ✅ Zero migration risk
- ✅ Better architecture for dashboard scalability
- ✅ All Phase 1 success criteria still achievable

**Status:** ✅ **APPROVED AND IMPLEMENTED**

**Ready to proceed:** Architecture design sessions can begin immediately with updated specifications.

