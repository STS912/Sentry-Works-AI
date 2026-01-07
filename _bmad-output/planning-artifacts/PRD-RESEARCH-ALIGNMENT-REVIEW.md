# PRD-Research Alignment Review

**Date:** 2026-01-07  
**Purpose:** Validate Phase 1 & 2 PRDs against comprehensive research findings  
**Status:** Pre-Architecture Design Gate

---

## Executive Summary

**Overall Verdict: 🟢 STRONG ALIGNMENT with 6 CRITICAL UPDATES needed**

Both PRDs are fundamentally sound and align with research findings. However, the research revealed **six critical language and positioning refinements** that must be applied before architecture design to prevent:
1. Compliance over-claims (legal risk)
2. Category misclassification (buyer confusion)
3. Underselling capabilities ("static posture" imprecision)
4. Missing "aha artifact" (demo/sales gap)

**All issues are fixable with language updates—no product scope changes required.**

---

## Research-Validated Strengths

### ✅ What the PRDs Got Right

**1. Phase Discipline (Perfect)**
- Phase 1: Read-only, no enforcement ✅
- Phase 2: Evidence-only, no blocking ✅
- Clear phase gates and feature flags ✅
- Explicitly excludes enforcement ✅

**Research validation:** Regulatory sequencing (visibility → governance → enforcement) confirmed this approach is exactly right.

**2. Core Abstraction (Perfect)**
- "Decision" as unit of analysis ✅
- Authority level taxonomy (advisory/automated/irreversible) ✅
- Data class categorization ✅
- Governance state mapping ✅

**Research validation:** HAIG Framework, UCF, and regulatory convergence all confirm "decisions" is the correct abstraction (not models, not prompts).

**3. Target Persona (Perfect)**
- CEO/Board, CISO, CTO/CAIO focus ✅
- "Board-safe artifacts" language ✅
- Executive reporting emphasis ✅

**Research validation:** ICP research confirms these are the buying decision-makers.

**4. Wiz Analogy (Perfect)**
- "Wiz-like value" referenced ✅
- Static posture assessment approach ✅
- < 30 min time-to-value ✅

**Research validation:** ASPM/CSPM analogy is proven and buyer-legible.

**5. Scope Constraints (Perfect)**
- Explicit OUT OF SCOPE sections ✅
- No compliance automation ✅
- No policy authoring ✅
- No enforcement/blocking ✅

**Research validation:** These constraints prevent scope drift identified as a main risk.

---

## 6 Critical Updates Required

### ❌ Issue #1: "Static Posture" Language Imprecision (HIGH PRIORITY)

**Problem in PRDs:**

**Phase 1 PRD Line 6:**
> "Phase: 1 — Static Analysis Only (READ‑ONLY)"

**Phase 1 PRD Line 14:**
> "Phase 1 provides **static decision posture mapping**"

**Phase 1 PRD Line 85:**
> "What is 'Decision Posture'?"

**Why this is a problem:**
Research identified that "static posture" implies:
- Config-scanning only (undersells capability)
- Pre-deployment only (misses runtime observation)
- Lacks depth (buyer perception issue)

**But Phase 2 includes Decision Receipts = runtime observation!**

**Research finding:**
> Use dual framing: "Decision Posture" (can happen) + "Decision Impact" (did happen). Both are observability, neither is enforcement.

**Required updates:**

**Phase 1 PRD:**
```diff
- Phase: 1 — Static Analysis Only (READ‑ONLY)
+ Phase: 1 — Decision Posture (READ‑ONLY)

- Phase 1 provides **static decision posture mapping**
+ Phase 1 provides **Decision Posture mapping**: a read-only view of what AI decisions exist and what authority they hold.

Update Line 85-97 section to:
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

**Note:** Decision Posture is complemented by **Decision Impact** (Phase 2), which observes what decisions actually occurred at runtime.
```

**Phase 2 PRD:**
```diff
Line 13 - Update terminology to match:
- Phase 2 adds **Decision Impact**: runtime observation that turns Phase 1's latent posture into **evidence**.
+ Phase 2 adds **Decision Impact**: runtime observation that captures what decisions **actually occurred**, complementing Phase 1's **Decision Posture** (what can happen).
```

