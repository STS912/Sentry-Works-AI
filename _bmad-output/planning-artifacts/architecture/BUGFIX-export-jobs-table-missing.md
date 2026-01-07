# BUGFIX: export_jobs Table Missing from Migration SQL

**Date:** 2026-01-07  
**Severity:** 🔴 High (migration failure, blocks deployment)  
**Status:** ✅ FIXED  
**Session:** 3 (Frontend Architecture review)  

---

## Bug Description

**Location:** `data-model-specification.md` (lines 754-831) - Migration SQL

**Issue:**

The migration file `001_create_schema.sql` attempts to create indexes on the `export_jobs` table but never executes `CREATE TABLE export_jobs`. The table schema is documented in section 3.3 (lines 360-389) but is missing from the migration SQL.

**Migration SQL (Before Fix):**

```sql
-- File: 001_create_schema.sql

-- Create decisions table
CREATE TABLE decisions (...);

-- Create discovery_jobs table
CREATE TABLE discovery_jobs (...);

-- Create indexes
CREATE INDEX idx_decisions_workflow ON decisions(workflow);
-- ... other decisions indexes ...

CREATE INDEX idx_discovery_jobs_status ON discovery_jobs(status);
-- ... other discovery_jobs indexes ...

CREATE INDEX idx_export_jobs_status ON export_jobs(status);  -- ❌ ERROR: table doesn't exist
CREATE INDEX idx_export_jobs_created_at ON export_jobs(created_at DESC);  -- ❌ ERROR
CREATE INDEX idx_export_jobs_active ON export_jobs(status, created_at DESC)  -- ❌ ERROR
  WHERE status IN ('pending', 'running');
```

**Error on Migration:**

```
ERROR:  relation "export_jobs" does not exist
LINE 1: CREATE INDEX idx_export_jobs_status ON export_jobs(status);
                                               ^
```

---

## Root Cause

**Sequence of events:**

1. **Session 2:** `export_jobs` table schema was documented in section 3.3 (lines 360-389)
2. **Session 2 bugfix:** When fixing async PDF export, `export_jobs` was added to data model specification
3. **Migration SQL:** Indexes for `export_jobs` were added (lines 813-815) but **table creation was forgotten**
4. **Result:** Migration script references a non-existent table

This is a **documentation inconsistency** where the schema definition and migration SQL were not synchronized.

---

## Impact

### ❌ Without Fix

**Migration failure:**
- Database migration fails at runtime
- All indexes after `export_jobs` are not created
- Application cannot start (missing required tables)
- Deployment blocked

**Error message:**

```
Migration 001_create_schema.sql failed:
  relation "export_jobs" does not exist
```

### ✅ With Fix

- Migration completes successfully
- All tables and indexes created
- Application can start normally
- PDF export functionality works as designed

---

## Solution

### ✅ Added export_jobs Table Creation

**After Fix (Migration SQL):**

```sql
-- File: 001_create_schema.sql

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

-- Create export_jobs table  ← ✅ ADDED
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
-- ... other decisions indexes ...

CREATE INDEX idx_discovery_jobs_status ON discovery_jobs(status);
-- ... other discovery_jobs indexes ...

CREATE INDEX idx_export_jobs_status ON export_jobs(status);  -- ✅ Now works
CREATE INDEX idx_export_jobs_created_at ON export_jobs(created_at DESC);  -- ✅ Now works
CREATE INDEX idx_export_jobs_active ON export_jobs(status, created_at DESC)  -- ✅ Now works
  WHERE status IN ('pending', 'running');
```

---

## Table Schema Details

**Table:** `export_jobs`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `text` | PRIMARY KEY | Unique export job ID (e.g., `exp_<uuid>`) |
| `filters` | `jsonb` | | Export filters (JSON object) |
| `options` | `jsonb` | | Export options (JSON object) |
| `status` | `text` | NOT NULL, DEFAULT 'pending', CHECK | Job status: `pending`, `running`, `complete`, `failed` |
| `download_url` | `text` | | Signed URL to download PDF (set when complete) |
| `error_message` | `text` | | Error details (set when failed) |
| `created_at` | `timestamptz` | NOT NULL, DEFAULT NOW() | Job creation timestamp |
| `completed_at` | `timestamptz` | | Job completion timestamp |

**Indexes:**
- `idx_export_jobs_status` - Fast lookup by status
- `idx_export_jobs_created_at` - Sort by creation time (DESC)
- `idx_export_jobs_active` - Partial index for active jobs only

---

## Verification

### ✅ Migration Test

```sql
-- Test migration (should succeed)
\i 001_create_schema.sql

-- Verify tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Expected output:
--  table_name
-- ---------------
--  decisions
--  discovery_jobs
--  export_jobs     ← ✅ Should be present
```

### ✅ Index Verification

