# Database Schema — Phase 1

**Status:** 🟡 TEMPLATE (needs completion)  
**Phase:** 1 — Decision Posture  
**Database:** Supabase (PostgreSQL)  
**Last Updated:** 2026-01-06

---

## Instructions

Fill in this template to define your Phase 1 schema. Be explicit about:
- Table names
- Column names and types
- Constraints (required, unique, defaults)
- Relationships (if any)

**Do NOT add:**
- Authentication tables (Phase 1 is single-user)
- Audit logs (not in scope)
- Phase 2 runtime monitoring tables

---

## Tables

### Table: `decisions`

**Purpose:** [What does this table store?]

**Columns:**

| Column | Type | Required | Unique | Default | Description |
|--------|------|----------|--------|---------|-------------|
| `id` | uuid | ✅ | ✅ | gen_random_uuid() | Primary key |
| `[COLUMN_NAME]` | [TYPE] | [ ] | [ ] | [DEFAULT] | [PURPOSE] |
| `[COLUMN_NAME]` | [TYPE] | [ ] | [ ] | [DEFAULT] | [PURPOSE] |
| `[COLUMN_NAME]` | [TYPE] | [ ] | [ ] | [DEFAULT] | [PURPOSE] |

**Indexes:**
- Primary key: `id`
- Other indexes: [list if needed]

**Example Row:**
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "[field]": "[example value]",
  "[field]": "[example value]"
}
```

---

### Table: `[OTHER_TABLE_NAME]` (if needed)

**Purpose:** [What does this table store?]

**Columns:**

| Column | Type | Required | Unique | Default | Description |
|--------|------|----------|--------|---------|-------------|
| `id` | uuid | ✅ | ✅ | gen_random_uuid() | Primary key |
| `[COLUMN_NAME]` | [TYPE] | [ ] | [ ] | [DEFAULT] | [PURPOSE] |

---

## Relationships

**[DESCRIBE]**

Are there relationships between tables?

Example:
- `decisions.owner_id` → `teams.id` (many-to-one)
- `decisions.data_sources` → `data_sources.id[]` (many-to-many)

**Your relationships:**
[List foreign keys or none]

---

## Sample Data

**[PROVIDE]**

Give 2-3 example decisions to clarify the data model.

### Example 1: [Decision Name]
```json
{
  "id": "...",
  "[field]": "[value]",
  "[field]": "[value]"
}
```

### Example 2: [Decision Name]
```json
{
  "id": "...",
  "[field]": "[value]",
  "[field]": "[value]"
}
```

---

## Common Field Types Reference

Use these Supabase/PostgreSQL types:

- `uuid` — Unique identifier
- `text` — String (any length)
- `varchar(n)` — String (max n chars)
- `integer` — Whole number
- `boolean` — true/false
- `timestamp` — Date and time
- `date` — Date only
- `jsonb` — JSON data
- `text[]` — Array of strings
- `enum('a','b','c')` — Fixed set of values

---

## Enums (if needed)

**[DEFINE]**

If you have fixed value sets, define them here.

Example:
```sql
CREATE TYPE decision_status AS ENUM ('active', 'inactive', 'deprecated');
CREATE TYPE risk_level AS ENUM ('high', 'medium', 'low');
```

**Your enums:**
```sql
-- [Add enum definitions or write "none"]
```

---

## Migration Strategy

Once this schema is approved:
1. Create Supabase project (if not exists)
2. Create initial migration in `/supabase/migrations/`
3. Apply migration to local dev environment
4. Seed with sample data for testing

---

## Questions

**[LIST ANY UNKNOWNS]**

1. _______________________
2. _______________________
3. _______________________

