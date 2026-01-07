Below is a \*\*Rocket.new–ready screen checklist\*\* followed by a \*\*full analytics event map\*\* tied to each screen and interaction.

This is written so you can:

\* Hand it directly to \*\*Rocket.new\*\* to scaffold the app  
\* Instrument analytics \*\*from day one\*\*  
\* Prove traction, activation, and value to \*\*YC \+ early design partners\*\*  
\* Avoid vanity metrics and focus on \*\*decision clarity signals\*\*

\---

\# PART 1 — ROCKET.NEW SCREEN CHECKLIST

\*(What to build, in order, with clear acceptance criteria)\*

This is the \*\*minimum screen set\*\* Rocket.new should generate for Phase 1 & 2\.

\---

\#\# GLOBAL LAYOUT (ALL SCREENS)

\*\*Rocket Template:\*\*  
✅ Internal Tool (Web) → Admin / Control Panel

\*\*Global Elements\*\*

\* Left Navigation

  \* Decision Posture  
  \* Decision Impact (locked until enabled)  
  \* Reports  
\* Top Bar

  \* Environment selector  
  \* User menu  
\* Main Canvas  
\* Optional Right Context Panel

\---

\# PHASE 1 — DECISION POSTURE (STATIC)

\---

\#\# ✅ SCREEN P1-S1 — Connect AI Environment

\*\*Rocket.new Page Type\*\*

\* Empty State \+ Primary CTA

\*\*Must Exist\*\*

\* Provider tiles (cloud / model / agent framework)  
\* Read-only permission notice  
\* Primary CTA: \*Map My AI Decision Surface\*

\*\*Exit Condition\*\*

\* At least one provider connected

\---

\#\# ✅ SCREEN P1-S2 — Mapping Decision Authority (System State)

\*\*Rocket.new Page Type\*\*

\* System status / progress screen

\*\*Must Exist\*\*

\* Non-interactive checklist:

  \* Discover workflows  
  \* Identify decision types  
  \* Map authority  
  \* Map data access

\*\*Exit Condition\*\*

\* Mapping completes automatically

\---

\#\# ✅ SCREEN P1-S3 — Decision Posture Overview (Aha Screen)

\*\*Rocket.new Page Type\*\*

\* Admin dashboard (KPIs \+ graph \+ table)

\*\*Must Exist\*\*

\* Executive KPI cards  
\* Decision surface graph or relationship table  
\* Exposure list (ungoverned / sensitive / missing owner)

\*\*Exit Conditions\*\*

\* User clicks decision  
\* OR exports summary

\---

\#\# ✅ SCREEN P1-S4 — Decision Path Detail

\*\*Rocket.new Page Type\*\*

\* Record detail (master–detail)

\*\*Must Exist\*\*

\* Decision metadata  
\* Authority scope  
\* Data access  
\* Governance gaps

\*\*Exit Conditions\*\*

\* Return to overview  
\* OR mark for runtime observation (Phase 2 hint)

\---

\#\# ✅ SCREEN P1-S5 — Executive Summary Export

\*\*Rocket.new Page Type\*\*

\* Modal / side drawer

\*\*Must Exist\*\*

\* Executive vs Technical toggle  
\* Export (PDF / link)

\*\*Exit Condition\*\*

\* Summary exported or shared

\---

\# PHASE 2 — DECISION IMPACT (RUNTIME OBSERVATION)

\---

\#\# 🔓 SCREEN P2-S1 — Enable Decision Impact Monitoring

\*\*Rocket.new Page Type\*\*

\* Settings / feature toggle page

\*\*Must Exist\*\*

\* Scope preview (workflows, decision types)  
\* Observation-only disclaimer  
\* Enable toggle

\*\*Exit Condition\*\*

\* Monitoring enabled

\---

\#\# ✅ SCREEN P2-S2 — Decision Activity Stream

\*\*Rocket.new Page Type\*\*

\* Activity log / event feed

\*\*Must Exist\*\*

\* Chronological decision list  
\* Columns: workflow, decision type, authority, data, timestamp  
\* Clickable rows

\*\*Exit Conditions\*\*

\* Event clicked  
\* OR summary opened

\---

\#\# ✅ SCREEN P2-S3 — Decision Impact Overview

\*\*Rocket.new Page Type\*\*

\* Analytics dashboard

\*\*Must Exist\*\*

\* Impact KPIs  
\* Risk distribution  
\* Trend indicator

\*\*Exit Condition\*\*

\* User drills into events

\---

\#\# ✅ SCREEN P2-S4 — Decision Event Detail

\*\*Rocket.new Page Type\*\*

\* Audit / event detail view

\*\*Must Exist\*\*

\* Decision context  
\* Execution context  
\* Governance comparison (expected vs actual)

\*\*Exit Condition\*\*

\* Timeline opened

\---

\#\# ✅ SCREEN P2-S5 — Decision Timeline Reconstruction

\*\*Rocket.new Page Type\*\*

\* Timeline / stepper view

\*\*Must Exist\*\*

\* Linear causal chain  
\* Authority transitions  
\* Control gaps highlighted

\*\*Exit Condition\*\*

\* Return to event detail

\---

\#\# ✅ SCREEN P2-S6 — Decision Impact Report Export

\*\*Rocket.new Page Type\*\*

\* Modal / export panel

\*\*Must Exist\*\*

\* Incident vs summary selector  
\* Export / share

\---

\# PART 2 — ANALYTICS EVENT MAP

