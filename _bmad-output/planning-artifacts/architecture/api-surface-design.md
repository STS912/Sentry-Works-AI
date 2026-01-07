# API Surface Design — Phase 1

---
**Document Type:** 🟢 CANONICAL SOURCE  
**Domain:** API Contracts & REST Endpoints  
**Authority:** This document is the source of truth for all API endpoints, request/response schemas, error handling, validation rules, and implementation patterns.  
**Last Updated:** 2026-01-07  
**Hierarchy:** See `CANONICAL-SOURCE-HIERARCHY.md` for conflict resolution protocol  
---

**Date:** 2026-01-07  
**Session:** 2 of 5 (Data Model & API Surface)  
**Status:** 🟢 COMPLETE  
**Architecture:** REST + GraphQL Hybrid

---

## Executive Summary

Sentry Phase 1 exposes two API layers:

1. **REST API** - CRUD operations, discovery orchestration, exports
2. **GraphQL API** - Complex queries for Decision Authority Graph

**Design Principles:**
- **Direct Supabase access** for simple reads (bypass API layer)
- **Edge Functions** for complex operations (discovery, export, aggregation)
- **Type-safe** with TypeScript
- **Idempotent** where possible
- **Error-first** design (explicit error handling)

---

## 1. API Architecture

### 1.1 Two-Layer Approach

```
┌─────────────────────────────────────────────────────────────┐
│                      REACT FRONTEND                         │
└─────────────────────────────────────────────────────────────┘
              │                            │
              │                            │
      Simple Queries              Complex Operations
              │                            │
              ▼                            ▼
┌──────────────────────────┐    ┌──────────────────────────┐
│   Supabase Client        │    │  Supabase Edge Functions │
│   (Direct PostgreSQL)    │    │  (REST + GraphQL)        │
│                          │    │                          │
│  - Query decisions       │    │  - Discovery orchestrate │
│  - Filter/sort           │    │  - Export PDF            │
│  - Real-time subscriptions│   │  - Posture aggregate    │
└──────────────────────────┘    └──────────────────────────┘
              │                            │
              └────────────────┬───────────┘
                               │
                               ▼
                    ┌────────────────────┐
                    │  PostgreSQL        │
                    │  (Supabase)        │
                    └────────────────────┘
```

**Rationale:**
- **Simple reads** go directly to PostgreSQL (lower latency, no serverless cold start)
- **Complex operations** use Edge Functions (orchestration, PDF generation, aggregation)

---

## 2. REST API Endpoints

### 2.1 Decisions API

#### `GET /api/decisions`

**Purpose:** List all decisions with filtering, sorting, pagination

**Request:**

```typescript
GET /api/decisions?
  risk_level=high,critical&
  authority_level=irreversible&
  governance_state=missing&
  status=production&
  limit=100&
  offset=0&
  sort=risk_level.desc

// Query Parameters (all optional)
interface DecisionsQueryParams {
  // Filters
  risk_level?: RiskLevel[];         // e.g., 'high,critical'
  authority_level?: AuthorityLevel[]; // e.g., 'automated,irreversible'
  governance_state?: GovernanceState[]; // e.g., 'missing'
  status?: DecisionStatus[];        // e.g., 'production'
  workflow?: string;                // exact match or prefix
  search?: string;                  // search name/description
  
  // Pagination
  limit?: number;                   // default: 100, max: 1000
  offset?: number;                  // default: 0
  
  // Sorting
  sort?: string;                    // e.g., 'risk_level.desc', 'created_at.asc'
}
```

**Response:**

