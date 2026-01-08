# Phase 1 Engineering PRD — Decision Posture (Senior Dev Spec)

**Product:** Sentry  
**Phase:** 1 — Static Decision Posture (READ-ONLY)  
**Audience:** Senior Backend / Platform / Infra Engineers  
**Last Updated:** 2026-01-07

> This document translates the product PRD into **implementation-grade requirements** with explicit system boundaries, data models, APIs, and non-goals. It is optimized for fast, correct delivery in a YC timeframe.

---

## 1. System Objective

Deliver a **read-only control plane** that enumerates AI decision authority across an AI-first SaaS stack and exposes governance gaps **without observing runtime behavior**.

**Invariant:** No runtime hooks, no blocking, no policy engines.

---

## 2. Architecture Overview

### High-Level Components

- **Discovery Service**
  - Pulls configuration metadata from connected systems
  - Produces normalized “decision posture” records

- **Posture Store (Supabase / Postgres)**
  - Canonical source of truth for decisions and attributes
  - Optimized for read-heavy dashboard queries

- **API Layer (REST)**
  - Exposes posture data to UI
  - No mutations except discovery upserts

- **Web UI (Internal Tool)**
  - Dashboard, drilldown, export

### Explicitly Excluded

- Auth/RBAC (single-tenant, single-user for Phase 1)
- Background schedulers beyond discovery job
- Streaming or event systems

---

## 3. Data Model (Phase 1)

Implemented per `database-schema.md` template with the following concrete fill-in. fileciteturn3file0

### Table: `decisions`

**Purpose:** Canonical registry of AI decisions and their authority posture.

| Column | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| id | uuid | ✅ | gen_random_uuid() | Primary key |
| name | text | ✅ | — | Human-readable decision name |
| description | text | ❌ | — | Optional explanation |
| workflow | text | ✅ | — | AI workflow / service identifier |
| decision_type | text | ✅ | — | approve / deny / modify / trigger / recommend |
| authority_level | text | ✅ | — | advisory / automated / irreversible |
| data_classes | text[] | ✅ | '{}' | public / internal / sensitive / regulated |
| tools_invoked | text[] | ❌ | '{}' | Declared tools/APIs |
| owner | text | ❌ | — | Owning team or individual |
| governance_state | text | ✅ | 'unknown' | defined / missing / unknown |
| risk_level | text | ✅ | 'medium' | derived |
| status | text | ✅ | 'production' | pilot / production / deprecated |
| last_reviewed_at | timestamp | ❌ | — | Manual governance review |
| created_at | timestamp | ✅ | now() | |
| updated_at | timestamp | ✅ | now() | |

**Indexes**
- (workflow)
- (authority_level)
- (risk_level)

---

## 4. Discovery Pipeline

### Inputs (Read-Only)

- Repo/service manifests
- Agent/workflow configs
- Tool permission declarations
- Data access scopes (env, IAM, connectors)

### Normalization Rules

- One **decision** per unique `(workflow, decision_type, authority_level)`
- Missing data must be stored as explicit `"unknown"` (never NULL for enums)
- Risk level derived deterministically from:
  - authority_level
  - presence of sensitive/regulated data
  - governance_state

### Failure Handling

- Partial discovery allowed
- Persist best-effort records with `governance_state = unknown`
- Never block UI rendering due to incomplete discovery

---

## 5. API Surface (Phase 1)

### Read Endpoints

- `GET /api/decisions`
- `GET /api/decisions/:id`
- `GET /api/posture/summary`

### Write Endpoints

- `POST /api/discovery/run` (internal, idempotent upsert)

**Constraints**
- No PATCH/PUT/DELETE for decisions in Phase 1
- All writes originate from discovery service only

---

## 6. UI Requirements (Engineering-Relevant)

- Queries must return in <500ms for ≤10k decisions
- Summary endpoint pre-aggregates counts (don’t compute in UI)
- Graph view can be backed by table joins or precomputed edges (no live graph DB)

---

## 7. Non-Goals (Hard Guards)

Engineers MUST NOT add:

- Runtime hooks
- Policy engines
- Alerting
- Approval flows
- Prompt/token storage
- Auth or RBAC

If asked, escalate to Product — this is a **scope violation**.

---

## 8. Success Criteria (Engineering)

- Discovery job completes in <30 minutes for typical SaaS stack
- Cold load of posture overview <2s
- Zero runtime dependencies
- Deterministic, repeatable discovery runs

---

## 9. Open Engineering Questions

1. Minimum connector set for YC demo?
2. Best static sources for tool permission inference?
3. Risk derivation formula tuning?

---