\*(What to track, why it matters, and how YC will read it)\*

This is \*\*not vanity analytics\*\*. These events prove:

\* Activation  
\* Comprehension  
\* Value realization  
\* Expansion readiness

\---

\#\# GLOBAL USER CONTEXT (ATTACH TO ALL EVENTS)

\`\`\`json  
{  
  "user\_role": "Head\_of\_AI | CISO | CEO | Other",  
  "company\_stage": "Seed | Series\_A | Series\_B | Series\_C",  
  "ai\_stack\_connected": true/false  
}  
\`\`\`

\---

\# PHASE 1 — ANALYTICS (DECISION POSTURE)

\---

\#\# 🔹 Event: \`env\_connected\`

\*\*Triggered When\*\*

\* Provider successfully connected

\*\*Why It Matters\*\*

\* Onboarding conversion

\*\*YC Signal\*\*

\* “Can users get value quickly?”

\---

\#\# 🔹 Event: \`decision\_mapping\_started\`

\*\*Triggered When\*\*

\* Mapping begins

\*\*Why\*\*

\* Activation funnel start

\---

\#\# 🔹 Event: \`decision\_mapping\_completed\`

\*\*Triggered When\*\*

\* Posture graph generated

\*\*Why\*\*

\* Time-to-value metric

\*\*Critical Metric\*\*

\* \`time\_to\_first\_posture\_view\`

\---

\#\# 🔹 Event: \`decision\_posture\_viewed\`

\*\*Triggered When\*\*

\* P1-S3 loaded

\*\*Properties\*\*

\`\`\`json  
{  
  "num\_workflows": 14,  
  "num\_ungoverned\_decisions": 7  
}  
\`\`\`

\*\*YC Signal\*\*

\* Core value reached

\---

\#\# 🔹 Event: \`decision\_path\_viewed\`

\*\*Triggered When\*\*

\* P1-S4 opened

\*\*Why\*\*

\* Depth of engagement  
\* Risk comprehension

\---

\#\# 🔹 Event: \`executive\_summary\_exported\`

\*\*Triggered When\*\*

\* P1-S5 export/share

\*\*Why\*\*

\* Internal champion behavior

\*\*YC Gold Signal\*\*

\* Product used to influence others

\---

\#\# 🔹 Event: \`phase2\_interest\_indicated\`

\*\*Triggered When\*\*

\* User clicks “Track at Runtime” or similar hint

\*\*Why\*\*

\* Expansion intent

\---

\# PHASE 2 — ANALYTICS (DECISION IMPACT)

\---

\#\# 🔹 Event: \`decision\_monitoring\_enabled\`

\*\*Triggered When\*\*

\* P2-S1 toggle ON

\*\*Why\*\*

\* Trust milestone

\*\*YC Signal\*\*

\* Willingness to observe production behavior

\---

\#\# 🔹 Event: \`decision\_event\_logged\`

\*\*Triggered When\*\*

\* Runtime decision captured

\*\*Properties\*\*

\`\`\`json  
{  
  "decision\_type": "approve\_refund",  
  "authority\_level": "irreversible",  
  "data\_class": "financial"  
}  
\`\`\`

\*\*Why\*\*

\* Product is now “alive”

\---

\#\# 🔹 Event: \`decision\_event\_viewed\`

\*\*Triggered When\*\*

\* P2-S4 opened

\*\*Why\*\*

\* Evidence consumption

\---

\#\# 🔹 Event: \`decision\_timeline\_viewed\`

\*\*Triggered When\*\*

\* P2-S5 opened

\*\*Why\*\*

\* Explainability demand

\---

\#\# 🔹 Event: \`impact\_summary\_viewed\`

\*\*Triggered When\*\*

\* P2-S3 viewed

\*\*Why\*\*

\* Executive-level monitoring

\---

\#\# 🔹 Event: \`impact\_report\_exported\`

\*\*Triggered When\*\*

\* P2-S6 export

\*\*YC Signal\*\*

\* Audit / board use case validated

\---

\# NORTH STAR METRICS (WHAT REALLY MATTERS)

| Metric                              | Why                 |  
| \----------------------------------- | \------------------- |  
| Time to Decision Posture            | Speed of value      |  
| % Users Viewing ≥1 Decision Path    | Comprehension       |  
| Executive Summary Exports / Account | Internal spread     |  
| Phase 2 Enablement Rate             | Expansion readiness |  
| Decision Events Viewed per User     | Ongoing value       |

\---

\# WHAT NOT TO TRACK (ON PURPOSE)

🚫 Prompt views  
🚫 Token counts  
🚫 Model internals  
🚫 Chat usage  
🚫 Raw API calls

These do \*\*not\*\* correlate with buyer value.

\---

\# HOW TO USE THIS WITH ROCKET.NEW

When prompting Rocket.new, your mental model should be:

\> “Generate an internal security control panel with dashboards, drilldowns, activity logs, and exportable audit views.”

This checklist ensures:

\* You don’t overbuild  
\* Designers stay aligned  
\* Analytics tell a compelling YC story  
\* Phase 3 remains cleanly unlocked later

\---

If you want next, I can:

\* Write the \*\*exact Rocket.new prompt text\*\*  
\* Define \*\*event schemas for Segment / PostHog\*\*  
\* Create a \*\*YC traction slide using these metrics\*\*  
\* Or map this to \*\*engineering epics & sprints\*\*

Just say the word.  
