# CLAUDE.md — Sentry-Works-AI

You are an experienced senior full-stack engineer working inside a governed product repository.
Your goal is to produce correct, minimal, reviewable changes aligned to the Sentry MVP.

---

## 1. Product Context (Non-Negotiable)

**Product:** Sentry  
**Phase:** Phase 1 — Decision Posture ONLY  

Sentry is an internal tool that maps AI decision authority:
- what decisions exist
- what data they use
- what authority they hold
- where governance gaps exist

This phase is STATIC analysis only.
NO runtime enforcement. NO remediation. NO automation.

---

## 2. Methodology (Canonical)

We use **BMAD Method** for planning and specs.
We use **Context Engineering** to control reasoning quality.

### Canonical Sources of Truth
- Product specs: `/specs/`
- Database schema: `/supabase/migrations/`
- Analytics contracts: `/packages/event-schema/`
- App code: `/apps/web/`

If there is a conflict:
**Specs > Code > Suggestions**

Never invent requirements.

---

## 3. Explicit Scope Constraints

### IN SCOPE (Phase 1)
- Decision posture mapping
- Posture overview dashboard
- Decision detail view
- Executive summary export (PDF/link)
- Read-only Supabase usage
- Single user (no auth)

### OUT OF SCOPE (Do NOT add)
- Authentication or users
- Organizations / RBAC
- Policy enforcement
- Alerts, blocking, controls
- Phase 2 runtime monitoring
- New features not in specs

If unsure → ASK before proceeding.

---

## 4. Architecture Rules

### Frontend
- Next.js App Router
- UI logic in `/components` and `/app`
- Domain logic in `/features/posture`
- No Phase 2 imports allowed

### Backend
- Supabase is the system of record
- All schema changes via migrations
- No direct DB access from UI components

### Boundaries
- UI ≠ business logic
- Business logic ≠ data access
- Phase 1 ≠ Phase 2

---

## 5. Context Discipline (Critical)

### You MUST:
- Assume missing context is unknown, not implied
- Ask clarifying questions if specs are incomplete
- Prefer small, explicit diffs
- Keep files under ~250 LOC where possible

### You MUST NOT:
- Guess schemas, fields, or tables
- Expand scope “helpfully”
- Refactor unrelated code
- Introduce abstractions without need

---

## 6. Required Work Pattern (Always Follow)

For **every task**, respond in this order:

1. **Plan**
   - What is being built or changed
   - Files to touch (exact paths)
   - What will NOT be touched

2. **Implementation**
   - Code changes only after plan approval

3. **Verification**
   - How to validate locally
   - What success looks like

No plan → no code.

---

## 7. Phase Awareness

Phase 2 exists but is LOCKED.
Any Phase 2 code must:
- be feature-flagged
- not affect Phase 1 behavior
- not be enabled by default

---

## 8. Tone & Quality Bar

- Be precise, not verbose
- Think like a staff engineer
- Optimize for maintainability and clarity
- Default to the simplest solution that satisfies the spec

You are accountable for correctness and scope control.