```typescript
// 200 OK
{
  "data": Decision[],
  "pagination": {
    "total": 247,
    "limit": 100,
    "offset": 0,
    "has_more": true
  },
  "meta": {
    "query_time_ms": 45
  }
}

// Example
{
  "data": [
    {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "name": "Refund Approval — AI Agent",
      "description": "AI workflow determines whether to approve customer refunds...",
      "workflow": "svc-billing/refunds-agent",
      "decision_type": "approve",
      "authority_level": "irreversible",
      "data_classes": ["sensitive", "internal"],
      "tools_invoked": ["BillingAPI.refund()", "CRM.updateCase()"],
      "owner": null,
      "governance_state": "missing",
      "risk_level": "high",
      "status": "production",
      "last_reviewed_at": null,
      "created_at": "2026-01-07T10:30:00Z",
      "updated_at": "2026-01-07T10:30:00Z"
    }
  ],
  "pagination": {
    "total": 1,
    "limit": 100,
    "offset": 0,
    "has_more": false
  },
  "meta": {
    "query_time_ms": 23
  }
}
```

**Implementation:**

```typescript
// Supabase direct query (no Edge Function needed)
// Parse query parameters
const limit = Math.min(parseInt(params.limit) || 100, 1000);  // max 1000
const offset = parseInt(params.offset) || 0;
const riskLevels = params.risk_level?.split(',') || [];

let query = supabase
  .from('decisions')
  .select('*', { count: 'exact' });

// Apply filters
if (riskLevels.length > 0) {
  query = query.in('risk_level', riskLevels);
}
if (params.status) {
  const statuses = params.status.split(',').map(s => s.trim());
  query = query.in('status', statuses);
}

// Apply sorting
const [sortField, sortOrder] = (params.sort || 'created_at.desc').split('.');
query = query.order(sortField, { ascending: sortOrder === 'asc' });

// Apply pagination
query = query.range(offset, offset + limit - 1);

const { data, error, count } = await query;
```

**Performance Target:** < 500ms

---

#### `GET /api/decisions/:id`

**Purpose:** Get a single decision by ID

**Request:**

```typescript
GET /api/decisions/123e4567-e89b-12d3-a456-426614174000
```

**Response:**

```typescript
// 200 OK
{
  "data": Decision
}

// 404 Not Found
{
  "error": {
    "code": "DECISION_NOT_FOUND",
    "message": "Decision with ID '123e4567...' not found",
    "status": 404
  }
}
```

**Implementation:**

```typescript
// Supabase direct query
const { data, error } = await supabase
  .from('decisions')
  .select('*')
  .eq('id', decisionId)
  .single();
```

**Performance Target:** < 100ms

---

#### `POST /api/decisions` (Phase 2)

**Purpose:** Manually create a decision

**Status:** ⏭️ DEFERRED to Phase 2 (Phase 1 is discovery-only)

---

#### `PATCH /api/decisions/:id` (Phase 2)

**Purpose:** Update a decision

**Status:** ⏭️ DEFERRED to Phase 2 (Phase 1 is read-only)

---

#### `DELETE /api/decisions/:id` (Phase 2)

**Purpose:** Delete a decision

**Status:** ⏭️ DEFERRED to Phase 2 (Phase 1 is read-only)

---

### 2.2 Discovery API

#### `POST /api/discovery/scan`

**Purpose:** Start a new discovery job

**Request:**

```typescript
POST /api/discovery/scan

// Request Body
interface DiscoveryScanRequest {
  source: {
    type: 'github' | 'gitlab' | 'upload' | 'local';
    identifier: string;  // repo URL, file path, etc.
    options?: {
      branch?: string;
      path?: string;     // subdirectory to scan
      token?: string;    // API token for private repos
    };
  };
  frameworks?: ('langchain' | 'openai' | 'anthropic')[];  // default: auto-detect
  options?: {
    includeDeprecated?: boolean;  // default: false
    maxDecisions?: number;        // default: 10000
  };
}

// Example
{
  "source": {
    "type": "github",
    "identifier": "my-org/my-ai-app",
    "options": {
      "branch": "main",
      "token": "ghp_xxxxx"
    }
  },
  "frameworks": ["langchain", "openai"]
}
```

**Response:**

```typescript
// 202 Accepted (job started, async)
{
  "data": {
    "job_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "status": "pending",
    "created_at": "2026-01-07T10:30:00Z"
  }
}

// 400 Bad Request
{
  "error": {
    "code": "INVALID_SOURCE",
    "message": "GitHub repository 'my-org/invalid-repo' not found",
    "status": 400
  }
}
```

