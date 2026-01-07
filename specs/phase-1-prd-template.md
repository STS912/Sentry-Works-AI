# Phase 1 PRD — Decision Posture

**Status:** 🟡 TEMPLATE (needs completion)  
**Phase:** 1 — Static Analysis Only  
**Last Updated:** 2026-01-06

---

## Overview

Sentry is an internal tool that maps AI decision authority. Phase 1 provides **static analysis** of what decisions exist, what data they use, what authority they hold, and where governance gaps exist.

This is READ-ONLY mapping. No enforcement, no alerts, no automation.

---

## Problem Statement

**[FILL IN]**

What problem does Sentry solve for your organization?
- Who needs visibility into AI decisions?
- What risks exist today without this tool?
- What happens if decision authority is unclear?

---

## Phase 1 Goals

**[FILL IN - Check all that apply and add details]**

- [ ] **Decision Inventory:** Maintain a catalog of all AI decisions in our systems
- [ ] **Posture Assessment:** Understand the current state of decision authority
- [ ] **Gap Identification:** Find decisions with unclear governance
- [ ] **Executive Reporting:** Generate summaries for leadership
- [ ] Other: _______________________

---

## Core Concepts

### What is a "Decision"?

**[DEFINE]**

In your domain, what constitutes an AI decision? Examples:
- Loan approval (approved/denied)
- Content moderation (remove/allow)
- Pricing adjustment (increase/decrease/hold)
- Risk scoring (high/medium/low)

**Your definition:**
[Your answer here]

---

### What is "Decision Posture"?

**[DEFINE]**

What does "posture" mean for your decisions? Examples:
- Risk level (high/medium/low)
- Authority type (automated/human-in-loop/advisory)
- Governance status (compliant/under review/non-compliant)
- Maturity level (pilot/production/deprecated)

**Your definition:**
[Your answer here]

---

## Data Model Questions

### Decision Attributes

**[REQUIRED]** What fields describe each decision?

At minimum, consider:
- [ ] Name/identifier
- [ ] Description
- [ ] System/service where it runs
- [ ] Data inputs used
- [ ] Authority level
- [ ] Owner/responsible team
- [ ] Status (active/inactive/deprecated)
- [ ] Risk level
- [ ] Last reviewed date

**Additional fields you need:**
[List any other attributes]

---

### Data Sources

**[ANSWER]** Where does decision data come from?

- [ ] Manual entry (someone creates/updates decisions in the UI)
- [ ] Import from file (CSV/JSON upload)
- [ ] API integration (pull from another system)
- [ ] Code scanning (automated discovery)
- [ ] Other: _______________________

**For Phase 1, we assume:**
[Specify the primary source]

---

## User Flows

### Flow 1: View Posture Overview

**[DESCRIBE]**

When a user opens Sentry, what do they see first?

Example:
1. User lands on dashboard
2. Dashboard shows: total decisions, breakdown by posture, high-risk count
3. User can filter by: system, risk level, status
4. User can click a decision to see details

**Your flow:**
[Describe step-by-step]

---

### Flow 2: View Decision Details

**[DESCRIBE]**

When a user clicks a decision, what information do they see?

Example:
- Decision name and description
- System/service
- Data inputs (list of fields/sources)
- Authority level
- Owner and last reviewed date
- Related decisions (if any)

**Your flow:**
[Describe what to show]

---

### Flow 3: Export Executive Summary

**[DESCRIBE]**

What gets exported? Who is the audience?

Example:
- PDF report with: total decisions, risk breakdown, top gaps
- Audience: VP of Engineering, Chief Risk Officer
- Cadence: quarterly board meetings

**Your requirements:**
[Describe export contents and format]

---

## Screens/Pages Needed

**[LIST]**

Based on your flows, what pages does Phase 1 need?

Example:
- `/` — Dashboard/posture overview
- `/decisions/:id` — Decision detail view
- `/export` — Generate executive summary

**Your pages:**
- [ ] Page 1: _____________ (purpose: _________)
- [ ] Page 2: _____________ (purpose: _________)
- [ ] Page 3: _____________ (purpose: _________)

---

## Explicitly OUT OF SCOPE

**[CONFIRM - Do NOT remove these]**

Phase 1 does NOT include:
- ❌ Authentication or user management
- ❌ Organizations or RBAC
- ❌ Policy enforcement or blocking
- ❌ Alerts or notifications
- ❌ Runtime monitoring (Phase 2)
- ❌ Decision editing/approval workflows
- ❌ Integration with external systems

**Additional out-of-scope items:**
[List anything else to avoid]

---

## Success Criteria

**[DEFINE]**

How will we know Phase 1 is successful?

Example:
- [ ] Can view all 50+ decisions in our systems
- [ ] Can identify decisions without clear owners
- [ ] Can generate quarterly board report in < 5 minutes
- [ ] Leadership team uses it in monthly governance meetings

**Your criteria:**
[List 3-5 measurable outcomes]

---

## Open Questions

**[LIST ANY UNKNOWNS]**

What do you still need to figure out?

1. _______________________
2. _______________________
3. _______________________

---

## Next Steps

Once this PRD is complete:
1. Review and approve with stakeholders
2. Define database schema (`database-schema.md`)
3. Begin development with approved spec

