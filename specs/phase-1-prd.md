# Phase 1 PRD — Decision Posture

**Product:** Sentry  
**Status:** 🟠 REQUIRES FINAL REVIEW (research-aligned updates applied)  
**Phase:** 1 — Decision Posture (READ‑ONLY)  
**Last Updated:** 2026-01-07

---

## Overview

Sentry is the **system of record for AI decision authority and AI decision evidence**.

Phase 1 delivers immediate, Wiz‑like value by mapping **AI decision authority** (latent risk) without needing runtime incidents.

Phase 1 provides **Decision Posture mapping**: a read‑only view of **what AI decisions exist, what authority they hold, what data they can access, and where governance gaps create liability**.

Phase 1 answers a single question:

> **"What is our AI allowed to decide right now?"**

**Explicitly excluded:** runtime monitoring, enforcement, alerts, remediation.

**Category positioning:**
- **External:** "AI Security Posture Management (ASPM)" — creating a new category for decision authority visibility
- **Internal:** "AI Decision Authority Mapping" — the precise technical capability
- **Analogy:** "The Wiz for AI decisions" — immediate comprehension for security buyers

---

## Problem Statement

AI‑first SaaS companies deploy agents, models, and automated workflows that can take **irreversible actions** (e.g., write to production systems, trigger financial operations, touch regulated data) without a centralized understanding of:

- Which AI workflows exist and can act
- What decisions they can make
- What authority those decisions carry (advisory vs automated vs irreversible)
- What data is in scope (public vs sensitive vs regulated)
- Who owns the risk and when it was last reviewed
- Whether governance/policy gates exist at all

### Who needs this visibility

- **CEO / Board:** wants liability scope and defensible artifacts
- **CISO:** accountable for AI outcomes and risk posture
- **CTO / CAIO / Platform lead:** owns systems and needs a single view of authority
- **CDO / Governance ally (later):** wants traceability and audit readiness

### What happens without Sentry

- AI authority remains **implicit** and fragmented across repos/tools/vendors
- Governance is reactive (post‑incident) and difficult to explain
- “AI risk” becomes a hand‑wavy conversation without artifacts
- Security tooling remains infra‑centric and misses delegated decision power

Phase 1 solves this by **mapping power, not behavior**.

---

## Phase 1 Goals

- ✅ **Decision Inventory:** Enumerate AI decisions and workflows across the stack
- ✅ **Posture Assessment:** Classify decisions by authority, data scope, and governance state
- ✅ **Gap Identification:** Surface unowned / ungated / sensitive / irreversible decisions
- ✅ **Executive Reporting:** Generate board‑safe summaries in minutes

**Not goals (Phase 1):**
- ❌ Preventing incidents
- ❌ Blocking/allowing decisions
- ❌ Runtime observation, alerts, or response workflows
- ❌ Prompt/model explainability

---

## Core Concepts

### What is a “Decision”?

A **decision** is any AI‑initiated determination that results in an **action, recommendation, or state change** that could materially affect customers, data, finances, compliance posture, or system state.

**Canonical definition (Phase 1):**
> **An AI decision is a discrete, identifiable choice made by an AI system that carries delegated authority to act.**

Examples:
- Approve/deny refund
- Modify customer record
- Trigger downstream workflow
- Write to production DB
- Produce binding recommendation used in production logic

### What is "Decision Posture"?

**Decision posture** is what an AI system **can** do—the potential authority and data access before runtime execution.

It maps:
- **Authority level:** advisory / automated / irreversible
- **Data scope:** public / internal / sensitive / regulated
- **Governance state:** defined / missing / unknown
- **Ownership:** assigned / unassigned
- **Operational status:** pilot / production / deprecated

**Canonical definition:**
> **Decision Posture describes what an AI system is allowed to decide, under what authority, discovered through static analysis of configurations, code, and orchestration definitions.**

**Note:** Decision Posture is complemented by **Decision Impact** (Phase 2), which observes what decisions actually occurred at runtime. Both are observability—neither is enforcement.

---

## Regulatory Context (Positioning Only)

Sentry Phase 1 is **not a compliance platform**. It is an **evidence production layer** that supports regulatory requirements without making compliance determinations.

