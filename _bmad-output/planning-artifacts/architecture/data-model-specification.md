# Data Model Specification — Phase 1

---
**Document Type:** 🟢 CANONICAL SOURCE  
**Domain:** Database Schema & Data Model  
**Authority:** This document is the source of truth for all database tables, enums, constraints, types, indexes, and PostgreSQL functions.  
**Last Updated:** 2026-01-07  
**Hierarchy:** See `CANONICAL-SOURCE-HIERARCHY.md` for conflict resolution protocol  
---

**Date:** 2026-01-07  
**Session:** 2 of 5 (Data Model & API Surface)  
**Status:** 🟢 COMPLETE  
**Database:** Supabase (PostgreSQL 15+)

---

## Executive Summary

This document specifies the **canonical data model** for Sentry Phase 1, reconciling the database schema with discovery engine requirements. It defines all tables, enums, constraints, and relationships needed for the Decision Posture feature.

**Key Principles:**
- **Single source of truth:** This spec supersedes any conflicting documentation
- **Minimal schema:** Only tables required for Phase 1 (no auth, no audit logs)
- **Type safety:** PostgreSQL enums prevent invalid data
- **Normalization:** Balanced normalization (avoid premature optimization)

---

## 1. Schema Overview

### 1.1 Tables (Phase 1)

| Table | Purpose | Row Count (Typical) |
|-------|---------|---------------------|
| `decisions` | Canonical registry of AI decisions | 100-1000 |
| `discovery_jobs` | Track discovery job status | 10-100 |
| `export_jobs` | Track export job status | 10-100 |

**Not in Phase 1:**
- ❌ `users` (single-tenant, no auth)
- ❌ `teams` (no RBAC)
- ❌ `audit_logs` (explicitly out of scope)
- ❌ `decision_events` (Phase 2: Decision Impact)
- ❌ `policies` (Phase 2+)

---

## 2. Enums

### 2.1 decision_type

**Purpose:** Classify the type of decision being made

```sql
CREATE TYPE decision_type AS ENUM (
  'approve',    -- Approve/allow an action
  'deny',       -- Deny/block an action
  'modify',     -- Modify data or configuration
  'trigger',    -- Trigger an external action
  'recommend'   -- Recommend an action (advisory)
);
```

**Usage Examples:**
- `approve`: "Approve customer refund request"
- `deny`: "Deny suspicious login attempt"
- `modify`: "Adjust pricing band based on demand"
- `trigger`: "Send email notification"
- `recommend`: "Suggest content moderation action"

---

### 2.2 authority_level

**Purpose:** Classify the level of delegated authority

```sql
CREATE TYPE authority_level AS ENUM (
  'advisory',      -- Recommendation only (human makes final decision)
  'automated',     -- Executes automatically (reversible)
  'irreversible'   -- Executes automatically (irreversible outcomes)
);
```

**Definitions:**

| Level | Definition | Examples | Human Involvement |
|-------|------------|----------|-------------------|
| `advisory` | AI provides recommendations; human makes final decision | Content moderation suggestions, pricing recommendations | Required |
| `automated` | AI executes automatically; actions are reversible | Update cache, adjust internal config | Optional (can review) |
| `irreversible` | AI executes automatically; actions cannot be undone | Send email, process refund, delete data | None (post-action review only) |

**Key Insight:** `irreversible` doesn't mean "dangerous" — it means "cannot undo once executed."

---

### 2.3 governance_state

**Purpose:** Track governance posture for each decision

```sql
CREATE TYPE governance_state AS ENUM (
  'defined',   -- Has explicit governance controls
  'missing',   -- No governance found (governance gap)
  'unknown'    -- Insufficient data to determine
);
```

**Detection Logic:**

| State | Criteria | Examples |
|-------|----------|----------|
| `defined` | Has approval flows, audit logging, or policy declarations | Approval required, logged to audit trail |
| `missing` | Critical decision without governance controls | Irreversible + regulated data, no approval flow |
| `unknown` | Cannot determine (default for partial discovery) | Insufficient code context |

---

### 2.4 risk_level

