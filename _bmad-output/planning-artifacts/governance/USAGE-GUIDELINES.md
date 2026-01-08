# Sentry Usage Guidelines

**Date:** 2026-01-07  
**Status:** 🟢 FINAL  
**Owner:** CDO (Daron Acemoglu)  
**Scope:** Phase 1+ (All Phases)

---

## Purpose

This document provides guidance on recommended and not recommended uses of Sentry, helping users understand how to maximize value while avoiding misuse.

**Key Principle:**
> **Sentry is system observability, not employee surveillance. Use it for risk visibility and incident learning, not performance management.**

---

## Recommended Uses

### 1. Understand AI System Capabilities

**Use Case:** Map what AI systems can do (posture)

**Examples:**
- "What decisions can our customer support agent make?"
- "Which workflows have consequential authority?"
- "What data classes do our AI systems access?"

**Value:**
- Executive visibility into AI risk
- Board-level narratives
- M&A due diligence

---

### 2. Identify Governance Gaps

**Use Case:** Find decisions with missing governance

**Examples:**
- "Which high-risk decisions have no governance policy?"
- "What workflows need human oversight?"
- "Where are our governance blind spots?"

**Value:**
- Prioritize governance investments
- Reduce regulatory risk
- Improve compliance posture

---

### 3. Produce Audit Evidence

**Use Case:** Generate evidence for audits and inquiries

**Examples:**
- "Export decision receipts for Q4 audit"
- "Share decision timeline for incident investigation"
- "Provide governance gap report for board review"

**Value:**
- Regulatory compliance
- Incident defensibility
- Executive accountability

---

### 4. Support Incident Learning

**Use Case:** Understand what happened during incidents

**Examples:**
- "What decisions did the AI make during the outage?"
- "Which workflows were involved in the data breach?"
- "What authority was exercised in the incident?"

**Value:**
- Faster incident response
- Better root cause analysis
- Improved post-incident reviews

---

## Not Recommended Uses

### 1. Employee Performance Reviews

**Why Not:**
- Sentry tracks **systems**, not individuals
- Decision receipts reference workflows, not people
- Using Sentry for performance management creates surveillance culture

**Alternative:**
- Use Sentry to understand system behavior
- Use other tools for performance management
- Focus on system improvements, not individual blame

---

### 2. Developer Blame Assignment

**Why Not:**
- Sentry discovers decisions, doesn't assign responsibility
- Blame culture reduces trust and collaboration
- Focus should be on system improvements, not individual fault

**Alternative:**
- Use Sentry to identify system-level risks
- Use corrections to improve adapter accuracy
- Focus on process improvements, not individual blame

---

### 3. Workflow Approval Gates (Phase 1)

**Why Not:**
- Phase 1 is **read-only** (no enforcement)
- Sentry observes decisions, doesn't approve or block them
- Enforcement is Phase 2+ (if ever)

**Alternative:**
- Use Sentry to identify high-risk workflows
- Use governance processes to approve workflows
- Use Sentry evidence to support approval decisions

---

## Best Practices

### 1. Start with Posture, Then Impact

**Phase 1:** Understand what AI systems **can** do (posture)
**Phase 2:** Understand what AI systems **did** do (impact)

**Rationale:**
- Posture is faster to implement (static analysis)
- Posture provides immediate value (governance gaps)
- Impact requires runtime instrumentation (more complex)

---

### 2. Review Uncertain Classifications

**Action:** Review decisions with `classification_certainty = 'unknown'` or `'medium'`

**Why:**
- Uncertain classifications may be incorrect
- Human review improves adapter accuracy
- Corrections help refine classification logic

**How:**
- Filter Decision Authority Graph by certainty
- Review uncertain decisions weekly
- Provide corrections via correction workflow

---

### 3. Use Evidence for Governance, Not Enforcement

**Action:** Use decision receipts to support governance decisions, not to block workflows

**Why:**
- Sentry is observability, not control
- Evidence informs decisions, doesn't make them
- Governance processes should remain human-driven

**How:**
- Export decision receipts for governance reviews
- Use evidence to prioritize governance investments
- Use evidence to support policy decisions

---

### 4. Integrate with Existing Processes

**Action:** Integrate Sentry into existing security and compliance processes

**Why:**
- Sentry is a tool, not a replacement for processes
- Integration increases adoption
- Integration improves value realization

**How:**
- Add Sentry to security review process
- Include Sentry in compliance audits
- Use Sentry in incident response procedures

---

## Privacy & Ethics

### Data Minimization

**Principle:** Sentry stores decision metadata, not personal data

**What Sentry Stores:**
- Decision types (approve, deny, etc.)
- Authority levels (advisory, automated, etc.)
- Data classes (public, internal, sensitive, regulated)
- Tool invocations (stripe_api, customer_db, etc.)

**What Sentry Does NOT Store:**
- Personal identifiable information (PII)
- Customer data
- Source code (only metadata)
- User identities (Phase 1 is system-focused)

---

### Transparency

**Principle:** Users should understand what Sentry does and doesn't do

**What Sentry Does:**
- Discovers AI decisions from code
- Classifies decisions by authority and risk
- Generates evidence receipts

**What Sentry Does NOT Do:**
- Enforce policies
- Block decisions
- Approve workflows
- Monitor individuals

---

### Accountability

**Principle:** Sentry provides evidence, but humans make decisions

**Responsibility:**
- **Sentry:** Provides accurate, explainable classifications
- **Users:** Make governance decisions based on evidence
- **Organizations:** Own risk management and compliance

**Liability:**
- Sentry is an observability tool, not a decision-making system
- Customer remains the operator of record
- Sentry provides no warranty of classification accuracy

---

## Getting Help

### Documentation

- **Architecture:** See `system-architecture.md`
- **API:** See `api-surface-design.md`
- **Data Model:** See `data-model-specification.md`

### Support

- **Email:** support@sentry.ai
- **Security:** security@sentry.ai
- **Documentation:** docs.sentry.ai

---

## Policy Updates

This document may be updated from time to time. We'll notify users of significant changes.

**Last Updated:** 2026-01-07

---

**Thank you for using Sentry responsibly!**

