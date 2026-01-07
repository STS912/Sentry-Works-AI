# Specs — Canonical Source of Truth

This directory contains all product specifications for Sentry-Works-AI.

---

## Hierarchy of Truth

When there is a conflict:

**Specs > Code > Suggestions**

- If a spec says X, the code must do X
- If the code does Y, but the spec says X, the code is wrong
- Never implement features not in specs

---

## Phase Governance

### Phase 1: Decision Posture (ACTIVE)
- **Status:** In development
- **Spec:** `phase-1-prd.md`
- **Schema:** `database-schema.md`

### Phase 2: Runtime Monitoring (LOCKED)
- **Status:** Not started
- **Rule:** Phase 2 code must be feature-flagged and disabled by default

---

## How to Use These Specs

### For Product/Stakeholders:
1. Fill in the template sections with actual requirements
2. Be explicit about what is IN and OUT of scope
3. Define success criteria for each feature
4. Review and approve before development starts

### For Engineers:
1. Read specs completely before writing code
2. If a spec is incomplete, ASK before proceeding
3. If a requirement is ambiguous, CLARIFY before implementing
4. Never expand scope "helpfully"

---

## Spec Status

| Spec | Status | Owner | Last Updated |
|------|--------|-------|--------------|
| phase-1-prd.md | 🟡 TEMPLATE | [YOUR NAME] | 2026-01-06 |
| database-schema.md | 🟡 TEMPLATE | [YOUR NAME] | 2026-01-06 |

**Legend:**
- 🟡 TEMPLATE - Needs to be filled in
- 🟠 DRAFT - In progress, not approved
- 🟢 APPROVED - Ready for development
- 🔵 IMPLEMENTED - Code matches spec

---

## Questions?

If anything is unclear, ask in the PR or issue before proceeding.

