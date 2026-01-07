# BUGFIX: Timestamp Type Inconsistency (TIMESTAMP vs TIMESTAMPTZ)

**Date:** 2026-01-07  
**Severity:** 🟡 Medium (implementation ambiguity, potential timezone bugs)  
**Status:** ✅ FIXED  
**Session:** 4 (Backend Architecture review)  

---

## Bug Description

**Location:**
- `system-architecture.md` (Session 1, lines 253-256) - Uses `TIMESTAMP`
- `data-model-specification.md` (Session 2, lines 214-217) - Uses `TIMESTAMPTZ`

**Issue:**

Session 1 (`system-architecture.md`) specifies timestamp columns using `TIMESTAMP` (without timezone), but Session 2 (`data-model-specification.md`) specifies `TIMESTAMPTZ` (with timezone). This creates **implementation ambiguity**.

**Session 1 (Example Schema):**

```sql
CREATE TABLE decisions (
  -- ...
  last_reviewed_at TIMESTAMP,             -- ❌ No timezone
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),  -- ❌ No timezone
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()   -- ❌ No timezone
);
```

**Session 2 (Canonical Specification):**

```sql
CREATE TABLE decisions (
  -- ...
  last_reviewed_at TIMESTAMPTZ,           -- ✅ With timezone
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),  -- ✅ With timezone
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()   -- ✅ With timezone
);
```

---

## Root Cause

**Inconsistency Between Sessions:**

1. **Session 1** (System Architecture) was written first with `TIMESTAMP`
2. **Session 2** (Data Model Specification) is marked as **canonical** and uses `TIMESTAMPTZ`
3. **Implementers may reference Session 1** and accidentally use `TIMESTAMP`

**Why This is Problematic:**

**`TIMESTAMP` (without timezone):**
- Stores timestamp **without timezone information**
- Interpreted in server's local timezone
- **Problems:**
  - Distributed systems may interpret differently
  - Daylight Saving Time changes cause ambiguity
  - International deployments break (different server timezones)

**`TIMESTAMPTZ` (with timezone):**
- Stores timestamp **with timezone information**
- Always converted to UTC internally
- Returned in client's requested timezone
- **Benefits:**
  - Unambiguous across all systems
  - DST-safe
  - Works for global deployments

---

## Why TIMESTAMPTZ is Correct

### Sentry's Deployment Context

**Architecture:**
- **Frontend:** Vercel (global CDN, 300+ edge locations)
- **Backend:** Supabase (distributed PostgreSQL, multi-region)
- **Users:** Distributed globally (multiple timezones)

**Example Scenario:**

```
User in PST (UTC-8) creates a decision at 10:00 AM PST
→ Stored as: 2026-01-07 10:00:00 (TIMESTAMP)  ❌ Ambiguous
→ Stored as: 2026-01-07 18:00:00+00 (TIMESTAMPTZ)  ✅ Clear

User in EST (UTC-5) views the same decision
→ TIMESTAMP: Interpreted as 10:00 AM EST  ❌ Wrong time!
→ TIMESTAMPTZ: Converted to 1:00 PM EST  ✅ Correct!
```

### PostgreSQL Best Practice

**Official PostgreSQL Documentation:**
> "For timestamp with time zone, the internally stored value is always in UTC (Universal Coordinated Time). An input value that has an explicit time zone specified is converted to UTC using the appropriate offset for that time zone."

**Recommendation:** **Always use `TIMESTAMPTZ` for timestamps** unless you have a specific reason to use `TIMESTAMP`.

---

## Solution

### ✅ Updated Session 1 Schema

**Before Fix:**

