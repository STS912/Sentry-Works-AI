# Bug Fix: API Implementation Inconsistencies

**Date:** 2026-01-07  
**Issues:** Implementation code doesn't match API specification  
**Status:** ✅ FIXED  
**File:** `api-surface-design.md`

---

## Issue Summary

Two critical bugs were found where the example implementation code didn't match the documented API contract:

1. **Bug 1:** `GET /api/decisions` hardcoded pagination instead of using query parameters
2. **Bug 2:** `POST /api/export/pdf` implementation was synchronous but spec indicated async behavior

---

## Bug 1: Hardcoded Pagination in GET /api/decisions

### Issue Description

The endpoint specification documented `limit` and `offset` as customizable query parameters, but the example implementation hardcoded `.range(0, 99)`, always returning the first 100 results and ignoring the actual query parameters.

**Impact:** Pagination was broken - clients couldn't request different offsets or custom limits.

---

### Original Code (INCORRECT) - Line 156-162

```typescript
// Supabase direct query (no Edge Function needed)
const { data, error, count } = await supabase
  .from('decisions')
  .select('*', { count: 'exact' })
  .in('risk_level', ['high', 'critical'])  // Hardcoded filters
  .eq('status', 'production')              // Hardcoded filters
  .order('risk_level', { ascending: false })
  .range(0, 99);  // ❌ Hardcoded range - ignores query params!
```

**Problems:**
- ❌ Hardcoded `range(0, 99)` - ignores `limit` and `offset` query params
- ❌ Hardcoded filters - ignores other query params
- ❌ Hardcoded sort - ignores `sort` query param
- ❌ Not a reusable implementation example

---

### Fixed Code (CORRECT)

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
  query = query.eq('status', params.status);
}

// Apply sorting
const [sortField, sortOrder] = (params.sort || 'created_at.desc').split('.');
query = query.order(sortField, { ascending: sortOrder === 'asc' });

// Apply pagination
query = query.range(offset, offset + limit - 1);

const { data, error, count } = await query;
```

**Improvements:**
- ✅ Respects `limit` query parameter (default 100, max 1000)
- ✅ Respects `offset` query parameter (default 0)
- ✅ Respects `risk_level` filter (comma-separated)
- ✅ Respects `status` filter
- ✅ Respects `sort` parameter (field.order format)
- ✅ Properly calculates range: `range(offset, offset + limit - 1)`

---

### Example Usage

```typescript
// Get first 100 decisions (default)
GET /api/decisions
// Implementation: .range(0, 99)

// Get next 100 decisions (pagination)
GET /api/decisions?offset=100&limit=100
// Implementation: .range(100, 199)

// Get 50 high-risk decisions
GET /api/decisions?risk_level=high,critical&limit=50
// Implementation: .in('risk_level', ['high', 'critical']).range(0, 49)

// Get decisions sorted by risk level descending
GET /api/decisions?sort=risk_level.desc
// Implementation: .order('risk_level', { ascending: false })
```

---

## Bug 2: Synchronous Export Instead of Async

### Issue Description

The API specification indicated async behavior:
- Response: `202 Accepted` (not `200 OK`)
- Body: `{ export_id, status: "pending" }`
- Client must poll `GET /api/export/pdf/:export_id` for completion

But the implementation was **synchronous**:
- Blocked until PDF generation complete
- Returned `200 OK` with download URL directly
- No polling needed

**Problems:**
- ❌ Violates documented API contract (202 vs 200)
- ❌ No async job tracking
- ❌ Will timeout for large exports (Edge Functions have 300s limit)
- ❌ Poor UX (user waits with no progress indicator)

---

### Original Code (INCORRECT) - Line 636-664

```typescript
export async function handler(req: Request): Promise<Response> {
  const body = await req.json();
  
  // Query decisions
  const decisions = await fetchDecisions(body.filters);
  
  // Generate HTML
  const html = renderExportHTML(decisions, body.options);
  
  // Convert to PDF (BLOCKING - could take 10+ seconds)
  const pdf = await htmlToPDF(html);
  
  // Upload to Supabase Storage
  const { data, error } = await supabase.storage
    .from('exports')
    .upload(`export_${Date.now()}.pdf`, pdf);
  
  // Generate signed URL
  const { data: urlData } = await supabase.storage
    .from('exports')
    .createSignedUrl(data.path, 604800);
  
  // ❌ Returns 200 (should be 202)
  // ❌ Returns download_url immediately (should return export_id + status)
  return new Response(JSON.stringify({
    data: {
      download_url: urlData.signedUrl,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    }
  }), { status: 200 });  // ❌ Should be 202!
}
```

**Problems:**
- ❌ Synchronous execution (blocks HTTP request)
- ❌ Returns `200` instead of `202`
- ❌ Returns `download_url` instead of `export_id + status`
- ❌ No job tracking table
- ❌ No progress updates
- ❌ Will timeout for large exports

---

### Fixed Code (CORRECT)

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
  
  // ✅ Return 202 Accepted immediately (matches spec)
  return new Response(JSON.stringify({
    data: {
      export_id: exportId,
      status: 'pending'
    }
  }), { status: 202 });  // ✅ Correct status code!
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
      .createSignedUrl(data.path, 604800);
    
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

**Improvements:**
- ✅ Returns `202 Accepted` (matches spec)
- ✅ Returns `{ export_id, status: 'pending' }` (matches spec)
- ✅ Async job pattern (avoids timeout)
- ✅ Job tracking in `export_jobs` table
- ✅ Client can poll `GET /api/export/pdf/:export_id` for status
- ✅ Better UX (can show progress)
- ✅ Consistent with discovery job pattern

---

### Client Flow (Corrected)

```typescript
// Step 1: Start export
const response = await fetch('/api/export/pdf', {
  method: 'POST',
  body: JSON.stringify({ filters: { risk_level: ['high'] } })
});