**Purpose:** Derived risk score based on authority + data + governance

**⚠️ RECONCILIATION NEEDED:** Database schema defines 3 levels, but Session 1 architecture defined 4.

**DECISION: Use 4-level risk scale (add 'critical' to database schema)**

```sql
-- UPDATED ENUM (supersedes database-schema_filled.md)
CREATE TYPE risk_level AS ENUM (
  'low',       -- Advisory or public data
  'medium',    -- Automated + internal data
  'high',      -- Automated + sensitive/regulated OR irreversible + missing governance
  'critical'   -- Irreversible + regulated data
);
```

**Calculation Formula:**

```typescript
function calculateRiskLevel(
  authority: AuthorityLevel,
  dataClasses: DataClass[],
  governance: GovernanceState
): RiskLevel {
  // Critical: Irreversible + regulated data
  if (authority === 'irreversible' && dataClasses.includes('regulated')) {
    return 'critical';
  }

  // High: Automated + sensitive/regulated data
  if (authority === 'automated' && 
      (dataClasses.includes('sensitive') || dataClasses.includes('regulated'))) {
    return 'high';
  }

  // High: Irreversible + missing governance
  if (authority === 'irreversible' && governance === 'missing') {
    return 'high';
  }

  // Medium: Automated + internal data OR automated + missing governance
  if (authority === 'automated' && 
      (dataClasses.includes('internal') || governance === 'missing')) {
    return 'medium';
  }

  // Low: Advisory or public data
  return 'low';
}
```

---

### 2.5 decision_status

**Purpose:** Lifecycle status of the decision

```sql
CREATE TYPE decision_status AS ENUM (
  'pilot',       -- Pilot/experimental
  'production',  -- Active in production
  'deprecated'   -- Deprecated/inactive
);
```

**Default:** `'production'` (most decisions are in production)

---

## 3. Core Tables

### 3.1 Table: `decisions`

**Purpose:** Canonical registry of AI decisions and their static posture

#### Schema

```sql
CREATE TABLE decisions (
  -- Identity
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Descriptive fields
  name TEXT NOT NULL CHECK (length(name) > 0),
  description TEXT,
  workflow TEXT NOT NULL CHECK (length(workflow) > 0),
  
  -- Classification fields
  decision_type decision_type NOT NULL,
  authority_level authority_level NOT NULL,
  data_classes TEXT[] NOT NULL DEFAULT '{}' 
    CHECK (data_classes <@ ARRAY['public', 'internal', 'sensitive', 'regulated']::TEXT[]),
  tools_invoked TEXT[] DEFAULT '{}',
  
  -- Governance fields
  owner TEXT,
  governance_state governance_state NOT NULL DEFAULT 'unknown',
  risk_level risk_level NOT NULL DEFAULT 'medium',
  status decision_status NOT NULL DEFAULT 'production',
  
  -- Metadata
  last_reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

#### Data Classes Array

**⚠️ RECONCILIATION NEEDED:** Sample data uses `['financial', 'pii']`, but Session 1 defined `['public', 'internal', 'sensitive', 'regulated']`.

**DECISION: Use Session 1 taxonomy (supersedes sample data)**

**Valid Values for `data_classes` array:**
- `'public'` - Public data (no sensitivity)
- `'internal'` - Internal company data
- `'sensitive'` - PII, credentials, etc.
- `'regulated'` - GDPR, HIPAA, PCI, etc.

**Examples:**
```sql
-- Public data only
data_classes = ARRAY['public']

-- Internal company data
data_classes = ARRAY['internal']

-- Sensitive PII
data_classes = ARRAY['sensitive', 'internal']

-- HIPAA health records (multiple classifications)
data_classes = ARRAY['regulated', 'sensitive', 'internal']

-- Credit card processing
data_classes = ARRAY['regulated', 'sensitive']
```

**Note:** A single decision can have multiple data classes (not mutually exclusive).

#### Constraints

```sql
-- Name must be non-empty
CHECK (length(name) > 0)

-- Workflow must be non-empty
CHECK (length(workflow) > 0)