**Impact:** Clarifies full observability scope, prevents "config-only" misconception.

---

### ❌ Issue #2: Missing "Aha Artifact" — Decision Authority Graph (HIGH PRIORITY)

**Problem in PRDs:**

Phase 1 PRD defines screens:
- `/posture` — Decision posture overview (Aha)

But doesn't specify WHAT makes this an "aha moment."

**Research finding:**
> Wiz won with: "Here is your cloud attack surface."  
> Sentry wins with: "Here is your AI decision authority."

**The Decision Authority Graph (Executive View) must be the centerpiece.**

**Required update:**

**Phase 1 PRD - Add after Line 165 (before "Screens / Pages Needed"):**

```markdown
### The "Aha Artifact": Decision Authority Graph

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
```

**Impact:** Defines the "Wiz moment" for Sentry, provides clear demo/sales anchor.

---

### ❌ Issue #3: Missing Regulatory Evidence Framing (MEDIUM PRIORITY)

**Problem in PRDs:**

Neither PRD explains HOW Sentry relates to regulatory requirements—leaving buyers to infer the connection.

**Research finding:**
> Sentry produces the evidence compliance requires—it does not make compliance determinations.

**Required update:**

**Phase 1 PRD - Add new section after "Core Concepts" (after Line 97):**

```markdown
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
```

**Impact:** Clear positioning that prevents compliance over-claims, establishes replacement economics, legally safe.

---

### ❌ Issue #4: Phase 2 Includes Compliance Over-Claim Language (MEDIUM PRIORITY)

**Problem in Phase 2 PRD:**

**Line 222:**
> "Accounts running Phase 2 demonstrate reduced time‑to‑explain during internal reviews"

This is fine.

**But the PRD doesn't have the same regulatory framing disclaimer as Phase 1 needs.**

**Required update:**

**Phase 2 PRD - Add after "Core Concepts" (after Line 91):**

```markdown
---

## Regulatory Context (Positioning Only)

Phase 2 produces **decision evidence** that supports audit and incident response requirements—it does not operate compliance programs.

### What Decision Impact Provides

Decision Impact produces runtime evidence that:
- Supports EU AI Act Article 12 (record-keeping requirements)
- Supports Colorado AI Act impact assessment documentation
- Provides audit trails for SOC 2 controls related to automated decisions
- Feeds incident response documentation for regulatory inquiries

### What Decision Impact Does NOT Provide

- ❌ Compliance certification or attestation
- ❌ Regulatory interpretation or legal advice
- ❌ Automated compliance determinations
- ❌ Policy enforcement or approval gates

**Critical distinction:**
> **"Phase 2 produces evidence regulators may request—it does not determine compliance status."**

This positions Decision Impact as an **evidence layer** that compliance teams and consultants use, not as a replacement for compliance programs.
```

**Impact:** Prevents Phase 2 from drifting into compliance automation territory.

---

### ❌ Issue #5: Missing Canonical Positioning Statement (HIGH PRIORITY)

**Problem in both PRDs:**

Neither PRD includes the canonical positioning statement validated by research.

**Research finding:**
> "Sentry is the system of record for AI decision authority and AI decision evidence."

**Required update:**

**Phase 1 PRD - Update "Overview" section (Lines 8-21):**

```diff
## Overview

- Sentry is an internal security control plane for **AI‑first organizations**.
+ Sentry is the **system of record for AI decision authority and AI decision evidence**.

Phase 1 delivers immediate, Wiz‑like value by mapping **AI decision authority** (latent risk) without needing runtime incidents.

- Phase 1 provides **static decision posture mapping**: a read‑only view of **what AI decisions exist, what authority they hold, what data they can access, and where governance gaps create liability**.
+ Phase 1 provides **Decision Posture mapping**: a read-only view of **what AI decisions exist, what authority they hold, what data they can access, and where governance gaps create liability**.

Phase 1 answers a single question:

> **"What is our AI allowed to decide right now?"**

**Explicitly excluded:** runtime monitoring, enforcement, alerts, remediation.

+ **Category positioning:**
+ - External: "AI Security Posture Management (ASPM)" — creating a new category for decision authority visibility
+ - Internal: "AI Decision Authority Mapping" — the precise technical capability
+ - Analogy: "The Wiz for AI decisions" — immediate comprehension for security buyers
```

