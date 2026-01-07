# Phase 2 Engineering PRD — Decision Impact (Senior Dev Spec)

**Product:** Sentry  
**Phase:** 2 — Runtime Observation (EVIDENCE-ONLY)  
**Audience:** Senior Backend / Platform / Infra Engineers  
**Last Updated:** 2026-01-07

> Phase 2 layers **runtime evidence** on top of the Phase 1 decision ontology. This phase is opt-in, feature-flagged, and strictly non-blocking.

---

## 1. System Objective

Provide **provable evidence** of AI decisions occurring in production so teams can explain incidents and demonstrate governance **without enforcing controls**.

**Invariant:** Observation only. No gating, no remediation.

---

## 2. Architecture Overview

### Additional Components

- **Event Ingestion Layer**
  - Receives decision events from SDK, logs, or proxies
  - Best-effort capture; partial evidence allowed

- **Decision Event Store**
  - Append-only records linked to Phase 1 decisions

- **Timeline Builder**
  - Constructs causal chains from correlated events

---

## 3. Dependencies

Phase 2 requires:

- Phase 1 `decisions` table populated
- Stable Decision IDs
- Authority and data class taxonomy locked

Phase 2 is **disabled by default** via feature flag.

---

## 4. Data Model (Phase 2)

### Table: `decision_events`

| Column | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| id | uuid | ✅ | gen_random_uuid() | Primary key |
| decision_id | uuid | ✅ | — | FK → decisions.id |
| occurred_at | timestamp | ✅ | now() | Event time |
| workflow | text | ✅ | — | Runtime service |
| authority_level | text | ✅ | — | Copied from posture |
| data_classes | text[] | ❌ | '{}' | Touched data |
| tools_invoked | text[] | ❌ | '{}' | Runtime tools |
| outcome | text | ❌ | — | approve / write / trigger |
| evidence_completeness | text | ✅ | 'low' | low / medium / high |
| trace_refs | jsonb | ❌ | '{}' | Correlation IDs |
| created_at | timestamp | ✅ | now() | |

**Indexes**
- (decision_id)
- (occurred_at)

---

## 5. Ingestion Strategy

### Supported Inputs (Choose One First)

- Lightweight SDK wrapper in AI workflows **OR**
- Log ingestion with correlation IDs **OR**
- API gateway/proxy metadata

**Rules**
- Never block application execution
- Never require synchronous calls
- Accept partial payloads

---

## 6. API Surface (Phase 2)

### Read

- `GET /api/impact/events`
- `GET /api/impact/events/:id`
- `GET /api/impact/summary`

### Write

- `POST /api/impact/events` (internal ingestion)

---

## 7. Timeline Reconstruction

Timeline is a **derived view**, not a separate data store.

Steps:
1. Fetch decision_event
2. Resolve trace_refs
3. Order by occurred_at
4. Annotate with authority + governance context from Phase 1

No graph DB required.

---

## 8. UI Requirements (Engineering)

- Event stream paginated (cursor-based)
- Default filters by authority level and data class
- Timeline renders from ordered list (no canvas libs)

---

## 9. Non-Goals (Hard Guards)

Engineers MUST NOT add:

- Enforcement logic
- Approval workflows
- Alert storms
- SIEM/SOAR integrations
- Prompt bodies by default

---

## 10. Success Criteria (Engineering)

- Monitoring enabled without redeploys
- Event visible in UI <5 minutes after occurrence
- ≥60% events with medium/high evidence completeness
- No measurable latency impact on production apps

---

## 11. Open Engineering Questions

1. Best first ingestion method for design partners?
2. Evidence completeness scoring rubric?
3. Data retention defaults?

---
