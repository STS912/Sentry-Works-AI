# Sprint 0: Blocker Removal & Enhancement Plan

**Date:** 2026-01-07  
**Status:** ✅ COMPLETE  
**Timeline:** January 7-10, 2026 (3 days)  
**GO/NO-GO Decision:** ✅ GO — All blockers resolved  
**Sprint 1 Start:** January 13, 2026 ✅ READY

---

## Executive Summary

**C-Suite Verdict:** ✅ **APPROVED FOR IMPLEMENTATION** (unanimous, 8/8 executives)

**Conditions:**
- 2 blockers must be resolved before Sprint 1
- 3 recommended enhancements should be completed (not blocking)
- All deliverables must be documented and reviewed

**Total Effort:** 10-15 hours (Sprint 0, 3 days)

---

## 🚨 Blockers (MUST RESOLVE BEFORE SPRINT 1)

### 🔴 Blocker #1: STRIDE Threat Model

**Owner:** CTO (Nicholas Carlini)  
**Assigned To:** Solo dev  
**Effort:** 4-8 hours  
**Deadline:** January 9, 2026 (Day 3)  
**Priority:** P0 (BLOCKING)

**C-Suite Requirement:**
> "Complete a STRIDE threat model for the discovery pipeline BEFORE Sprint 1. Until this exists, you have no defensible security posture."

**Deliverable:** `THREAT_MODEL_STRIDE.md` ✅ **COMPLETE**

**Status:** ✅ Approved Phase 1 document

**Scope:**
- Discovery engine attack surface
- Adapter parser vulnerabilities
- Input sanitization requirements
- Sandboxing requirements
- Rate limiting requirements

**STRIDE Categories to Analyze:**

1. **Spoofing:**
   - Can attacker fake repo commit SHA?
   - Can attacker impersonate discovery job source?
   - Can attacker forge decision metadata?

2. **Tampering:**
   - Can attacker modify decision receipts?
   - Can attacker manipulate classification results?
   - Can attacker corrupt discovery job status?

3. **Repudiation:**
   - Can customer deny a decision was discovered?
   - Can attacker hide discovery job execution?
   - Are discovery runs auditable?

4. **Information Disclosure:**
   - Can attacker see other customers' data?
   - Can attacker extract source code via discovery?
   - Are decision receipts accessible to unauthorized users?

5. **Denial of Service:**
   - Can malicious repo crash discovery?
   - Can attacker exhaust adapter resources?
   - Can attacker trigger infinite loops in parsers?

6. **Elevation of Privilege:**
   - Can attacker escape adapter sandbox?
   - Can attacker execute code via AST parser?
   - Can attacker access Supabase service role key?

**Mitigations to Document:**

- ✅ Static analysis only (no code execution) — Already designed
- ✅ Read-only access (no write permissions) — Already designed
- ✅ Deterministic classification (no ML to attack) — Already designed
- ❌ Fuzzing of AST parsers — **TO BE IMPLEMENTED**
- ❌ Input sanitization — **TO BE IMPLEMENTED**
- ❌ Rate limiting — **TO BE IMPLEMENTED**
- ❌ Adapter sandboxing — **TO BE IMPLEMENTED**

**Action Items:**

- [ ] **Day 1 (4 hours):** Complete STRIDE analysis
  - [ ] Document spoofing threats
  - [ ] Document tampering threats
  - [ ] Document repudiation threats
  - [ ] Document information disclosure threats
  - [ ] Document denial of service threats
  - [ ] Document elevation of privilege threats

- [ ] **Day 2 (2 hours):** Document mitigations
  - [ ] Map threats to existing architecture mitigations
  - [ ] Identify missing mitigations
  - [ ] Create implementation plan for missing mitigations

- [ ] **Day 3 (2 hours):** Review and finalize
  - [ ] CTO review (self-review against CTO principles)
  - [ ] Update architecture docs with threat model references
  - [ ] Mark blocker as resolved