### What Sentry Produces

Sentry produces decision authority documentation that **supports** (but does not fulfill) requirements across multiple frameworks:

| Framework | What Regulation Requires | What Sentry Produces |
|-----------|--------------------------|---------------------|
| **EU AI Act** | Technical documentation of AI systems | Decision inventory with authority and data scope |
| **Colorado AI Act** | Impact assessment documentation | Decision records with consequential decision identification |
| **NIST AI RMF** | System mapping (MAP function) | Decision surface inventory and risk categorization inputs |
| **ISO 42001** | AI system inventory | Operational planning artifacts and decision catalog |
| **SOC 2** | Evidence of automated system behavior | Decision authority documentation for audit trails |

### What Sentry Replaces

> **"Sentry replaces manual decision inventories and governance spreadsheets—not judgment, controls, or compliance programs."**

**Current state (manual approach):**
- 3-6 months of consultant interviews and document review
- $50k-$200k for initial AI governance assessment
- Point-in-time snapshots that become stale immediately
- Spreadsheets requiring 1-2 FTEs to maintain

**Sentry approach:**
- < 30 min automated discovery
- Continuous currency (always up-to-date)
- Multi-framework evidence production from single source

**Critical distinction:**
Sentry feeds risk management systems and impact assessments with decision evidence. It does not operate compliance programs or make regulatory interpretations.

---

## Data Model (Phase 1)

### Decision attributes (required)

Each decision record MUST include:

- Decision ID
- Decision name
- Description
- AI workflow / service / repo
- Decision type (approve/deny/modify/trigger/recommend)
- **Authority level** (advisory / automated / irreversible)
- **Data classes accessible** (public/internal/sensitive/regulated)
- Tools / APIs invoked (declared or inferred)
- Owner / responsible team (or “unassigned”)
- Governance status (defined / missing / unknown)
- Risk level (derived)
- Operational status (pilot/production/deprecated)
- Last reviewed date (nullable)

**Explicitly excluded (Phase 1):**
- Runtime events, frequency, outcomes
- Prompt/token data
- Model internals and evaluations

### Data sources (Phase 1)

Primary source is **automated discovery** from:
- Workflow/agent definitions (configs, manifests)
- Tool permission declarations
- Data access declarations (env vars, IAM scopes, connectors)
- Repo/service metadata

Phase 1 assumes **read‑only discovery**. Manual entry is optional but not required for success.

---

## User Flows

### Flow 1: View posture overview (happy path)

1. User connects AI environment (read‑only)
2. Sentry runs mapping
3. User lands on **Decision Posture Overview**
4. User clicks a high‑risk decision to inspect details
5. User exports executive summary

**Success outcome:** user can articulate AI authority exposure in board language.

### Flow 2: View decision details

1. User clicks a decision
2. Sees authority + data scope + governance gaps
3. Returns to overview to inspect other decisions

**Success outcome:** one risk becomes undeniable without runtime evidence.

### Flow 3: Export executive summary

1. User opens export modal/page
2. Chooses Executive vs Technical view
3. Generates PDF / share link

**Success outcome:** internal champion can align leadership quickly.

---

## The "Aha Artifact": Decision Authority Graph

Phase 1's primary value delivery is the **Decision Authority Graph (Executive View)**—a single screen that instantly communicates AI risk exposure.

**What it shows:**
- Which AI systems can take **irreversible actions**?
- Which decisions touch **regulated data**?
- Which decisions lack **human oversight**?
- Which decisions have **missing governance**?
- Which decisions **changed recently** (without review)?

**Visual structure:**
```
[Decision Authority Graph - Executive View]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

HIGH-RISK DECISIONS: 12 (↑3 this month)

┌─────────────────────────────────────────────┐
│ ⚠️ IRREVERSIBLE AUTHORITY                    │
│ • 7 decisions modify user accounts          │
│ • 3 decisions trigger financial transfers   │
│ • 2 decisions delete data                   │
│                                             │
│ 🔴 MISSING GOVERNANCE                        │
│ • 5 decisions lack defined owner            │
│ • 8 decisions lack human oversight          │
│ • 3 decisions changed without review        │
└─────────────────────────────────────────────┘

REGULATED DATA EXPOSURE: 8 decisions
┌─────────────────────────────────────────────┐
│ 📊 DATA CLASS ACCESS                         │
│ • PII: 12 decisions                         │
│ • Financial: 5 decisions                    │
│ • Healthcare: 2 decisions                   │
│ • No human oversight: 8 decisions           │
└─────────────────────────────────────────────┘
```