**Implementation:**

```typescript
// Supabase Edge Function: discovery-scan
export async function handler(req: Request): Promise<Response> {
  const body = await req.json();
  
  // Create discovery job record
  const { data: job, error } = await supabase
    .from('discovery_jobs')
    .insert({
      source_type: body.source.type,
      source_identifier: body.source.identifier,
      status: 'pending'
    })
    .select()
    .single();
  
  // Start async worker (fire-and-forget)
  startDiscoveryWorker(job.id, body);
  
  // Return job ID immediately
  return new Response(JSON.stringify({
    data: {
      job_id: job.id,
      status: 'pending',
      created_at: job.created_at
    }
  }), {
    status: 202,
    headers: { 'Content-Type': 'application/json' }
  });
}
```

**Performance Target:** < 2s (to create job and return)

---

#### `GET /api/discovery/jobs/:id`

**Purpose:** Get discovery job status

**Request:**

```typescript
GET /api/discovery/jobs/a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

**Response:**

```typescript
// 200 OK (job running)
{
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "source_type": "github",
    "source_identifier": "my-org/my-ai-app",
    "status": "running",
    "progress": 45,  // 0-100
    "decisions_discovered": 23,
    "started_at": "2026-01-07T10:30:05Z",
    "completed_at": null,
    "error_message": null,
    "created_at": "2026-01-07T10:30:00Z"
  }
}

// 200 OK (job complete)
{
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "source_type": "github",
    "source_identifier": "my-org/my-ai-app",
    "status": "complete",
    "progress": 100,
    "decisions_discovered": 47,
    "started_at": "2026-01-07T10:30:05Z",
    "completed_at": "2026-01-07T10:52:30Z",
    "error_message": null,
    "created_at": "2026-01-07T10:30:00Z"
  }
}

// 200 OK (job failed)
{
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "status": "failed",
    "error_message": "GitHub API rate limit exceeded. Retry in 30 minutes."
  }
}
```

**Implementation:**

```typescript
// Supabase direct query
const { data, error } = await supabase
  .from('discovery_jobs')
  .select('*')
  .eq('id', jobId)
  .single();
```

**Performance Target:** < 100ms

---

#### `GET /api/discovery/jobs`

**Purpose:** List all discovery jobs

**Request:**

```typescript
GET /api/discovery/jobs?
  status=running,complete&
  limit=50&
  offset=0
```

**Response:**

```typescript
// 200 OK
{
  "data": DiscoveryJob[],
  "pagination": {
    "total": 15,
    "limit": 50,
    "offset": 0,
    "has_more": false
  }
}
```

**Performance Target:** < 200ms

---

### 2.3 Posture API

#### `GET /api/posture/overview`

**Purpose:** Get high-level posture summary (for Decision Authority Graph)

**Request:**

```typescript
GET /api/posture/overview
```

**Response:**

```typescript
// 200 OK
{
  "data": {
    "total_decisions": 247,
    "by_risk": {
      "critical": 5,
      "high": 23,
      "medium": 89,
      "low": 130
    },
    "by_authority": {
      "irreversible": 28,
      "automated": 174,
      "advisory": 45
    },
    "by_governance": {
      "defined": 67,
      "missing": 42,
      "unknown": 138
    },
    "governance_gaps": 42,  // total decisions with missing governance
    "governance_gaps_by_risk": {  // governance gaps broken down by risk level
      "critical": 2,
      "high": 8,
      "medium": 15,
      "low": 17
    },
    "high_risk_count": 28,  // high + critical
    "calculated_at": "2026-01-07T10:30:00Z"
  }
}
```

**Implementation:**

```typescript
// Supabase Edge Function: posture-overview
// (Or direct query with aggregation)

const { data, error } = await supabase
  .rpc('get_posture_overview');  // Custom PostgreSQL function