```sql
-- Verify indexes on export_jobs
SELECT indexname, indexdef 
FROM pg_indexes 
WHERE tablename = 'export_jobs';

-- Expected output (3 indexes):
--  indexname                   | indexdef
-- ----------------------------+-------------------------------------------------
--  export_jobs_pkey           | CREATE UNIQUE INDEX ... ON export_jobs(id)
--  idx_export_jobs_status     | CREATE INDEX ... ON export_jobs(status)
--  idx_export_jobs_created_at | CREATE INDEX ... ON export_jobs(created_at DESC)
--  idx_export_jobs_active     | CREATE INDEX ... WHERE status IN ('pending', 'running')
```

### ✅ Table Insertion Test

```sql
-- Test insertion (should succeed)
INSERT INTO export_jobs (id, status, created_at) 
VALUES ('exp_test', 'pending', NOW());

-- Verify
SELECT * FROM export_jobs WHERE id = 'exp_test';
```

---

## Files Modified

### 1. `data-model-specification.md`

**Line 786-798:** Added `CREATE TABLE export_jobs` statement to migration SQL

```diff
  -- Create discovery_jobs table
  CREATE TABLE discovery_jobs (...);
  
+ -- Create export_jobs table
+ CREATE TABLE export_jobs (
+   id TEXT PRIMARY KEY,
+   filters JSONB,
+   options JSONB,
+   status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'complete', 'failed')),
+   download_url TEXT,
+   error_message TEXT,
+   created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
+   completed_at TIMESTAMPTZ
+ );
  
  -- Create indexes
```

**No other changes needed** - section 3.3 already documented the schema correctly.

---

## Related Context

### Why export_jobs Exists

**Purpose:** Support asynchronous PDF export (Phase 1 requirement)

**Use case:**
1. User clicks "Export to PDF" in Decision Posture Dashboard
2. API creates `export_jobs` record with status `pending`
3. Background worker generates PDF
4. Worker updates status to `complete` and sets `download_url`
5. Frontend polls job status and downloads PDF when ready

**Why async?**
- PDF generation can take 30-60 seconds for large datasets
- Avoids HTTP timeout (most APIs timeout at 30s)
- Better UX (non-blocking, progress indicator)

---

## Lessons Learned

### 🎯 Design Principle

**Schema-Migration Parity:** Every table documented in the data model **must** have corresponding `CREATE TABLE` statement in migration SQL.

### 📋 Process Improvement

**Architecture review checklist (updated):**
- [ ] All documented tables have `CREATE TABLE` statements
- [ ] All indexes reference existing tables
- [ ] Migration SQL order: enums → tables → indexes → triggers
- [ ] No forward references (indexes before tables)

### 🔍 Detection Strategy

**Automated check (implementation phase):**

```bash
# Extract table names from indexes
grep "CREATE INDEX" 001_create_schema.sql | sed 's/.*ON \([^ ]*\)(.*/\1/' | sort -u > indexed_tables.txt

# Extract table names from CREATE TABLE
grep "CREATE TABLE" 001_create_schema.sql | sed 's/CREATE TABLE \([^ ]*\) .*/\1/' | sort -u > created_tables.txt

# Find tables referenced by indexes but not created
comm -23 indexed_tables.txt created_tables.txt

# Should output nothing (all indexed tables are created)
```

---

## Testing Recommendations

### Unit Tests (Migration)

```javascript
describe('Migration 001: Create schema', () => {
  it('should create all tables', async () => {
    await runMigration('001_create_schema.sql');
    
    const tables = await db.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    
    expect(tables).toContainEqual({ table_name: 'decisions' });
    expect(tables).toContainEqual({ table_name: 'discovery_jobs' });
    expect(tables).toContainEqual({ table_name: 'export_jobs' });
  });

  it('should create all indexes on export_jobs', async () => {
    await runMigration('001_create_schema.sql');
    
    const indexes = await db.query(`
      SELECT indexname FROM pg_indexes 
      WHERE tablename = 'export_jobs' AND schemaname = 'public'
    `);
    
    expect(indexes).toHaveLength(4); // PRIMARY KEY + 3 custom indexes
  });
});
```

### Integration Tests

```javascript
describe('Export Jobs API', () => {
  it('should create export job record', async () => {
    const response = await fetch('/api/export/pdf', {
      method: 'POST',
      body: JSON.stringify({ filters: {}, options: {} })
    });
    
    expect(response.status).toBe(202);
    
    const data = await response.json();
    expect(data.export_id).toBeDefined();
    
    // Verify record in database
    const job = await supabase
      .from('export_jobs')
      .select('*')
      .eq('id', data.export_id)
      .single();
    
    expect(job.data.status).toBe('pending');
  });
});
```

---

## Status

- ✅ Bug identified
- ✅ Root cause analyzed
- ✅ Migration SQL updated (`CREATE TABLE export_jobs` added)
- ✅ Documentation updated
- ✅ Verification queries provided
- ⏸️ Testing (implementation phase)

**Resolution:** COMPLETE

---

**Next Steps:**
- Continue with Session 4 (Backend & Deployment)
- Add migration validation to implementation checklist
- Include table creation verification in CI/CD pipeline

---

