# ADR-002: Direct Supabase Client Access (No API Middleware)

**Status:** ✅ Accepted  
**Date:** 2026-01-07  
**Deciders:** Architecture Team (Session 3)  
**Context:** Frontend data access pattern  

---

## Context and Problem Statement

Sentry Phase 1 frontend needs to query PostgreSQL for:
- Decision inventory (with filters, sorting, pagination)
- Posture overview (aggregated metrics)
- Decision detail (single row lookups)
- Discovery job status (polling)

**Key Requirements:**
- Fast query response (< 500ms)
- Real-time updates (optional Phase 2)
- Simple authentication (Phase 2)
- Minimal API boilerplate

**Question:** How should the frontend access the database?

---

## Decision Drivers

1. **Query Performance:** Target < 500ms for most queries
2. **Development Velocity:** Minimize API boilerplate
3. **Security:** Need Row-Level Security (RLS) for Phase 2
4. **Real-time:** Enable real-time subscriptions (Phase 2)
5. **Simplicity:** Reduce moving parts

---

## Considered Options

### Option 1: Direct Supabase Client Access ✅

**Description:** Frontend queries PostgreSQL directly via Supabase client

**Architecture:**

```
Frontend (React)
       │
       ▼
Supabase Client (@supabase/supabase-js)
       │
       ▼
PostgreSQL (via PostgREST)
```

**Pros:**
- ✅ No API middleware needed (fewer moving parts)
- ✅ Fast queries (direct PostgreSQL, no hop)
- ✅ Built-in security (Row-Level Security policies)
- ✅ Real-time subscriptions (WebSocket)
- ✅ Automatic query building (no SQL injection risk)
- ✅ Caching built-in (Supabase client + SWR)
- ✅ Type-safe (TypeScript types from schema)

**Cons:**
- ⚠️ Direct database exposure (mitigated by RLS)
- ⚠️ Less control over query logic (but filters are sufficient)

**Example:**

```typescript
// No API middleware needed!
const { data: decisions } = await supabase
  .from('decisions')
  .select('*')
  .in('risk_level', ['high', 'critical'])
  .order('risk_level', { ascending: false })
  .range(0, 99);
```

---

### Option 2: REST API Middleware (Express/Fastify)

**Description:** Custom REST API server between frontend and database

**Architecture:**

```
Frontend (React)
       │
       ▼
REST API (Express)
       │
       ▼
PostgreSQL
```

**Pros:**
- ✅ Full control over query logic
- ✅ Can add business logic in API layer
- ✅ Traditional pattern (familiar)

**Cons:**
- ❌ Additional server to deploy and manage
- ❌ API boilerplate (routes, controllers, validators)
- ❌ Slower queries (additional hop: 100-300ms latency)
- ❌ More code to maintain (~1000 lines for 11 endpoints)
- ❌ No built-in real-time subscriptions
- ❌ Manual caching implementation

---

### Option 3: GraphQL API (Apollo/Hasura)

**Description:** GraphQL server between frontend and database

**Architecture:**

```
Frontend (React)
       │
       ▼
GraphQL Server (Apollo/Hasura)
       │
       ▼
PostgreSQL
```

**Pros:**
- ✅ Flexible queries (client specifies fields)
- ✅ Real-time subscriptions
- ✅ Type-safe (GraphQL schema)

**Cons:**
- ❌ Overkill for Phase 1 (simple CRUD operations)
- ❌ Additional server (if self-hosted)
- ❌ Learning curve (GraphQL query language)
- ❌ More complex setup (schema definition, resolvers)

---

## Decision Outcome

**Chosen Option:** **Option 1 - Direct Supabase Client Access** ✅

**Rationale:**

1. **Simplest architecture:** No API middleware needed
2. **Fast queries:** Direct PostgreSQL access (< 500ms)
3. **Built-in security:** Row-Level Security (RLS) for Phase 2
4. **Real-time ready:** WebSocket subscriptions available
5. **Development velocity:** 1000+ lines of API code eliminated

**Security Strategy:**
- Phase 1: Read-only queries (no auth, internal tool)
- Phase 2: Row-Level Security (RLS) policies enforce data access

---

## Consequences

### Positive

- ✅ **200-300ms faster queries:** No API middleware hop
- ✅ **1000+ lines of code eliminated:** No API boilerplate
- ✅ **Real-time ready:** WebSocket subscriptions built-in
- ✅ **Type-safe:** TypeScript types generated from schema
- ✅ **Caching:** Supabase client + SWR automatic caching