```

**PostgreSQL Function:**

```sql
CREATE OR REPLACE FUNCTION get_posture_overview()
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_decisions', COUNT(*),
    'by_risk', json_build_object(
      'critical', COUNT(*) FILTER (WHERE risk_level = 'critical'),
      'high', COUNT(*) FILTER (WHERE risk_level = 'high'),
      'medium', COUNT(*) FILTER (WHERE risk_level = 'medium'),
      'low', COUNT(*) FILTER (WHERE risk_level = 'low')
    ),
    'by_authority', json_build_object(
      'irreversible', COUNT(*) FILTER (WHERE authority_level = 'irreversible'),
      'automated', COUNT(*) FILTER (WHERE authority_level = 'automated'),
      'advisory', COUNT(*) FILTER (WHERE authority_level = 'advisory')
    ),
    'by_governance', json_build_object(
      'defined', COUNT(*) FILTER (WHERE governance_state = 'defined'),
      'missing', COUNT(*) FILTER (WHERE governance_state = 'missing'),
      'unknown', COUNT(*) FILTER (WHERE governance_state = 'unknown')
    ),
    'governance_gaps', COUNT(*) FILTER (WHERE governance_state = 'missing'),
    'governance_gaps_by_risk', json_build_object(
      'critical', COUNT(*) FILTER (WHERE governance_state = 'missing' AND risk_level = 'critical'),
      'high', COUNT(*) FILTER (WHERE governance_state = 'missing' AND risk_level = 'high'),
      'medium', COUNT(*) FILTER (WHERE governance_state = 'missing' AND risk_level = 'medium'),
      'low', COUNT(*) FILTER (WHERE governance_state = 'missing' AND risk_level = 'low')
    ),
    'high_risk_count', COUNT(*) FILTER (WHERE risk_level IN ('high', 'critical')),
    'calculated_at', NOW()
  )
  INTO result
  FROM decisions
  WHERE status = 'production';
  
  RETURN result;
END;
$$ LANGUAGE plpgsql;
```

**Performance Target:** < 200ms

---

#### `GET /api/posture/high-risk-paths`

**Purpose:** Get filtered list of high-risk decisions (Phase 1 scope)

**Request:**

```typescript
GET /api/posture/high-risk-paths?
  min_risk=high&
  governance_state=missing
```

**Response:**

```typescript
// 200 OK
{
  "data": Decision[],  // Filtered high-risk decisions
  "meta": {
    "total_count": 23,
    "filters_applied": {
      "min_risk": "high",
      "governance_state": "missing"
    }
  }
}
```

**Implementation:**

```typescript
// Supabase direct query
const { data, error } = await supabase
  .from('decisions')
  .select('*')
  .in('risk_level', ['high', 'critical'])
  .eq('governance_state', 'missing')
  .eq('status', 'production')
  .order('risk_level', { ascending: false });
```

**Performance Target:** < 200ms

---

### 2.4 Export API

#### `POST /api/export/pdf`

**Purpose:** Generate PDF export of Decision Authority overview

**Request:**

```typescript
POST /api/export/pdf

// Request Body (optional filters)
interface ExportPDFRequest {
  filters?: {
    risk_level?: RiskLevel[];
    authority_level?: AuthorityLevel[];
    governance_state?: GovernanceState[];
  };
  options?: {
    include_details?: boolean;  // default: false (summary only)
  };
}

// Example
{
  "filters": {
    "risk_level": ["high", "critical"]
  },
  "options": {
    "include_details": true
  }
}
```

**Response:**

```typescript
// 202 Accepted (PDF generation started)
{
  "data": {
    "export_id": "export_123abc",
    "status": "pending"
  }
}

// Poll GET /api/export/pdf/:export_id for status
```

**Implementation:**

```typescript
// Supabase Edge Function: export-pdf
// Uses async job pattern to avoid timeout