**Template:** See `THREAT-MODEL-STRIDE-TEMPLATE.md` (to be created)

**Exit Criteria:**
- [ ] All 6 STRIDE categories analyzed
- [ ] All threats documented with risk levels
- [ ] All mitigations mapped (existing + planned)
- [ ] Threat model reviewed and approved
- [ ] Architecture docs updated with security references

---

### 🔴 Blocker #2: RACI Matrix for Operations

**Owner:** CIO (Thomas Davenport)  
**Assigned To:** Solo dev  
**Effort:** 1-2 hours  
**Deadline:** January 9, 2026 (Day 3)  
**Priority:** P0 (BLOCKING)

**C-Suite Requirement:**
> "Define a RACI matrix for Sentry operations. Without clear ownership, Sentry becomes shelfware by Month 3."

**Deliverable:** `OPERATING_MODEL_RACI.md` ✅ **COMPLETE**

**Status:** ✅ Approved Phase 1 document

**Scope:**
- Who owns Sentry operations (Platform/Engineering vs Security vs Compliance)
- Who is responsible for each operational task
- Who is accountable for outcomes
- Who is consulted for input
- Who is informed of results

**RACI Matrix Required For:**

1. **Running discovery scans**
   - Who triggers scans?
   - Who monitors job status?
   - Who reviews results?

2. **Reviewing "unknown" classifications**
   - Who investigates uncertain classifications?
   - Who provides ground truth?
   - Who updates adapter logic?

3. **Responding to governance gaps**
   - Who owns fixing missing governance?
   - Who approves governance policies?
   - Who tracks remediation?

4. **Maintaining adapter accuracy**
   - Who owns adapter updates?
   - Who tests adapter changes?
   - Who validates classification accuracy?

5. **Handling false positives**
   - Who reports false positives?
   - Who investigates root cause?
   - Who implements corrections?

6. **Onboarding new workflows**
   - Who adds new workflows?
   - Who configures discovery?
   - Who validates posture?

**Recommended Operating Model (Phase 1):**

**Primary Owner:** Platform/Engineering Team
- **Rationale:** Inputs are code/workflows; outputs serve security narratives
- **Responsibilities:** Discovery runs, adapter maintenance, workflow onboarding

**Stakeholder:** Security Team
- **Rationale:** Outputs serve security narratives (governance gaps, risk visibility)
- **Responsibilities:** Review governance gaps, validate risk classifications

**Consulted:** Compliance Team
- **Rationale:** Evidence export serves audit/compliance needs
- **Responsibilities:** Define evidence requirements, review export formats

**Action Items:**

- [ ] **Day 2 (1 hour):** Create RACI matrix
  - [ ] Define roles (Platform/Engineering, Security, Compliance)
  - [ ] Map tasks to RACI (Responsible, Accountable, Consulted, Informed)
  - [ ] Document escalation paths

- [ ] **Day 3 (1 hour):** Review and finalize
  - [ ] Validate with architecture (single-tenant, no RBAC in Phase 1)
  - [ ] Document operating model assumptions
  - [ ] Mark blocker as resolved

**Template:** See `OPERATING-MODEL-RACI-TEMPLATE.md` (to be created)

**Exit Criteria:**
- [ ] RACI matrix complete for all 6 operational areas
- [ ] Roles clearly defined
- [ ] Escalation paths documented
- [ ] Operating model assumptions documented
- [ ] RACI matrix reviewed and approved

---

## 🟡 Recommended Enhancements (NOT BLOCKING)

### Enhancement #1: Classification Certainty Metadata

**Owner:** Chief AI Officer (Yoshua Bengio)  
**Assigned To:** Solo dev  
**Effort:** 2-3 hours  
**Deadline:** Sprint 1 (can be done in parallel)  
**Priority:** P1 (RECOMMENDED)

**C-Suite Requirement:**
> "Add `classification_certainty` field to decision receipts. This gives users explainability and correction hints."

