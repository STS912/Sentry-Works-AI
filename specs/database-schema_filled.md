# Database Schema — Phase 1 (Canonical)

**Status:** 🟠 DRAFT (ready for stakeholder approval)  
**Phase:** 1 — Decision Posture  
**Database:** Supabase (PostgreSQL)  
**Last Updated:** 2026-01-07

---

## Instructions

This file is the **canonical database schema** for Phase 1.

**Hierarchy of truth:** Specs > Code > Suggestions  
- If a spec says X, the code must do X.  
- Do not add tables or columns that are not specified here.

**Do NOT add (Phase 1):**
- Authentication tables (Phase 1 is single-tenant / single-user)
- Audit logs (explicitly out of scope)
- Phase 2 runtime monitoring tables (Phase 2 is locked)

---

## Enums (Required)

Use PostgreSQL enums to prevent “string entropy” and ensure type safety.

```sql
-- Decision classification
CREATE TYPE decision_type AS ENUM ('approve', 'deny', 'modify', 'trigger', 'recommend');

-- Delegated authority level
CREATE TYPE authority_level AS ENUM ('advisory', 'automated', 'irreversible');

-- Governance state (posture only)
CREATE TYPE governance_state AS ENUM ('defined', 'missing', 'unknown');

-- Derived risk level
CREATE TYPE risk_level AS ENUM ('low', 'medium', 'high');

-- Lifecycle status
CREATE TYPE decision_status AS ENUM ('pilot', 'production', 'deprecated');
```

---

## Tables

### Table: `decisions`

**Purpose:** Canonical registry of AI decisions and their **static posture** (authority, data scope, governance gaps).

#### Columns

| Column | Type | Required | Unique | Default | Description |
|--------|------|----------|--------|---------|-------------|
| `id` | `uuid` | ✅ | ✅ | `gen_random_uuid()` | Primary key |
| `name` | `text` | ✅ |  |  | Human-readable decision name |
| `description` | `text` |  |  |  | Optional explanation |
| `workflow` | `text` | ✅ |  |  | AI workflow / service / repo identifier |
| `decision_type` | `decision_type` | ✅ |  |  | Decision classification |
| `authority_level` | `authority_level` | ✅ |  |  | Advisory / automated / irreversible |
| `data_classes` | `text[]` | ✅ |  | `'{}'::text[]` | Data classes accessible (public/internal/sensitive/regulated) |
| `tools_invoked` | `text[]` |  |  | `'{}'::text[]` | Declared tools/APIs (best-effort) |
| `owner` | `text` |  |  |  | Owning team or individual; may be null |
| `governance_state` | `governance_state` | ✅ |  | `'unknown'` | Defined / missing / unknown |
| `risk_level` | `risk_level` | ✅ |  | `'medium'` | Deterministic derived risk |
| `status` | `decision_status` | ✅ |  | `'production'` | Pilot / production / deprecated |
| `last_reviewed_at` | `timestamptz` |  |  |  | Governance review timestamp |
| `created_at` | `timestamptz` | ✅ |  | `now()` | Row creation time |
| `updated_at` | `timestamptz` | ✅ |  | `now()` | Row update time (managed by trigger) |

#### Constraints

- `name` must be non-empty
- `workflow` must be non-empty
- `data_classes` may be empty but not null
- `tools_invoked` may be empty
- `risk_level` is derived; UI should not allow editing in Phase 1

#### Indexes

- Primary key: `id`
- Additional indexes (recommended):
  - `idx_decisions_workflow` on (`workflow`)
  - `idx_decisions_authority_level` on (`authority_level`)
  - `idx_decisions_risk_level` on (`risk_level`)
  - `idx_decisions_status` on (`status`)

#### Suggested Trigger

Keep `updated_at` current automatically:

```sql
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_set_updated_at
BEFORE UPDATE ON decisions
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();
```

---

## Relationships

**Phase 1:** none required.

- No `teams` table in Phase 1 (avoid org/RBAC scope)
- No many-to-many join tables (defer to Phase 3+)
- `owner` is a simple text field in Phase 1 to avoid identity systems

---

## Sample Data

Provide examples for UI development and seed-mode operation.

### Example 1: Refund Approval

```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "name": "Refund Approval — AI Agent",
  "description": "AI workflow determines whether to approve customer refunds within policy thresholds.",
  "workflow": "svc-billing/refunds-agent",
  "decision_type": "approve",
  "authority_level": "irreversible",
  "data_classes": ["financial", "pii"],
  "tools_invoked": ["BillingAPI.refund()", "CRM.updateCase()"],
  "owner": null,
  "governance_state": "missing",
  "risk_level": "high",
  "status": "production",
  "last_reviewed_at": null
}
```

### Example 2: Content Moderation Recommendation

```json
{
  "id": "223e4567-e89b-12d3-a456-426614174001",
  "name": "Content Moderation — Recommendation",
  "description": "LLM recommends allow/remove; human moderator applies final action.",
  "workflow": "svc-trust-safety/moderation-llm",
  "decision_type": "recommend",
  "authority_level": "advisory",
  "data_classes": ["internal"],
  "tools_invoked": ["ModerationQueue.enqueue()"],
  "owner": "Trust & Safety",
  "governance_state": "defined",
  "risk_level": "low",
  "status": "production",
  "last_reviewed_at": "2025-12-15T14:30:00Z"
}
```

### Example 3: Pricing Adjustment Trigger

```json
{
  "id": "323e4567-e89b-12d3-a456-426614174002",
  "name": "Dynamic Pricing — Adjustment Trigger",
  "description": "Automated workflow adjusts price bands based on demand signals.",
  "workflow": "svc-pricing/dynamic-adjuster",
  "decision_type": "modify",
  "authority_level": "automated",
  "data_classes": ["internal"],
  "tools_invoked": ["PricingService.setBand()"],
  "owner": "Pricing Platform",
  "governance_state": "unknown",
  "risk_level": "medium",
  "status": "pilot",
  "last_reviewed_at": null
}
```

---

## Migration Strategy

Once approved:

1. Create Supabase project (if not exists)
2. Add migration to `/supabase/migrations/` containing:
   - Enum definitions
   - `decisions` table
   - Indexes
   - `updated_at` trigger
3. Apply migration locally and to staging
4. Seed sample data for UI development (“Seed Mode”)

---

## Questions / Open Items

1. Data class taxonomy finalization (public/internal/sensitive/regulated vs adding pii/financial)
2. Risk derivation formula (documented in app layer; Phase 1 requires deterministic mapping)
3. Minimum connector set for “real mode” discovery (GitHub recommended first)