```sql
CREATE TABLE decisions (
  -- ...
  last_reviewed_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

**After Fix:**

```sql
CREATE TABLE decisions (
  -- ...
  last_reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Change:** All `TIMESTAMP` → `TIMESTAMPTZ`

---

## Files Modified

### 1. `system-architecture.md`

**Lines 253-256:** Updated timestamp columns to use `TIMESTAMPTZ`

```diff
  status TEXT NOT NULL DEFAULT 'production' CHECK (status IN ('pilot', 'production', 'deprecated')),
- last_reviewed_at TIMESTAMP,
- created_at TIMESTAMP NOT NULL DEFAULT NOW(),
- updated_at TIMESTAMP NOT NULL DEFAULT NOW()
+ last_reviewed_at TIMESTAMPTZ,
+ created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
+ updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**No other changes needed** - Session 2 (`data-model-specification.md`) already uses `TIMESTAMPTZ` (canonical).

---

## Verification

### ✅ Consistency Check

| Column | Session 1 (Before) | Session 1 (After) | Session 2 (Canonical) | Status |
|--------|-------------------|-------------------|----------------------|--------|
| `last_reviewed_at` | `TIMESTAMP` | `TIMESTAMPTZ` | `TIMESTAMPTZ` | ✅ Consistent |
| `created_at` | `TIMESTAMP` | `TIMESTAMPTZ` | `TIMESTAMPTZ` | ✅ Consistent |
| `updated_at` | `TIMESTAMP` | `TIMESTAMPTZ` | `TIMESTAMPTZ` | ✅ Consistent |

**All timestamp columns now use `TIMESTAMPTZ` across all documentation.**

---

### ✅ Migration SQL

**Session 2 migration already correct:**

```sql
-- File: 001_create_schema.sql (from Session 2)
CREATE TABLE decisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- ...
  last_reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**No migration changes needed** - canonical migration uses `TIMESTAMPTZ`.

---

## Impact Assessment

### ✅ Benefits

1. **Timezone-safe**
   - Timestamps correctly converted across timezones
   - No ambiguity for international users

2. **Distributed system compatible**
   - Vercel edge locations interpret timestamps correctly
   - Supabase multi-region deployments work correctly

3. **Daylight Saving Time safe**
   - No DST-related bugs (UTC internally)

4. **Audit trail integrity**
   - Timestamps accurately reflect when events occurred
   - Compliance-friendly (GDPR, SOX)

### ⚠️ No Breaking Changes

**Why no migration needed:**
- Session 2 (canonical) already uses `TIMESTAMPTZ`
- Migration SQL already correct
- Only Session 1 (example/overview) was inconsistent
- Session 1 is **not used for implementation** (Session 2 is canonical)

---

## Implementation Guidance

### ✅ PostgreSQL Type Usage

**Always use `TIMESTAMPTZ` for:**
- ✅ Created/updated timestamps
- ✅ Event timestamps (last_reviewed_at, completed_at)
- ✅ Audit trail timestamps
- ✅ Any timestamp that represents a specific moment in time

**Use `TIMESTAMP` (without timezone) only for:**
- ⚠️ Scheduled times (e.g., "run at 9:00 AM local time every day")
- ⚠️ Wall clock times (rare use case)

**For Sentry Phase 1:** **All timestamps use `TIMESTAMPTZ`** (no exceptions).

---

### ✅ Client-Side Handling

**JavaScript/TypeScript:**

```typescript
// Supabase automatically converts TIMESTAMPTZ to ISO 8601 strings
const { data: decision } = await supabase
  .from('decisions')
  .select('created_at')
  .single();

console.log(decision.created_at);  
// Output: "2026-01-07T18:00:00+00:00" ← ISO 8601 with timezone

// Convert to local timezone in frontend
const localDate = new Date(decision.created_at);
console.log(localDate.toLocaleString());
// Output: "1/7/2026, 1:00:00 PM" (if user is in EST)
```

**No special handling needed** - browsers automatically convert to local timezone.

---

## Related Context

### PostgreSQL `NOW()` Function

**Behavior:**
- `NOW()` returns current timestamp **with timezone** (TIMESTAMPTZ)
- When used as default value, automatically converted to UTC

**Example:**

```sql
INSERT INTO decisions (name, created_at) VALUES ('Test', NOW());
-- created_at stored as: 2026-01-07 18:00:00+00 (UTC)

-- If server timezone is PST (UTC-8) at 10:00 AM local time:
-- Stored as: 2026-01-07 18:00:00+00 (10:00 AM PST = 6:00 PM UTC)
```

**Key point:** `DEFAULT NOW()` works correctly with both `TIMESTAMP` and `TIMESTAMPTZ`, but `TIMESTAMPTZ` preserves timezone info.

---

### Supabase Default Behavior

**Supabase uses `TIMESTAMPTZ` by default:**
- All timestamp columns recommended as `TIMESTAMPTZ`
- Dashboard displays timestamps in UTC
- API returns ISO 8601 strings with timezone

**This aligns with Sentry's choice.**

---

## Lessons Learned

### 🎯 Design Principle

**Consistency Across Sessions:** When multiple architecture sessions reference the same schema, ensure consistency is maintained.

**Canonical Documentation:** Clearly mark which document is canonical (Session 2 in this case) to avoid implementation ambiguity.

### 📋 Process Improvement

**Architecture review checklist (updated):**
- [ ] All timestamp columns use `TIMESTAMPTZ` (unless specific reason for `TIMESTAMP`)
- [ ] Schema examples in overview documents match canonical specification
- [ ] No type inconsistencies across sessions
- [ ] Clearly document which specification is canonical

---

## Status

- ✅ Bug identified
- ✅ Root cause analyzed
- ✅ Session 1 schema updated to match Session 2
- ✅ Documentation now consistent
- ✅ Implementation guidance provided
- ⏸️ Testing (implementation phase)

**Resolution:** COMPLETE

---

**Next Steps:**
- Continue with Session 5 (ADRs & Validation)
- Add timestamp type validation to implementation checklist
- Ensure all migration scripts use `TIMESTAMPTZ`

---