**Deliverable:** Schema update + documentation

**Scope:**
- Add `classification_certainty` enum` to database
- Add `classification_certainty` column to `decisions` table
- Add `certainty_factors` JSONB column for explainability
- Update classification logic to populate certainty
- Update API to return certainty metadata
- Update UI to display certainty

**Schema Changes:**

```sql
-- Add enum
CREATE TYPE classification_certainty AS ENUM ('high', 'medium', 'unknown');

-- Add columns to decisions table
ALTER TABLE decisions
  ADD COLUMN classification_certainty classification_certainty NOT NULL DEFAULT 'unknown',
  ADD COLUMN certainty_factors JSONB DEFAULT '{}';

-- Update classification logic to set certainty
-- High: All signals detected (tool_type, data_classes, governance_state)
-- Medium: Some signals detected (tool_type OR data_classes, but not both)
-- Unknown: No signals detected (dynamic calls, missing tags, indirect paths)
```

**Certainty Factors JSONB Structure:**

```json
{
  "tool_type_detected": {
    "value": "stripe_api",
    "confidence": "high",
    "source": "explicit_declaration"
  },
  "data_classes_inferred": {
    "value": ["regulated"],
    "confidence": "medium",
    "source": "no_explicit_label",
    "reason": "Inferred from tool type (stripe_api typically handles regulated data)"
  },
  "governance_state": {
    "value": "unknown",
    "confidence": "low",
    "source": "no_policy_found",
    "reason": "No governance policy file found in repository"
  }
}
```

**Action Items:**

- [ ] **Sprint 0 (optional):** Design certainty logic
  - [ ] Define certainty thresholds
  - [ ] Map classification signals to certainty levels
  - [ ] Design certainty_factors JSONB structure

- [ ] **Sprint 1 (2-3 hours):** Implement certainty metadata
  - [ ] Add enum and columns to schema
  - [ ] Update classification logic
  - [ ] Update API responses
  - [ ] Update UI to display certainty

**Template:** See `CLASSIFICATION-CERTAINTY-SPEC.md` (to be created)

**Exit Criteria:**
- [ ] Schema updated with certainty fields
- [ ] Classification logic populates certainty
- [ ] API returns certainty metadata
- [ ] UI displays certainty (Sprint 1)

---

### Enhancement #2: Usage Guidelines

**Owner:** CDO (Daron Acemoglu)  
**Assigned To:** Solo dev  
**Effort:** 1 hour  
**Deadline:** Sprint 1 Day 1 (can be done in parallel)  
**Priority:** P1 (RECOMMENDED)

**C-Suite Requirement:**
> "Add explicit usage guidelines to prevent weaponization. This establishes your intent and protects your reputation."

**Deliverable:** `USAGE-GUIDELINES.md` + in-app guidance

**Scope:**
- Document recommended uses
- Document not recommended uses
- Add in-app guidance (tooltips, help text)
- Add to onboarding flow

**Content:**

**Recommended Uses:**
- Understand AI system capabilities
- Identify governance gaps
- Produce audit evidence
- Support incident learning

**Not Recommended Uses:**
- Employee performance reviews
- Developer blame assignment
- Workflow approval gates (Phase 1 is read-only)

**Action Items:**

- [ ] **Sprint 0 (30 min):** Write usage guidelines document
  - [ ] Define recommended uses
  - [ ] Define not recommended uses
  - [ ] Add rationale for each

- [ ] **Sprint 1 (30 min):** Add in-app guidance
  - [ ] Add tooltips to Decision Authority Graph
  - [ ] Add help text to dashboard
  - [ ] Add to onboarding flow

**Template:** See `USAGE-GUIDELINES-TEMPLATE.md` (to be created)

**Exit Criteria:**
- [ ] Usage guidelines document complete
- [ ] In-app guidance added (Sprint 1)
- [ ] Onboarding flow updated (Sprint 1)

---

### Enhancement #3: Vulnerability Disclosure Policy (VDP)

**Owner:** CISO (Katie Moussouris)  
**Assigned To:** Solo dev  
**Effort:** 1-2 hours  
**Deadline:** Sprint 1 Day 1 (can be done in parallel)  
**Priority:** P1 (RECOMMENDED)

**C-Suite Requirement:**
> "Publish a lightweight VDP page + safe harbor + security@ intake and concrete SLAs."

**Deliverable:** `SECURITY.md` (GitHub Security Policy) + VDP page

**Scope:**
- Safe harbor language
- Disclosure process
- Response SLAs
- Security contact

**SLAs Required:**

- **Acknowledge:** 2 business days
- **Triage:** 5 business days
- **Fix (Critical):** 14 days
- **Fix (High):** 30 days
- **Fix (Medium):** 60 days

**Action Items:**

- [ ] **Sprint 0 (1 hour):** Write VDP
  - [ ] Safe harbor language
  - [ ] Disclosure process
  - [ ] Response SLAs
  - [ ] Security contact (security@sentry.ai)

- [ ] **Sprint 1 Day 1 (30 min):** Publish VDP
  - [ ] Create `SECURITY.md` in GitHub repo
  - [ ] Add VDP link to website (if exists)
  - [ ] Configure security@ email forwarding

**Template:** See `VDP-TEMPLATE.md` (to be created)

**Exit Criteria:**
- [ ] VDP document complete
- [ ] `SECURITY.md` published in GitHub repo
- [ ] Security contact configured
- [ ] SLAs documented

---

## 📋 Implementation Timeline

### Day 1 (Tuesday, Jan 7)

**Morning (4 hours):**
- [ ] Complete STRIDE threat model analysis (Blocker #1, Part 1)
  - [ ] Spoofing threats
  - [ ] Tampering threats
  - [ ] Repudiation threats

**Afternoon (4 hours):**
- [ ] Complete STRIDE threat model analysis (Blocker #1, Part 2)
  - [ ] Information disclosure threats
  - [ ] Denial of service threats
  - [ ] Elevation of privilege threats

**Evening (1 hour):**
- [ ] Write VDP (Enhancement #3)
  - [ ] Safe harbor language
  - [ ] SLAs
  - [ ] Security contact

**Deliverables:**
- ✅ STRIDE threat model (draft)
- ✅ VDP document (draft)

---

### Day 2 (Wednesday, Jan 8)

**Morning (2 hours):**
- [ ] Document STRIDE mitigations (Blocker #1, Part 3)
  - [ ] Map threats to existing mitigations
  - [ ] Identify missing mitigations
  - [ ] Create implementation plan

**Afternoon (1 hour):**
- [ ] Create RACI matrix (Blocker #2)
  - [ ] Define roles
  - [ ] Map tasks to RACI
  - [ ] Document escalation paths

**Afternoon (1 hour):**
- [ ] Write usage guidelines (Enhancement #2)
  - [ ] Recommended uses
  - [ ] Not recommended uses
  - [ ] Rationale

**Evening (1 hour):**
- [ ] Design classification certainty logic (Enhancement #1, optional)
  - [ ] Define certainty thresholds
  - [ ] Map signals to certainty levels

**Deliverables:**
- ✅ STRIDE threat model (complete)
- ✅ RACI matrix (complete)
- ✅ Usage guidelines (complete)
- ✅ Classification certainty spec (optional)

---

### Day 3 (Thursday, Jan 9)

**Morning (2 hours):**
- [ ] Finalize STRIDE threat model (Blocker #1, Part 4)
  - [ ] CTO self-review
  - [ ] Update architecture docs
  - [ ] Mark blocker resolved

**Morning (1 hour):**
- [ ] Finalize RACI matrix (Blocker #2, Part 2)
  - [ ] Validate with architecture
  - [ ] Document assumptions
  - [ ] Mark blocker resolved

**Afternoon (1 hour):**
- [ ] Publish VDP (Enhancement #3)
  - [ ] Create `SECURITY.md` in GitHub
  - [ ] Configure security@ email

**Afternoon (1 hour):**
- [ ] GO/NO-GO decision
  - [ ] Review all blockers (must be resolved)
  - [ ] Review all enhancements (nice-to-have)
  - [ ] Make GO/NO-GO decision

**Deliverables:**
- ✅ STRIDE threat model (approved)
- ✅ RACI matrix (approved)
- ✅ VDP published
- ✅ GO/NO-GO decision

---

## ✅ GO/NO-GO Checklist

### Blockers (MUST BE RESOLVED)

- [ ] **Blocker #1:** STRIDE threat model complete and approved
  - [ ] All 6 STRIDE categories analyzed
  - [ ] All threats documented
  - [ ] All mitigations mapped
  - [ ] Architecture docs updated

- [ ] **Blocker #2:** RACI matrix complete and approved
  - [ ] All 6 operational areas covered
  - [ ] Roles clearly defined
  - [ ] Escalation paths documented

### Recommended Enhancements (NICE-TO-HAVE)

- [ ] **Enhancement #1:** Classification certainty spec designed
- [ ] **Enhancement #2:** Usage guidelines written
- [ ] **Enhancement #3:** VDP published

### Infrastructure (CAN BE DONE IN PARALLEL)

- [ ] Supabase project created
- [ ] Database schema deployed
- [ ] CI/CD pipeline configured
- [ ] Sentry.io error tracking configured

---

## 🎯 GO/NO-GO Decision Criteria

**GO (Proceed to Sprint 1):**
- ✅ Both blockers resolved
- ✅ All deliverables documented
- ✅ Infrastructure ready (or can be done Day 1 of Sprint 1)

**NO-GO (Delay Sprint 1):**
- ❌ Either blocker unresolved
- ❌ Critical security gaps identified
- ❌ Operating model unclear

**Decision Date:** January 9, 2026 (Day 3)  
**Decision Maker:** Solo dev (self-review against C-suite criteria)

---

## 📊 Success Metrics

**Sprint 0 Success:**
- [ ] 2 blockers resolved (100%)
- [ ] 3 enhancements completed (100%)
- [ ] All deliverables documented
- [ ] GO decision made
- [ ] Sprint 1 ready to start

**Timeline:**
- **Start:** January 7, 2026
- **End:** January 9, 2026
- **Duration:** 3 days
- **Total Effort:** 10-15 hours

---

## 📁 Deliverables

### Blockers

1. `THREAT-MODEL-STRIDE.md` — Complete STRIDE threat model
2. `OPERATING-MODEL-RACI.md` — RACI matrix for operations

### Enhancements

3. `CLASSIFICATION-CERTAINTY-SPEC.md` — Certainty metadata specification
4. `USAGE-GUIDELINES.md` — Usage guidelines document
5. `SECURITY.md` — Vulnerability disclosure policy (GitHub)

### Templates (To Be Created)

6. `THREAT-MODEL-STRIDE-TEMPLATE.md` — STRIDE analysis template
7. `OPERATING-MODEL-RACI-TEMPLATE.md` — RACI matrix template
8. `VDP-TEMPLATE.md` — VDP template

---

## 🔄 Next Steps After Sprint 0

**If GO:**
- Sprint 1 starts January 13, 2026
- Implement classification certainty (Enhancement #1) in Sprint 1
- Add in-app usage guidance (Enhancement #2) in Sprint 1

**If NO-GO:**
- Resolve remaining blockers
- Re-assess timeline
- Re-convene GO/NO-GO decision

---

**Document Status:** 🟠 IN PROGRESS  
**Last Updated:** 2026-01-07  
**Next Review:** January 9, 2026 (GO/NO-GO decision)