const { data } = await response.json();
// { export_id: 'export_123', status: 'pending' }

// Step 2: Poll for completion
const exportId = data.export_id;
while (true) {
  const statusResponse = await fetch(`/api/export/pdf/${exportId}`);
  const { data: exportData } = await statusResponse.json();
  
  if (exportData.status === 'complete') {
    // Download URL ready!
    window.open(exportData.download_url);
    break;
  } else if (exportData.status === 'failed') {
    alert('Export failed: ' + exportData.error_message);
    break;
  }
  
  // Wait 2 seconds before polling again
  await sleep(2000);
}
```

---

## Additional Required Changes

### Add export_jobs Table

The async export pattern requires a new tracking table:

```sql
-- Add to data-model-specification.md

CREATE TABLE export_jobs (
  id TEXT PRIMARY KEY,  -- 'export_' + timestamp
  filters JSONB,        -- Export filters
  options JSONB,        -- Export options
  status TEXT NOT NULL DEFAULT 'pending' 
    CHECK (status IN ('pending', 'running', 'complete', 'failed')),
  download_url TEXT,    -- Signed URL (set when complete)
  error_message TEXT,   -- Error message (set when failed)
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX idx_export_jobs_status ON export_jobs(status);
CREATE INDEX idx_export_jobs_created_at ON export_jobs(created_at DESC);
```

**Note:** This should be added to the data model specification in Session 2 artifacts.

---

## Impact Assessment

### Bug 1: Pagination
- **Severity:** High (core functionality broken)
- **Impact:** Pagination completely non-functional
- **Fixed:** ✅ Implementation now respects all query parameters

### Bug 2: Async Export
- **Severity:** Medium (API contract violation, future timeout risk)
- **Impact:** 
  - Current: Works for small exports, but wrong status code
  - Future: Will timeout for large exports (> 300s)
- **Fixed:** ✅ Async pattern matches spec, prevents timeouts

---

## Testing Recommendations

### Test Cases for Bug 1

```typescript
describe('GET /api/decisions pagination', () => {
  it('should respect limit parameter', async () => {
    const response = await fetch('/api/decisions?limit=50');
    const { data } = await response.json();
    expect(data.length).toBeLessThanOrEqual(50);
  });
  
  it('should respect offset parameter', async () => {
    const response1 = await fetch('/api/decisions?limit=10&offset=0');
    const response2 = await fetch('/api/decisions?limit=10&offset=10');
    const { data: page1 } = await response1.json();
    const { data: page2 } = await response2.json();
    
    // Ensure different pages
    expect(page1[0].id).not.toBe(page2[0].id);
  });
  
  it('should respect risk_level filter', async () => {
    const response = await fetch('/api/decisions?risk_level=high,critical');
    const { data } = await response.json();
    
    data.forEach(decision => {
      expect(['high', 'critical']).toContain(decision.risk_level);
    });
  });
});
```

### Test Cases for Bug 2

```typescript
describe('POST /api/export/pdf async behavior', () => {
  it('should return 202 Accepted', async () => {
    const response = await fetch('/api/export/pdf', {
      method: 'POST',
      body: JSON.stringify({ filters: {} })
    });
    
    expect(response.status).toBe(202);  // Not 200
  });
  
  it('should return export_id and pending status', async () => {
    const response = await fetch('/api/export/pdf', {
      method: 'POST',
      body: JSON.stringify({ filters: {} })
    });
    
    const { data } = await response.json();
    expect(data.export_id).toBeDefined();
    expect(data.status).toBe('pending');
    expect(data.download_url).toBeUndefined();  // Not returned yet
  });
  
  it('should allow polling for completion', async () => {
    // Start export
    const response = await fetch('/api/export/pdf', {
      method: 'POST',
      body: JSON.stringify({ filters: {} })
    });
    const { data: { export_id } } = await response.json();
    
    // Poll until complete
    let attempts = 0;
    while (attempts < 30) {  // Max 30 attempts (60 seconds)
      const statusResponse = await fetch(`/api/export/pdf/${export_id}`);
      const { data } = await statusResponse.json();
      
      if (data.status === 'complete') {
        expect(data.download_url).toBeDefined();
        return;
      }
      
      await sleep(2000);
      attempts++;
    }
    
    throw new Error('Export did not complete within 60 seconds');
  });
});
```

---

## Files Updated

1. ✅ `api-surface-design.md` - Fixed `GET /api/decisions` implementation (line 155-162)
2. ✅ `api-surface-design.md` - Fixed `POST /api/export/pdf` implementation (line 636-664)
3. ⏸️ `data-model-specification.md` - TODO: Add `export_jobs` table

---

## Conclusion

**Status:** ✅ Bugs fixed  
**Severity:** High (Bug 1), Medium (Bug 2)  
**Impact:** Positive (API now matches specification)  
**Breaking Changes:** None (fixing implementation to match documented contract)  
**Testing Required:** Integration tests for pagination and async export

Both fixes ensure that the implementation code matches the documented API contract, providing a consistent developer experience and preventing future confusion during implementation.

---

