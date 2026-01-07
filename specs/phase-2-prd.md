# Phase 2 PRD — Decision Impact

**Product:** Sentry  
**Status:** 🟠 DRAFT (ready for stakeholder approval)  
**Phase:** 2 — Runtime Observation (EVIDENCE‑ONLY)  
**Last Updated:** 2026-01-06  
**Release Rule:** Phase 2 is **feature‑flagged** and **disabled by default** until Phase 1 is stable and approved.

---

## Overview

Sentry Phase 2 adds **Decision Impact**: runtime observation that turns Phase 1’s latent posture into **evidence**.

Phase 2 answers:

> **“What decisions did our AI actually make, when, under what authority, touching what data, and can we explain it?”**

This phase provides **proof**, not control:

- ✅ capture decision events
- ✅ provide explainable timelines
- ✅ generate incident/audit artifacts
- ❌ does not block decisions
- ❌ does not author policies
- ❌ does not auto‑remediate

Phase 2 is the expansion layer that CISOs and CEOs pay for because it produces **defensibility** after real events—without requiring you to ship enforcement complexity early.

---

## Problem Statement

After Phase 1, executives understand **uncontrolled authority** exists. The next board question is inevitable:

> “Did any of those risky AI decisions actually occur?”

Today, AI‑first SaaS companies struggle to reconstruct AI behavior because:

- logging is fragmented across app logs, model providers, and tooling
- “what happened” is hard to translate into board‑safe narratives
- security tools are not AI‑decision aware
- after incidents, teams can’t quickly prove what data was used, what tools were invoked, or why an outcome occurred

### Who needs this visibility

- **CISO:** needs evidence of AI risk management and incident defensibility
- **COO:** needs low‑noise operational clarity during fire drills
- **CEO:** needs board‑level narratives and liability reduction
- **CTO/CAIO:** needs reconstruction of decision chains across tool calls and data access

Phase 2 solves this by building **Decision Evidence** and **Decision Timelines** on top of the Phase 1 decision ontology.

---

## Phase 2 Goals

- ✅ **Decision Event Capture:** Log AI decision events at runtime, mapped to Phase 1 decisions
- ✅ **Evidence & Explainability:** Provide a clear “what happened” artifact for each decision event
- ✅ **Timeline Reconstruction:** Reconstruct causal chains: input → model → agent → tool → data → outcome
- ✅ **Impact Reporting:** Produce weekly summaries and incident reports for security/leadership

**Not goals (Phase 2):**
- ❌ blocking decisions (Phase 3)
- ❌ policy authoring and gates (Phase 3)
- ❌ alerting ecosystems (optional later)
- ❌ model explainability and prompt inspection (separate domain; defer)

---

## Core Concepts

### What is a “Decision Event”?

A **decision event** is a runtime occurrence of a Phase 1 decision being executed or invoked.

**Canonical definition (Phase 2):**
> **A decision event is the logged evidence that a specific AI decision occurred, including authority context, data scope touched, and tool invocations.**

### What is “Decision Impact”?

Decision impact is a runtime measurement of:
- **what occurred**
- **what authority was exercised**
- **what data classes were touched**
- **what downstream action happened**
- **how defensible the event is (evidence completeness)**

**Canonical definition:**
> **Decision impact is the provable record of AI decisions in production, suitable for incident response and executive accountability.**

---

## Dependencies

Phase 2 depends on Phase 1 being present and stable:

- Phase 1 decision IDs and ontology exist
- Authority levels and data class taxonomy exist
- Decision graph exists for mapping runtime events to decisions

**Release gating:**
- Phase 2 is enabled only per account via feature flag
- Observation is opt‑in and clearly communicated as non‑blocking

---

## Data Model (Phase 2)

### Decision Event attributes (required)

Each decision event MUST include:

- Event ID
- Timestamp
- Linked **Decision ID** (from Phase 1)
- Workflow/service identifier
- Decision type
- Authority level (copied from decision posture + runtime context)
- Data classes accessed (best effort; “unknown” allowed with reason)
- Tools/APIs invoked (best effort)
- Outcome type (e.g., wrote_record / approved / denied / triggered_workflow)
- Governance context:
  - expected policy present? (from posture)
  - policy applied? (always “not applicable” in Phase 2 unless evidence indicates gating exists elsewhere)