**Phase 2 PRD - Update "Overview" section (Lines 8-29):**

```diff
## Overview

+ Building on Sentry's role as the **system of record for AI decision authority**, Phase 2 adds **Decision Impact**: runtime observation that captures what decisions **actually occurred**.

- Sentry Phase 2 adds **Decision Impact**: runtime observation that turns Phase 1's latent posture into **evidence**.

Phase 2 answers:

> **"What decisions did our AI actually make, when, under what authority, touching what data, and can we explain it?"**

This phase provides **proof**, not control:
```

**Impact:** Establishes clear, consistent positioning across both phases.

---

### ❌ Issue #6: Success Criteria Missing Key Research Metrics (LOW PRIORITY)

**Problem in PRDs:**

Phase 1 success criteria (Line 194) don't include metrics validated by research.

**Research finding:**
Key metrics to track:
- Discovery accuracy (80%+ coverage target)
- Evidence completeness
- Consultant replacement validation

**Required update:**

**Phase 1 PRD - Update "Success Criteria" (Lines 190-200):**

```diff
## Success Criteria (Phase 1)

Phase 1 is successful when:

- ✅ AI decision surface can be mapped in **< 30 minutes** for a typical AI‑first SaaS stack
- ✅ Top exposures are visible within **< 5 minutes** after mapping completes
- ✅ At least **80%** of mapped decisions have authority + data scope classification
+ ✅ Discovery achieves **≥ 80% coverage** for supported frameworks (LangChain, OpenAI, Anthropic) validated by user feedback
- ✅ Users can generate an exec report in **< 5 minutes**
- ✅ ≥ **50%** of active accounts click into ≥1 decision detail (comprehension)
+ ✅ ≥ **1 Decision Authority Graph** viewed per session (aha moment consumption)
- ✅ ≥ **30%** of accounts signal interest in Phase 2 ("Enable monitoring" intent)
+ ✅ Users validate **time savings vs. manual approach** (target: 10x faster than consultant inventory)
```

**Impact:** Aligns success metrics with research-validated targets.

---

## Research-Validated Additions (Optional but Recommended)

### 🟡 Optional #1: Regulatory Evidence Mode (Language Feature)

**Research recommendation:**
Add filtering/labeling for regulatory frameworks without adding compliance logic.

**Where to add:**

**Phase 1 PRD - Add to "Screens / Pages Needed" (after Line 174):**

```markdown
### Optional Enhancement: Regulatory Evidence View

A **presentation lens** (filtering + labeling, not compliance logic) that helps users identify decisions relevant to specific regulatory frameworks:

- "Show EU AI Act-relevant decisions" (filters: `authority_level: irreversible` + `data_classes: regulated`)
- "Show Colorado Act consequential decisions" (filters: high-risk attributes)
- "Show NIST MAP-eligible systems" (decision surface inventory view)

**Implementation:** Pure metadata filtering, no regulatory interpretation or compliance determination.

**Value:** Makes Sentry outputs directly usable in regulatory documentation conversations without legal risk.
```

**Impact:** Increases regulatory relevance without scope creep.

---

### 🟡 Optional #2: Consultant Partnership Messaging

**Research finding:**
> Consultants are customers, not competitors. Position Sentry as infrastructure they use.

**Where to add:**

**Phase 1 PRD - Add to "Who needs this visibility" section (after Line 40):**