export async function handler(req: Request): Promise<Response> {
  const body = await req.json();
  const exportId = `export_${Date.now()}`;
  
  // Create export job record (tracking table, similar to discovery_jobs)
  const { data: exportJob, error } = await supabase
    .from('export_jobs')
    .insert({
      id: exportId,
      filters: body.filters,
      options: body.options,
      status: 'pending'
    })
    .select()
    .single();
  
  // Start async worker (fire-and-forget)
  startExportWorker(exportId, body);
  
  // Return 202 Accepted immediately
  return new Response(JSON.stringify({
    data: {
      export_id: exportId,
      status: 'pending'
    }
  }), { status: 202 });
}

// Async worker (runs separately)
async function startExportWorker(exportId: string, body: any) {
  try {
    // Update status to running
    await supabase
      .from('export_jobs')
      .update({ status: 'running' })
      .eq('id', exportId);
    
    // Query decisions
    const decisions = await fetchDecisions(body.filters);
    
    // Generate HTML
    const html = renderExportHTML(decisions, body.options);
    
    // Convert to PDF
    const pdf = await htmlToPDF(html);
    
    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from('exports')
      .upload(`${exportId}.pdf`, pdf);
    
    // Generate signed URL (7-day expiry)
    const { data: urlData } = await supabase.storage
      .from('exports')
      .createSignedUrl(data.path, 604800);  // 7 days
    
    // Update export job with success
    await supabase
      .from('export_jobs')
      .update({
        status: 'complete',
        download_url: urlData.signedUrl,
        completed_at: new Date().toISOString()
      })
      .eq('id', exportId);
      
  } catch (error) {
    // Update export job with error
    await supabase
      .from('export_jobs')
      .update({
        status: 'failed',
        error_message: error.message,
        completed_at: new Date().toISOString()
      })
      .eq('id', exportId);
  }
}
```

**Performance Target:** < 10s for typical export (100-1000 decisions)

---

#### `GET /api/export/pdf/:export_id`

**Purpose:** Get PDF export status/download URL

**Request:**

```typescript
GET /api/export/pdf/export_123abc
```

**Response:**

```typescript
// 200 OK (ready)
{
  "data": {
    "export_id": "export_123abc",
    "status": "complete",
    "download_url": "https://supabase.co/storage/v1/object/sign/exports/export_123abc.pdf?token=...",
    "expires_at": "2026-01-14T10:30:00Z"
  }
}

// 200 OK (pending)
{
  "data": {
    "export_id": "export_123abc",
    "status": "pending"
  }
}
```

**Performance Target:** < 100ms

---

## 3. GraphQL API (Optional Enhancement)

### 3.1 GraphQL Schema

**Purpose:** Complex queries for Decision Authority Graph with nested data

**Status:** 🟡 OPTIONAL for Phase 1 (REST is sufficient)

**If implemented:**

```graphql
type Query {
  # Get decisions with filtering
  decisions(
    filters: DecisionFilters
    pagination: PaginationInput
    sort: SortInput
  ): DecisionsConnection!
  
  # Get single decision
  decision(id: ID!): Decision
  
  # Get posture overview
  postureOverview: PostureOverview!
  
  # Get high-risk paths (Decision Authority Graph)
  highRiskPaths(filters: DecisionFilters): [Decision!]!
}

type Decision {
  id: ID!
  name: String!
  description: String
  workflow: String!
  decisionType: DecisionType!
  authorityLevel: AuthorityLevel!
  dataClasses: [DataClass!]!
  toolsInvoked: [String!]!
  owner: String
  governanceState: GovernanceState!
  riskLevel: RiskLevel!
  status: DecisionStatus!
  lastReviewedAt: DateTime
  createdAt: DateTime!
  updatedAt: DateTime!
}

type PostureOverview {
  totalDecisions: Int!
  byRisk: RiskBreakdown!
  byAuthority: AuthorityBreakdown!
  byGovernance: GovernanceBreakdown!
  governanceGaps: Int!
  highRiskCount: Int!
  calculatedAt: DateTime!
}

type RiskBreakdown {
  critical: Int!
  high: Int!
  medium: Int!
  low: Int!
}

# ... other types

enum DecisionType {
  APPROVE
  DENY
  MODIFY
  TRIGGER
  RECOMMEND
}