- Evidence completeness score (low/medium/high)
- Trace pointers (log references / correlation IDs)

**Explicitly excluded (Phase 2):**
- enforcement actions
- automated remediation actions
- detailed prompt bodies by default (privacy + scope)

### Data sources (Phase 2)

Phase 2 collects from **runtime signals** via one or more supported mechanisms (implementation choice):

- SDK instrumentation in AI workflows
- API gateway / proxy logs for tool calls
- Application logs with correlation IDs
- Model provider metadata hooks (where available)

Phase 2 MUST degrade gracefully:
- If only partial data is available, still log the event with **evidence completeness** and missing fields explicitly marked.

---

## User Flows

### Flow 1: Enable monitoring (happy path)

1. User navigates to Decision Impact
2. Sees monitoring is OFF (locked/disabled state if Phase 1 not complete)
3. Reviews scope preview (which workflows/decisions)
4. Enables monitoring (explicit consent)

**Outcome:** observation begins without disrupting production.

### Flow 2: Review activity stream

1. User opens Decision Activity Stream
2. Sees chronological decision events
3. Filters by workflow, authority level, data class
4. Clicks an event

**Outcome:** teams can see what AI is doing in production.

### Flow 3: Explain a single event

1. User opens Decision Event Detail
2. Reviews authority + data + tool calls + governance context
3. Opens timeline reconstruction

**Outcome:** a board‑safe explanation artifact exists.

### Flow 4: Export incident / weekly report

1. User opens export panel
2. Chooses incident report or weekly summary
3. Exports PDF or share link

**Outcome:** defensibility and internal alignment.

---

## Screens / Pages Needed (Phase 2)

- `/impact/settings` — Enable Decision Impact monitoring (feature flag + consent)
- `/impact/feed` — Decision Activity Stream (CloudTrail‑for‑AI)
- `/impact/overview` — Decision Impact Summary (KPIs + trend)
- `/impact/events/:id` — Decision Event Detail (evidence view)
- `/impact/events/:id/timeline` — Decision Timeline Reconstruction
- `/impact/export` — Impact report export/share

---

## Explicitly OUT OF SCOPE (Phase 2)

Phase 2 does NOT include:

- ❌ blocking decisions, allow/deny gates
- ❌ policy authoring UI
- ❌ human approval workflows
- ❌ automated remediation
- ❌ SIEM/SOAR integrations (optional later)
- ❌ noisy alerting defaults (COO constraint)
- ❌ prompt/token viewers by default

**Rationale:** keep Phase 2 evidence‑only to preserve clarity and speed.

---

## Success Criteria (Phase 2)

Phase 2 is successful when:

- ✅ Monitoring can be enabled in **< 10 minutes**
- ✅ Decision events appear in the stream within **< 5 minutes** of occurrence
- ✅ ≥ **60%** of events have medium/high evidence completeness
- ✅ Users open ≥1 event detail in the first session (evidence consumption)
- ✅ At least **1** export/share per active account per month (board/security artifact use)
- ✅ Accounts running Phase 2 demonstrate reduced time‑to‑explain during internal reviews (measured via user feedback + support notes)

---

## Analytics (Phase 2)

Required events (minimum):
- `decision_monitoring_enabled`
- `decision_event_logged`
- `decision_activity_stream_viewed`
- `decision_event_viewed`
- `decision_timeline_viewed`
- `impact_report_exported`

North‑star (Phase 2): **Decision Evidence Consumption**
- decision_event_viewed per weekly active user
- export/share rate per account

---

## Open Questions (Phase 2)

1. Which instrumentation approach is fastest for design partners (SDK vs proxy vs log ingestion)
2. What evidence completeness thresholds are acceptable for “board‑safe” artifacts
3. How to handle sensitive payload visibility (default redact + allow opt‑in fields later)

---

## Next Steps

1. Stakeholder review → mark 🟢 APPROVED
2. Define event schema and minimal ingestion strategy
3. Implement behind feature flag, off by default
4. Prepare demo: Phase 1 → “now it’s alive” Phase 2 upgrade