```markdown
### Consultant Partnership Model

Governance consultants and Big 4 firms are **potential customers and distribution partners**, not competitors.

**How consultants use Sentry:**
- Replace 3-6 months of manual inventory with automated discovery
- Use Decision Authority Graph as starting point for risk assessments
- Focus consultant time on interpretation and policy recommendations (high-value work)
- Deliver faster, more accurate client engagements

**Positioning:**
> "Consultants use Sentry to accelerate AI governance assessments—replacing weeks of manual inventory with automated discovery, then adding their expertise for risk interpretation and policy recommendations."

This creates channel partnership opportunity while maintaining clear product boundaries.
```

**Impact:** Opens channel sales opportunity, reduces consultant resistance.

---

## Updated PRD Status Recommendations

### Phase 1 PRD: 🟠 REQUIRES UPDATES → 🟢 READY FOR ARCHITECTURE

**Must-fix before architecture design:**
1. ✅ Fix "static posture" terminology (Issue #1)
2. ✅ Add Decision Authority Graph specification (Issue #2)
3. ✅ Add Regulatory Context section (Issue #3)
4. ✅ Add canonical positioning statement (Issue #5)
5. ✅ Update success criteria (Issue #6)

**Optional (can do during architecture):**
6. 🟡 Add Regulatory Evidence View spec (Optional #1)
7. 🟡 Add Consultant Partnership section (Optional #2)

**Estimated update time:** 30-45 minutes

---

### Phase 2 PRD: 🟠 REQUIRES UPDATES → 🟢 READY FOR POST-PHASE-1

**Must-fix before Phase 2 work begins:**
1. ✅ Fix "static posture" terminology consistency (Issue #1)
2. ✅ Add Regulatory Context section (Issue #4)
3. ✅ Add canonical positioning statement (Issue #5)

**Note:** Phase 2 is feature-flagged and won't be built until Phase 1 is stable, so these updates can wait until closer to Phase 2 kickoff.

**Estimated update time:** 20-30 minutes

---

## Architecture Design Readiness Checklist

Before proceeding to architecture design:

**Phase 1 PRD:**
- [ ] Issue #1: "Static posture" → "Decision Posture" terminology fixed
- [ ] Issue #2: Decision Authority Graph specified as "aha artifact"
- [ ] Issue #3: Regulatory Context section added (positioning only)
- [ ] Issue #5: Canonical positioning statement ("system of record") added
- [ ] Issue #6: Success criteria updated with research metrics
- [ ] PRD status updated to 🟢 APPROVED

**Phase 2 PRD:**
- [ ] Note added: "Updates required before Phase 2 kickoff (see PRD-RESEARCH-ALIGNMENT-REVIEW.md)"
- [ ] PRD status remains 🟠 DRAFT until Phase 1 complete

**Customer Discovery:**
- [ ] Use updated Phase 1 PRD language in interviews
- [ ] Show Decision Authority Graph mockup to validate "aha moment"
- [ ] Test "system of record for AI decision authority" positioning
- [ ] Validate consultant replacement economics ($50k-$200k → SaaS)

---

## Summary: What Changed from Research

**Key research insights applied to PRDs:**

1. **Language precision:** "Decision Posture" (can) vs "Decision Impact" (did) — clarifies observability scope
2. **Positioning statement:** "System of record for AI decision authority and decision evidence" — canonical framing
3. **Aha artifact:** Decision Authority Graph defined as centerpiece — demo/sales anchor
4. **Regulatory framing:** Evidence production, not compliance — legal safety
5. **Replacement economics:** Explicit consultant replacement messaging — clear ROI
6. **Category naming:** ASPM external / Decision Authority Mapping internal — dual positioning

**All changes are language and positioning—no product scope changes required.**

---

## Recommended Next Steps

1. **Apply Phase 1 PRD updates** (30-45 min) — Fix 5 issues listed above
2. **Mark Phase 1 PRD as 🟢 APPROVED** — Ready for architecture design
3. **Note Phase 2 PRD updates needed** — Before Phase 2 kickoff (not blocking now)
4. **Proceed to Architecture Design** — Use updated Phase 1 PRD as input
5. **Prepare customer discovery materials** — Use research-validated language
6. **Design Decision Authority Graph mockup** — Validate aha moment with prospects

**The PRDs are fundamentally sound. These updates ensure language precision and positioning alignment with research before architecture design begins.**