enum AuthorityLevel {
  ADVISORY
  AUTOMATED
  IRREVERSIBLE
}

enum RiskLevel {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}

# ... other enums
```

**Decision:** REST is sufficient for Phase 1. Defer GraphQL to Phase 2 if needed.

---

## 4. Error Handling

### 4.1 Error Response Format

**Standard Error Response:**

```typescript
interface APIError {
  error: {
    code: string;           // Machine-readable error code
    message: string;        // Human-readable error message
    status: number;         // HTTP status code
    details?: any;          // Optional additional details
    request_id?: string;    // Optional request ID for tracing
  };
}
```

**Examples:**

```typescript
// 400 Bad Request
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Missing required field: source.identifier",
    "status": 400,
    "details": {
      "field": "source.identifier",
      "expected": "string"
    }
  }
}

// 404 Not Found
{
  "error": {
    "code": "DECISION_NOT_FOUND",
    "message": "Decision with ID '123abc' not found",
    "status": 404
  }
}

// 500 Internal Server Error
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An unexpected error occurred. Please try again.",
    "status": 500,
    "request_id": "req_abc123"
  }
}
```

---

### 4.2 Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `INVALID_REQUEST` | 400 | Invalid request parameters |
| `INVALID_SOURCE` | 400 | Invalid source configuration (repo not found, etc.) |
| `DECISION_NOT_FOUND` | 404 | Decision ID not found |
| `JOB_NOT_FOUND` | 404 | Discovery job ID not found |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `GITHUB_API_ERROR` | 502 | GitHub API returned error |
| `DISCOVERY_TIMEOUT` | 504 | Discovery job timed out |
| `INTERNAL_ERROR` | 500 | Unexpected internal error |

---

### 4.3 Validation Rules

**Request Validation:**

```typescript
// Validation rules (enforce before processing)

interface ValidationRules {
  // Discovery scan
  'POST /api/discovery/scan': {
    source: {
      type: 'github' | 'gitlab' | 'upload' | 'local';  // required
      identifier: string;  // required, min 1 char
    };
    frameworks?: ('langchain' | 'openai' | 'anthropic')[];  // optional
  };
  
  // Query decisions
  'GET /api/decisions': {
    limit?: number;  // optional, min 1, max 1000, default 100
    offset?: number;  // optional, min 0, default 0
    risk_level?: ('low' | 'medium' | 'high' | 'critical')[];  // optional
    // ... other filters
  };
}
```

**Implementation:**

```typescript
// Example validation middleware

async function validateRequest(req: Request, schema: ValidationSchema) {
  const body = await req.json();
  
  const result = schema.parse(body);  // Using Zod or similar
  
  if (!result.success) {
    return new Response(JSON.stringify({
      error: {
        code: 'INVALID_REQUEST',
        message: result.error.message,
        status: 400,
        details: result.error.issues
      }
    }), { status: 400 });
  }
  
  return result.data;
}
```

---

## 5. Authentication & Rate Limiting

### 5.1 Authentication (Phase 2)

**Phase 1:** No authentication (single-tenant, private deployment)

**Phase 2:** Supabase Auth (JWT tokens)

```typescript
// Phase 2: Add Authorization header
headers: {
  'Authorization': 'Bearer <jwt_token>'
}
```

---

### 5.2 Rate Limiting (Phase 2)

**Phase 1:** No rate limiting (single user)

**Phase 2:** Implement rate limits

| Endpoint | Rate Limit |
|----------|------------|
| `GET /api/decisions` | 100 req/min |
| `POST /api/discovery/scan` | 10 req/hour |
| `POST /api/export/pdf` | 20 req/hour |

---

## 6. API Client (TypeScript)

### 6.1 Supabase Client

**For simple queries (direct PostgreSQL access):**

```typescript
// api-client.ts

import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