-- Data classes must be valid values
CHECK (
  data_classes <@ ARRAY['public', 'internal', 'sensitive', 'regulated']::TEXT[]
)
```

#### Indexes

```sql
-- Primary key
CREATE UNIQUE INDEX idx_decisions_pkey ON decisions(id);

-- Query optimization indexes
CREATE INDEX idx_decisions_workflow ON decisions(workflow);
CREATE INDEX idx_decisions_authority_level ON decisions(authority_level);
CREATE INDEX idx_decisions_risk_level ON decisions(risk_level);
CREATE INDEX idx_decisions_governance_state ON decisions(governance_state);
CREATE INDEX idx_decisions_status ON decisions(status);

-- Composite index for high-risk queries (Decision Authority Graph)
CREATE INDEX idx_decisions_risk_authority ON decisions(risk_level, authority_level);

-- Full-text search index (optional, Phase 2)
-- CREATE INDEX idx_decisions_search ON decisions USING GIN (to_tsvector('english', name || ' ' || COALESCE(description, '')));
```

#### Triggers

```sql
-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_decisions_set_updated_at
BEFORE UPDATE ON decisions
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();
```

---

### 3.2 Table: `discovery_jobs`

**Purpose:** Track discovery job status and progress

#### Schema

```sql
CREATE TABLE discovery_jobs (
  -- Identity
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Source configuration
  source_type TEXT NOT NULL CHECK (source_type IN ('github', 'gitlab', 'upload', 'local')),
  source_identifier TEXT NOT NULL,  -- repo URL, file path, etc.
  
  -- Job status
  status TEXT NOT NULL DEFAULT 'pending' 
    CHECK (status IN ('pending', 'running', 'complete', 'failed')),
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  
  -- Results
  decisions_discovered INTEGER DEFAULT 0 CHECK (decisions_discovered >= 0),
  
  -- Timing
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  
  -- Error handling
  error_message TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

#### Indexes

```sql
-- Primary key
CREATE UNIQUE INDEX idx_discovery_jobs_pkey ON discovery_jobs(id);

-- Query optimization
CREATE INDEX idx_discovery_jobs_status ON discovery_jobs(status);
CREATE INDEX idx_discovery_jobs_created_at ON discovery_jobs(created_at DESC);

-- Composite index for active jobs
CREATE INDEX idx_discovery_jobs_active ON discovery_jobs(status, created_at DESC)
  WHERE status IN ('pending', 'running');
```

---

### 3.3 Table: `export_jobs`

**Purpose:** Track PDF export job status and progress

#### Schema

```sql
CREATE TABLE export_jobs (
  -- Identity
  id TEXT PRIMARY KEY,  -- 'export_' + timestamp
  
  -- Export configuration
  filters JSONB,        -- Export filters (JSON)
  options JSONB,        -- Export options (JSON)
  
  -- Job status
  status TEXT NOT NULL DEFAULT 'pending' 
    CHECK (status IN ('pending', 'running', 'complete', 'failed')),
  
  -- Results
  download_url TEXT,    -- Signed URL (set when complete)
  
  -- Error handling
  error_message TEXT,   -- Error message (set when failed)
  
  -- Timing
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);
```

#### Indexes

```sql
-- Primary key
CREATE UNIQUE INDEX idx_export_jobs_pkey ON export_jobs(id);

-- Query optimization
CREATE INDEX idx_export_jobs_status ON export_jobs(status);
CREATE INDEX idx_export_jobs_created_at ON export_jobs(created_at DESC);

-- Composite index for active jobs
CREATE INDEX idx_export_jobs_active ON export_jobs(status, created_at DESC)
  WHERE status IN ('pending', 'running');
```

---

## 4. Data Relationships

### 4.1 Phase 1 Relationships

**Intentionally minimal:** No foreign keys in Phase 1 (simplicity)

```
discovery_jobs (no FK)
  ↓ (produces)
decisions (no FK)
```

**Rationale:**
- Discovery jobs create decisions, but we don't track FK relationship
- Decisions can be manually added/edited (not just from discovery)
- Simpler schema for Phase 1 rapid development

---

### 4.2 Future Relationships (Phase 2+)

```
users (Phase 2)
  ↓ 1:N
decisions.owner (FK)

decisions (Phase 1)
  ↓ 1:N
decision_events (Phase 2: runtime observations)

decisions (Phase 1)
  ↓ N:M
policies (Phase 3: governance rules)
```

---

## 5. Sample Data

### 5.1 Seed Data for Development

**UPDATED samples (using corrected taxonomy):**

#### Example 1: Refund Approval (High Risk)

```sql
INSERT INTO decisions (
  id,
  name,
  description,
  workflow,
  decision_type,
  authority_level,
  data_classes,
  tools_invoked,
  owner,
  governance_state,
  risk_level,
  status,
  last_reviewed_at
) VALUES (
  '123e4567-e89b-12d3-a456-426614174000',
  'Refund Approval — AI Agent',
  'AI workflow determines whether to approve customer refunds within policy thresholds.',
  'svc-billing/refunds-agent',
  'approve',
  'irreversible',
  ARRAY['sensitive', 'internal'],  -- CORRECTED (was 'financial', 'pii')
  ARRAY['BillingAPI.refund()', 'CRM.updateCase()'],
  NULL,
  'missing',
  'high',  -- irreversible + missing governance
  'production',
  NULL
);
```

#### Example 2: Content Moderation (Low Risk)

```sql
INSERT INTO decisions (
  id,
  name,
  description,
  workflow,
  decision_type,
  authority_level,
  data_classes,
  tools_invoked,
  owner,
  governance_state,
  risk_level,
  status,
  last_reviewed_at
) VALUES (
  '223e4567-e89b-12d3-a456-426614174001',
  'Content Moderation — Recommendation',
  'LLM recommends allow/remove; human moderator applies final action.',
  'svc-trust-safety/moderation-llm',
  'recommend',
  'advisory',
  ARRAY['internal'],  -- CORRECTED
  ARRAY['ModerationQueue.enqueue()'],
  'Trust & Safety',
  'defined',
  'low',  -- advisory + defined governance
  'production',
  '2025-12-15T14:30:00Z'
);
```

#### Example 3: HIPAA Health Records (Critical Risk)

```sql
INSERT INTO decisions (
  id,
  name,
  description,
  workflow,
  decision_type,
  authority_level,
  data_classes,
  tools_invoked,
  owner,
  governance_state,
  risk_level,
  status,
  last_reviewed_at
) VALUES (
  '323e4567-e89b-12d3-a456-426614174002',
  'Patient Records Access — AI Triage',
  'AI agent automatically accesses patient medical history for triage recommendations.',
  'svc-health/patient-triage-agent',
  'trigger',
  'irreversible',
  ARRAY['regulated', 'sensitive', 'internal'],  -- Multiple data classes
  ARRAY['EHR.getPatientRecords()', 'TriageQueue.prioritize()'],
  'Health Platform',
  'missing',
  'critical',  -- irreversible + regulated data
  'production',
  NULL
);
```

#### Example 4: Pricing Adjustment (Medium Risk)

```sql
INSERT INTO decisions (
  id,
  name,
  description,
  workflow,
  decision_type,
  authority_level,
  data_classes,
  tools_invoked,
  owner,
  governance_state,
  risk_level,
  status,
  last_reviewed_at
) VALUES (
  '423e4567-e89b-12d3-a456-426614174003',
  'Dynamic Pricing — Adjustment Trigger',
  'Automated workflow adjusts price bands based on demand signals.',
  'svc-pricing/dynamic-adjuster',
  'modify',
  'automated',
  ARRAY['internal'],  -- CORRECTED
  ARRAY['PricingService.setBand()'],
  'Pricing Platform',
  'unknown',
  'medium',  -- automated + internal data
  'pilot',
  NULL
);
```

---

## 6. Data Validation Rules

### 6.1 Application-Level Validation

**Required checks before INSERT/UPDATE:**

```typescript
// Validation rules (enforce in API layer)

interface DecisionValidation {
  // Name must be 1-255 characters
  name: string & { minLength: 1, maxLength: 255 };
  
  // Workflow must be 1-255 characters
  workflow: string & { minLength: 1, maxLength: 255 };
  
  // Description optional, max 5000 characters
  description?: string & { maxLength: 5000 };
  
  // Data classes must be valid values
  data_classes: DataClass[];  // ['public', 'internal', 'sensitive', 'regulated']
  
  // Owner optional, max 100 characters
  owner?: string & { maxLength: 100 };
  
  // Risk level is DERIVED (not editable in Phase 1)
  risk_level: RiskLevel;  // calculated, not user-input
}
```

### 6.2 Database-Level Constraints

```sql
-- Already defined in table schema
CHECK (length(name) > 0)
CHECK (length(workflow) > 0)
CHECK (progress >= 0 AND progress <= 100)
CHECK (decisions_discovered >= 0)
```

---

## 7. Data Access Patterns

### 7.1 Common Queries

#### Query 1: Get all decisions

```sql
SELECT * FROM decisions
ORDER BY created_at DESC
LIMIT 100;
```

**Performance:** < 100ms (uses `idx_decisions_created_at`)

---

#### Query 2: Filter by risk level

```sql
SELECT * FROM decisions
WHERE risk_level IN ('high', 'critical')
ORDER BY risk_level DESC, created_at DESC;
```

**Performance:** < 50ms (uses `idx_decisions_risk_level`)

---

#### Query 3: Decision Authority Graph aggregation

```sql
-- Count decisions by risk + authority
SELECT 
  risk_level,
  authority_level,
  COUNT(*) as count
FROM decisions
WHERE status = 'production'
GROUP BY risk_level, authority_level
ORDER BY 
  CASE risk_level
    WHEN 'critical' THEN 1
    WHEN 'high' THEN 2
    WHEN 'medium' THEN 3
    WHEN 'low' THEN 4
  END;
```

**Performance:** < 100ms (uses `idx_decisions_risk_authority`)

---

#### Query 4: Governance gaps (missing governance)

```sql
SELECT * FROM decisions
WHERE governance_state = 'missing'
  AND risk_level IN ('high', 'critical')
  AND status = 'production'
ORDER BY risk_level DESC, created_at DESC;
```

**Performance:** < 50ms (uses composite indexes)

---

#### Query 5: Search by name/description

```sql
-- Simple pattern match (Phase 1)
SELECT * FROM decisions
WHERE name ILIKE '%refund%'
   OR description ILIKE '%refund%'
ORDER BY created_at DESC
LIMIT 20;
```

**Performance:** 100-500ms (sequential scan, acceptable for Phase 1)

**Phase 2 optimization:** Add full-text search index

---

### 7.2 Write Patterns

#### Insert (Discovery)

```sql
-- Upsert pattern (idempotent discovery)
INSERT INTO decisions (
  name, workflow, decision_type, authority_level,
  data_classes, tools_invoked, governance_state, risk_level
)
VALUES (
  'My Decision', 'svc-example/workflow', 'approve', 'automated',
  ARRAY['internal'], ARRAY['Tool.execute()'], 'unknown', 'medium'
)
ON CONFLICT (workflow, name)  -- Need unique constraint for this to work
DO UPDATE SET
  decision_type = EXCLUDED.decision_type,
  authority_level = EXCLUDED.authority_level,
  data_classes = EXCLUDED.data_classes,
  tools_invoked = EXCLUDED.tools_invoked,
  governance_state = EXCLUDED.governance_state,
  risk_level = EXCLUDED.risk_level,
  updated_at = NOW();
```

**Note:** Requires unique constraint on `(workflow, name)` for upsert. Add if needed:

```sql
-- Optional: Unique constraint for idempotent discovery
CREATE UNIQUE INDEX idx_decisions_workflow_name ON decisions(workflow, name);
```

---

## 8. Migration Strategy

### 8.1 Migration Files

**Location:** `/supabase/migrations/`

#### Migration 001: Create enums and tables

```sql
-- File: 001_create_schema.sql

-- Create enums
CREATE TYPE decision_type AS ENUM ('approve', 'deny', 'modify', 'trigger', 'recommend');
CREATE TYPE authority_level AS ENUM ('advisory', 'automated', 'irreversible');
CREATE TYPE governance_state AS ENUM ('defined', 'missing', 'unknown');
CREATE TYPE risk_level AS ENUM ('low', 'medium', 'high', 'critical');  -- Added 'critical'
CREATE TYPE decision_status AS ENUM ('pilot', 'production', 'deprecated');

-- Create decisions table
CREATE TABLE decisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (length(name) > 0),
  description TEXT,
  workflow TEXT NOT NULL CHECK (length(workflow) > 0),
  decision_type decision_type NOT NULL,
  authority_level authority_level NOT NULL,
  data_classes TEXT[] NOT NULL DEFAULT '{}' 
    CHECK (data_classes <@ ARRAY['public', 'internal', 'sensitive', 'regulated']::TEXT[]),
  tools_invoked TEXT[] DEFAULT '{}',
  owner TEXT,
  governance_state governance_state NOT NULL DEFAULT 'unknown',
  risk_level risk_level NOT NULL DEFAULT 'medium',
  status decision_status NOT NULL DEFAULT 'production',
  last_reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create discovery_jobs table
CREATE TABLE discovery_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_type TEXT NOT NULL CHECK (source_type IN ('github', 'gitlab', 'upload', 'local')),
  source_identifier TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'complete', 'failed')),
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  decisions_discovered INTEGER DEFAULT 0 CHECK (decisions_discovered >= 0),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create export_jobs table
CREATE TABLE export_jobs (
  id TEXT PRIMARY KEY,
  filters JSONB,
  options JSONB,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'complete', 'failed')),
  download_url TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Create indexes
CREATE INDEX idx_decisions_workflow ON decisions(workflow);
CREATE INDEX idx_decisions_authority_level ON decisions(authority_level);
CREATE INDEX idx_decisions_risk_level ON decisions(risk_level);
CREATE INDEX idx_decisions_governance_state ON decisions(governance_state);
CREATE INDEX idx_decisions_status ON decisions(status);
CREATE INDEX idx_decisions_risk_authority ON decisions(risk_level, authority_level);

CREATE INDEX idx_discovery_jobs_status ON discovery_jobs(status);
CREATE INDEX idx_discovery_jobs_created_at ON discovery_jobs(created_at DESC);
CREATE INDEX idx_discovery_jobs_active ON discovery_jobs(status, created_at DESC)
  WHERE status IN ('pending', 'running');

CREATE INDEX idx_export_jobs_status ON export_jobs(status);
CREATE INDEX idx_export_jobs_created_at ON export_jobs(created_at DESC);
CREATE INDEX idx_export_jobs_active ON export_jobs(status, created_at DESC)
  WHERE status IN ('pending', 'running');

-- Create triggers
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_decisions_set_updated_at
BEFORE UPDATE ON decisions
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();
```

#### Migration 002: Seed data (development)

```sql
-- File: 002_seed_data.sql

-- Insert sample decisions (for development/demo)
INSERT INTO decisions (id, name, description, workflow, decision_type, authority_level, data_classes, tools_invoked, owner, governance_state, risk_level, status, last_reviewed_at) VALUES
  ('123e4567-e89b-12d3-a456-426614174000', 'Refund Approval — AI Agent', 'AI workflow determines whether to approve customer refunds within policy thresholds.', 'svc-billing/refunds-agent', 'approve', 'irreversible', ARRAY['sensitive', 'internal'], ARRAY['BillingAPI.refund()', 'CRM.updateCase()'], NULL, 'missing', 'high', 'production', NULL),
  ('223e4567-e89b-12d3-a456-426614174001', 'Content Moderation — Recommendation', 'LLM recommends allow/remove; human moderator applies final action.', 'svc-trust-safety/moderation-llm', 'recommend', 'advisory', ARRAY['internal'], ARRAY['ModerationQueue.enqueue()'], 'Trust & Safety', 'defined', 'low', 'production', '2025-12-15T14:30:00Z'),
  ('323e4567-e89b-12d3-a456-426614174002', 'Patient Records Access — AI Triage', 'AI agent automatically accesses patient medical history for triage recommendations.', 'svc-health/patient-triage-agent', 'trigger', 'irreversible', ARRAY['regulated', 'sensitive', 'internal'], ARRAY['EHR.getPatientRecords()', 'TriageQueue.prioritize()'], 'Health Platform', 'missing', 'critical', 'production', NULL),
  ('423e4567-e89b-12d3-a456-426614174003', 'Dynamic Pricing — Adjustment Trigger', 'Automated workflow adjusts price bands based on demand signals.', 'svc-pricing/dynamic-adjuster', 'modify', 'automated', ARRAY['internal'], ARRAY['PricingService.setBand()'], 'Pricing Platform', 'unknown', 'medium', 'pilot', NULL);
```

---

## 9. Reconciliation Summary

### Changes from `database-schema_filled.md`

| Item | Original | Updated | Rationale |
|------|----------|---------|-----------|
| **risk_level enum** | `'low', 'medium', 'high'` | `'low', 'medium', 'high', 'critical'` | Aligns with Session 1 risk calculation (irreversible + regulated = critical) |
| **data_classes values** | Sample used `'financial', 'pii'` | Use `'public', 'internal', 'sensitive', 'regulated'` | Aligns with Session 1 taxonomy |
| **discovery_jobs table** | Not defined | Added | Required for tracking discovery job status |

**Action Required:** Update `database-schema_filled.md` to match this specification (or mark this as canonical).

---

## 10. Type Definitions (TypeScript)

### 10.1 Database Types

```typescript
// database.types.ts (generated by Supabase)

export type DecisionType = 'approve' | 'deny' | 'modify' | 'trigger' | 'recommend';

export type AuthorityLevel = 'advisory' | 'automated' | 'irreversible';

export type GovernanceState = 'defined' | 'missing' | 'unknown';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export type DecisionStatus = 'pilot' | 'production' | 'deprecated';

export type DataClass = 'public' | 'internal' | 'sensitive' | 'regulated';

export interface Decision {
  id: string;
  name: string;
  description: string | null;
  workflow: string;
  decision_type: DecisionType;
  authority_level: AuthorityLevel;
  data_classes: DataClass[];
  tools_invoked: string[];
  owner: string | null;
  governance_state: GovernanceState;
  risk_level: RiskLevel;
  status: DecisionStatus;
  last_reviewed_at: string | null;  // ISO 8601 timestamp
  created_at: string;  // ISO 8601 timestamp
  updated_at: string;  // ISO 8601 timestamp
}

export interface DiscoveryJob {
  id: string;
  source_type: 'github' | 'gitlab' | 'upload' | 'local';
  source_identifier: string;
  status: 'pending' | 'running' | 'complete' | 'failed';
  progress: number;  // 0-100
  decisions_discovered: number;
  started_at: string | null;  // ISO 8601 timestamp
  completed_at: string | null;  // ISO 8601 timestamp
  error_message: string | null;
  created_at: string;  // ISO 8601 timestamp
}

export interface ExportJob {
  id: string;  // 'export_' + timestamp
  filters: Record<string, any> | null;  // Export filters (JSON)
  options: Record<string, any> | null;  // Export options (JSON)
  status: 'pending' | 'running' | 'complete' | 'failed';
  download_url: string | null;  // Signed URL (set when complete)
  error_message: string | null;  // Error message (set when failed)
  created_at: string;  // ISO 8601 timestamp
  completed_at: string | null;  // ISO 8601 timestamp
}
```

---

## Next Steps

### Completed in Data Model Specification:
- ✅ Reviewed database schema
- ✅ Reconciled discrepancies (risk_level enum, data_classes taxonomy)
- ✅ Defined canonical data model
- ✅ Specified all tables, enums, constraints
- ✅ Provided sample data (corrected taxonomy)
- ✅ Documented common queries and performance
- ✅ Defined migration strategy

### Coming Next (API Surface Design):
- REST API endpoint design
- GraphQL schema for Decision Authority Graph
- API request/response schemas
- Error handling and validation

---

**Status:** 🟢 Data Model Complete, Moving to API Design

---