**Why this artifact is critical:**
- ✅ Instant comprehension for CEO/Board/CISO
- ✅ Board-ready (forwarded up without translation)
- ✅ Action-driving (red = needs attention)
- ✅ Regulatory-aligned (maps to "What AI systems are high-risk?")

**Usage:**
- Demo centerpiece (first 30 seconds)
- YC application screenshot
- Sales deck hero visual
- Board presentation artifact

---

## Screens / Pages Needed (Phase 1)

- `/connect` — Connect AI environment (read‑only)
- `/mapping` — Mapping progress
- `/posture` — Decision posture overview (Aha)
- `/decisions/:id` — Decision path detail
- `/export` — Executive summary export/share

---

## Explicitly OUT OF SCOPE (Phase 1)

Phase 1 does NOT include:
- ❌ Authentication / RBAC / multi‑tenant orgs
- ❌ Policy enforcement or blocking
- ❌ Alerts / notifications
- ❌ Runtime monitoring (Phase 2)
- ❌ Decision editing / approval workflows
- ❌ Compliance automation programs
- ❌ Prompt inspection, token flows, model explainability

---

## Success Criteria (Phase 1)

Phase 1 is successful when:

- ✅ AI decision surface can be mapped in **< 30 minutes** for a typical AI‑first SaaS stack
- ✅ Top exposures are visible within **< 5 minutes** after mapping completes
- ✅ At least **80%** of mapped decisions have authority + data scope classification
- ✅ Discovery achieves **≥ 80% coverage** for supported frameworks (LangChain, OpenAI, Anthropic) validated by user feedback
- ✅ Users can generate an exec report in **< 5 minutes**
- ✅ ≥ **50%** of active accounts click into ≥1 decision detail (comprehension)
- ✅ ≥ **1 Decision Authority Graph** viewed per session (aha moment consumption)
- ✅ ≥ **30%** of accounts signal interest in Phase 2 ("Enable monitoring" intent)
- ✅ Users validate **time savings vs. manual approach** (target: 10x faster than consultant inventory)

---

## Technical Stack (Phase 1)

**Frontend:**
- **Framework:** React 18 with Vite (fast iteration, optimal for dashboard architecture)
- **Language:** TypeScript 5.x
- **UI Components:** Template-based components (Radix UI primitives + Tailwind CSS)
- **Styling:** Tailwind CSS 3.x with design system
- **State Management:** Redux Toolkit for complex dashboard state
- **Data Fetching:** SWR for server state, Redux for UI state
- **Routing:** React Router v6
- **Icons:** lucide-react
- **Charts:** Recharts + D3.js
- **Forms:** React Hook Form
- **Animation:** Framer Motion

**Backend:**
- **Database:** Supabase (PostgreSQL 15+)
- **API:** Supabase client + Supabase Edge Functions
- **Auth:** Supabase Auth (disabled Phase 1, enabled Phase 2+)

**Infrastructure:**
- **Frontend Hosting:** Vercel or Netlify
- **Backend:** Supabase (managed)
- **CI/CD:** GitHub Actions

**Rationale:** SPA architecture with Vite provides faster development iteration and better performance for dashboard applications. Redux Toolkit scales better for complex state management needed in Phase 2+. See ADR-006 for detailed reasoning.

---

## Open Questions (Phase 1)

1. Minimum connector set needed for a compelling YC demo (cloud + one model provider + one agent framework)
2. Standardizing authority levels across diverse stacks
3. Vocabulary testing for board clarity ("decision authority" vs "delegated power" vs "AI operational risk")

---

## Next Steps

1. Stakeholder review → mark 🟢 APPROVED
2. Finalize `database-schema.md`
3. Build Phase 1 with strict scope guardrails
4. Prepare YC demo: “Map AI authority in 10 minutes”