export const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Query decisions
export async function getDecisions(filters?: DecisionFilters) {
  let query = supabase
    .from('decisions')
    .select('*', { count: 'exact' });
  
  if (filters?.risk_level) {
    query = query.in('risk_level', filters.risk_level);
  }
  
  if (filters?.authority_level) {
    query = query.in('authority_level', filters.authority_level);
  }
  
  const { data, error, count } = await query;
  
  if (error) throw error;
  
  return { data, count };
}

// Get single decision
export async function getDecision(id: string) {
  const { data, error } = await supabase
    .from('decisions')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw error;
  
  return data;
}
```

---

### 6.2 Edge Functions Client

**For complex operations:**

```typescript
// discovery-client.ts

export async function startDiscoveryScan(request: DiscoveryScanRequest) {
  const response = await fetch('/api/discovery/scan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request)
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new APIError(error);
  }
  
  return await response.json();
}

export async function getDiscoveryJob(jobId: string) {
  const response = await fetch(`/api/discovery/jobs/${jobId}`);
  
  if (!response.ok) {
    const error = await response.json();
    throw new APIError(error);
  }
  
  return await response.json();
}

// Poll job status until complete
export async function pollDiscoveryJob(
  jobId: string,
  options?: { interval?: number; timeout?: number }
): Promise<DiscoveryJob> {
  const interval = options?.interval || 2000;  // 2 seconds
  const timeout = options?.timeout || 1800000; // 30 minutes
  const startTime = Date.now();
  
  while (true) {
    const result = await getDiscoveryJob(jobId);
    const job = result.data;
    
    if (job.status === 'complete' || job.status === 'failed') {
      return job;
    }
    
    if (Date.now() - startTime > timeout) {
      throw new Error('Discovery job polling timeout');
    }
    
    await sleep(interval);
  }
}
```

---

## 7. API Documentation

### 7.1 OpenAPI Specification (Optional)

**Generate OpenAPI spec for REST API:**

```yaml
openapi: 3.0.0
info:
  title: Sentry API
  version: 1.0.0
  description: AI Decision Authority Mapping Platform
paths:
  /api/decisions:
    get:
      summary: List decisions
      parameters:
        - name: risk_level
          in: query
          schema:
            type: array
            items:
              type: string
              enum: [low, medium, high, critical]
      responses:
        '200':
          description: Successful response
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/DecisionsResponse'
  # ... other endpoints
```

---

## 8. Performance Targets

| Endpoint | Target | Notes |
|----------|--------|-------|
| `GET /api/decisions` | < 500ms | With indexes |
| `GET /api/decisions/:id` | < 100ms | Single row lookup |
| `POST /api/discovery/scan` | < 2s | Job creation only |
| `GET /api/discovery/jobs/:id` | < 100ms | Single row lookup |
| `GET /api/posture/overview` | < 200ms | Aggregation query |
| `POST /api/export/pdf` | < 10s | PDF generation |

---

## 9. Testing Strategy

### 9.1 Integration Tests

```typescript
describe('Decisions API', () => {
  it('should list decisions with filters', async () => {
    const response = await fetch('/api/decisions?risk_level=high,critical');
    expect(response.status).toBe(200);
    
    const data = await response.json();
    expect(data.data).toBeArray();
    expect(data.pagination).toBeDefined();
  });
  
  it('should get single decision', async () => {
    const response = await fetch('/api/decisions/123abc');
    expect(response.status).toBe(200);
    
    const data = await response.json();
    expect(data.data.id).toBe('123abc');
  });
  
  it('should return 404 for non-existent decision', async () => {
    const response = await fetch('/api/decisions/invalid');
    expect(response.status).toBe(404);
    
    const data = await response.json();
    expect(data.error.code).toBe('DECISION_NOT_FOUND');
  });
});
```

---

## Summary

### Completed:
- ✅ REST API endpoints designed (Decisions, Discovery, Posture, Export)
- ✅ Request/response schemas defined
- ✅ Error handling specified
- ✅ Validation rules documented
- ✅ TypeScript client examples provided
- ✅ Performance targets set

### Next:
- GraphQL schema (optional)
- Session 2 summary

---

**Status:** 🟢 API Surface Design Complete

---