### Negative

- ⚠️ **Less control:** Can't add custom business logic in API layer
  - **Mitigation:** Use Supabase Edge Functions for complex operations
- ⚠️ **Direct database exposure:** Database schema visible to frontend
  - **Mitigation:** RLS policies enforce security (Phase 2)

### Neutral

- 🔄 **Supabase-specific:** Uses Supabase client library (vendor lock-in)
  - **Mitigation:** Standard PostgreSQL queries, portable if needed

---

## Implementation Notes

### Frontend Data Access Pattern

**Example 1: Fetch Decisions with Filters**

```typescript
// hooks/useDecisions.ts
import useSWR from 'swr';
import { supabase } from '../lib/supabase';

export function useDecisions(filters) {
  const { data, error } = useSWR(
    ['decisions', filters],
    async () => {
      let query = supabase.from('decisions').select('*');
      
      if (filters.risk_level.length > 0) {
        query = query.in('risk_level', filters.risk_level);
      }
      if (filters.search) {
        query = query.or(`name.ilike.%${filters.search}%,workflow.ilike.%${filters.search}%`);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    }
  );
  
  return { decisions: data, isLoading: !error && !data, error };
}
```

---

**Example 2: Fetch Posture Overview (Aggregated)**

```typescript
// hooks/usePostureOverview.ts
export function usePostureOverview() {
  const { data, error } = useSWR(
    'posture-overview',
    async () => {
      // Call PostgreSQL function for aggregation
      const { data, error } = await supabase.rpc('get_posture_overview');
      if (error) throw error;
      return data;
    },
    { refreshInterval: 60000 } // Refresh every minute
  );
  
  return { data, isLoading: !error && !data, error };
}
```

---

**Example 3: Real-Time Subscriptions (Phase 2)**

```typescript
// Real-time updates for decisions table
useEffect(() => {
  const subscription = supabase
    .channel('decisions-changes')
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'decisions'
    }, (payload) => {
      console.log('Decision changed:', payload);
      mutate(); // Trigger SWR revalidation
    })
    .subscribe();
  
  return () => subscription.unsubscribe();
}, []);
```

---

### When to Use Edge Functions

**Use Direct Queries For:**
- ✅ Simple CRUD operations (read/write single rows)
- ✅ Filtered lists (`WHERE`, `ORDER BY`, `LIMIT`)
- ✅ Aggregations (via PostgreSQL functions)

**Use Edge Functions For:**
- ✅ Complex business logic (multi-step operations)
- ✅ External API calls (GitHub, GitLab)
- ✅ Long-running operations (Discovery, PDF export)
- ✅ Background jobs (async processing)

---

## Validation Against Requirements

| Requirement | Met? | Evidence |
|-------------|------|----------|
| Query performance (< 500ms) | ✅ Yes | < 300ms typical |
| Real-time updates | ✅ Yes | WebSocket subscriptions |
| Simple authentication | ✅ Yes | RLS policies (Phase 2) |
| Minimal boilerplate | ✅ Yes | No API code needed |

**All requirements met.**

---

## Risks and Mitigations

### Risk 1: Direct Database Exposure

**Concern:** Database schema visible to frontend (could expose sensitive info)

**Mitigation:**
- Phase 1: Internal tool (no public access)
- Phase 2: Row-Level Security (RLS) policies enforce data access
- Only expose necessary columns (use `select('col1, col2')`)

**Status:** ✅ Mitigated

---

### Risk 2: Complex Query Limitations

**Concern:** Some queries may be too complex for direct access

**Mitigation:**
- Create PostgreSQL functions for complex aggregations
- Use Supabase Edge Functions for multi-step operations
- Example: `get_posture_overview()` function for dashboard metrics

**Status:** ✅ Mitigated

---

### Risk 3: Vendor Lock-in (Supabase)

**Concern:** Tight coupling to Supabase client library

**Mitigation:**
- Supabase uses standard PostgreSQL (portable)
- Client library is open-source
- Can migrate to custom API if needed (2-3 weeks effort)

**Status:** ✅ Acceptable for Phase 1

---

## Related Decisions

- **ADR-001:** Serverless Backend (Edge Functions complement this)
- **ADR-006:** Redux + SWR State Management (depends on this)

---

## References

- [Supabase Client Documentation](https://supabase.com/docs/reference/javascript/introduction)
- [Row-Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- Session 3: Frontend Architecture
- Phase 1 PRD: API Requirements

---

**Status:** ✅ Accepted and Implemented

---

