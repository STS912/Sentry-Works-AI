# C-Suite Agents Cheat Sheet

## 🎯 Quick Agent Selector

```
┌─────────────────────────────────────────────────────────────────┐
│                    BMAD AGENT SELECTOR                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  QUESTION: What do you need?                                    │
│                                                                  │
│  Strategic Decision ───────────────────────────► CEO 👔         │
│  Budget/Financial ─────────────────────────────► CFO 💰         │
│  Technology Strategy ──────────────────────────► CTO 🔧         │
│  Security/Compliance ──────────────────────────► CISO 🔒        │
│                                                                  │
│  Product Planning ─────────────────────────────► PM 📋          │
│  Market Research ──────────────────────────────► Analyst 📊     │
│  System Architecture ──────────────────────────► Architect 🏗️  │
│  Code Implementation ──────────────────────────► Dev 💻         │
│  User Experience ──────────────────────────────► UX Designer 🎨 │
│  Testing Strategy ─────────────────────────────► Test Arch 🧪   │
│                                                                  │
│  Fast Prototype ───────────────────────────────► Quick Dev 🚀   │
│  Multiple Perspectives ────────────────────────► Party Mode 🎉  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📋 C-Suite Agent Quick Facts

### 👔 CEO (Victoria) - Strategic Visionary
- **Use when**: Strategic decisions, market positioning, vision alignment
- **Decision authority**: Final say on go/no-go, strategic initiatives
- **Key questions**: "Does this align with our vision?" "What's the market opportunity?"
- **Threshold**: Strategic initiatives, product launches, market expansion

### 💰 CFO (Marcus) - Financial Guardian
- **Use when**: Budget approvals, ROI analysis, cost optimization
- **Decision authority**: Budget approval, financial risk assessment
- **Key questions**: "What's the ROI?" "Can we afford this?" "What's the payback period?"
- **Threshold**: Decisions > $50K, financial planning, resource allocation

### 🔧 CTO (Raj) - Technology Strategist
- **Use when**: Technical feasibility, tech stack decisions, architecture reviews
- **Decision authority**: Technology strategy, technical debt, innovation roadmap
- **Key questions**: "Can we build this?" "What's the technical risk?" "How does it scale?"
- **Threshold**: Major architecture changes, new technology adoption, technical strategy

### 🔒 CISO (Sarah) - Security Guardian
- **Use when**: Security reviews, compliance checks, threat modeling
- **Decision authority**: Security architecture, compliance requirements, data handling
- **Key questions**: "What data is involved?" "What are the compliance requirements?" "What's the threat model?"
- **Threshold**: New data handling, compliance requirements, security architecture

---

## 🎬 3-Minute Setup Guide

### For Each Agent You Want:

**STEP 1**: Copy agent file
```bash
# Source: C-SUITE-QUICK-START-GUIDE.md → Agent section
# Destination: _bmad/bmm/agents/{agent-id}.md
# Example: _bmad/bmm/agents/ceo.md
```

**STEP 2**: Copy customization file
```bash
# Source: C-SUITE-QUICK-START-GUIDE.md → Agent section
# Destination: _bmad/_config/agents/bmm-{agent-id}.customize.yaml
# Example: _bmad/_config/agents/bmm-ceo.customize.yaml
```

**STEP 3**: Add CSV line
```bash
# Source: C-SUITE-QUICK-START-GUIDE.md → Agent section
# Destination: Append to _bmad/_config/agent-manifest.csv
```

**DONE!** Test the agent.

---

## 🔄 Common Decision Flows

### Flow 1: New Feature/Product
```
PM (PRD) → CEO (strategic fit?) → CFO (ROI?) → CTO (feasible?) → CISO (secure?) → CEO (go/no-go)
```

### Flow 2: Architecture Change
```
Architect (design) → CTO (approve?) → CFO (cost?) → CISO (secure?) → Implement
```

### Flow 3: Budget Issue
```
PM/SM (identify) → CFO (analyze) → CEO/CFO (decide) → PM/SM (replan)
```

### Flow 4: Security Incident
```
CISO (assess) → CTO (technical) → CEO (brief) → CISO (respond) → Post-mortem
```

### Flow 5: Compliance Audit
```
CISO (prepare) → Architect (review) → CFO (costs) → CEO (oversight) → Remediate
```

---

## 📊 Decision Matrix

| Decision Type | Budget | Timeline | Agents Required |
|---------------|--------|----------|-----------------|
| **New Feature** | < $10K | < 1 month | PM → Architect |
| **New Feature** | $10-50K | 1-3 months | PM → Architect → CTO |
| **New Feature** | > $50K | > 3 months | PM → CEO → CFO → CTO → CISO |
| **Tech Change** | Any | Any | Architect → CTO |
| **Major Refactor** | > $25K | > 1 month | Architect → CTO → CFO |
| **New Tech Stack** | Any | Any | Architect → CTO → CEO |
| **Security Change** | Any | Any | CISO → CTO |
| **Compliance** | Any | Any | CISO → CFO → CEO |
| **Budget Increase** | > $50K | N/A | CFO → CEO |
| **Strategic Pivot** | Any | Any | CEO → CFO → CTO |

---

## 🎯 When to Use Party Mode

**Use Party Mode when:**
- ✅ Decision requires consensus
- ✅ Multiple perspectives needed
- ✅ High risk or high impact
- ✅ Cross-functional implications
- ✅ Budget > $100K
- ✅ Strategic initiative
- ✅ Compliance/security critical

**Don't use Party Mode when:**
- ❌ Single domain decision
- ❌ Tactical/operational level
- ❌ Clear owner exists
- ❌ Low risk/low impact
- ❌ Time-sensitive quick decision

---

## 🛠️ File Locations Reference

```
Project Root/
├── _bmad/
│   ├── _config/
│   │   ├── agent-manifest.csv          ← ADD: CSV entry for each agent
│   │   └── agents/
│   │       └── bmm-{agent-id}.customize.yaml  ← CREATE: One per agent
│   └── bmm/
│       ├── agents/
│       │   └── {agent-id}.md            ← CREATE: One per agent
│       └── workflows/
│           └── c-suite/                 ← CREATE: Custom workflows (optional)
│               └── {workflow-name}/
│                   └── workflow.md
└── _bmad-output/
    ├── C-SUITE-AGENTS-SUMMARY.md       ← READ FIRST: Overview
    ├── C-SUITE-QUICK-START-GUIDE.md    ← USE: Copy agent files from here
    ├── C-SUITE-AGENT-CREATION-TEMPLATE.md  ← REFERENCE: Create custom agents
    ├── AGENT-CAPABILITIES-MATRIX.md    ← REFERENCE: Choose which agent
    └── C-SUITE-AGENTS-CHEAT-SHEET.md   ← YOU ARE HERE
```

---

## 🎨 Customization Quick Tips

### Personalize Agent (in YAML file)

```yaml
# _bmad/_config/agents/bmm-ceo.customize.yaml

persona:
  identity: "Your CEO's actual background..."
  communication_style: "How they actually talk..."

memories:
  - "Company vision: [your vision]"
  - "Strategic focus: [your priorities]"
  - "Market: [your market]"
```

### Add Company Context (in YAML file)

```yaml
memories:
  - "Company: Stats Fuel Sports"
  - "Product: Sports analytics SaaS"
  - "Market: Professional sports teams"
  - "Tech: React, TypeScript, Supabase"
  - "Compliance: SOC2, GDPR"
  - "Budget cycle: Annual, Q2 planning"
```

---

## 🚦 Approval Thresholds

| Type | Threshold | Required Approval |
|------|-----------|-------------------|
| **Budget** | < $10K | PM |
| | $10K - $50K | CFO |
| | > $50K | CFO + CEO |
| **Timeline** | < 1 month | PM |
| | 1-3 months | PM + Architect |
| | > 3 months | CEO + CFO + CTO |
| **Technology** | Library/package | Dev |
| | Framework | Architect |
| | Platform/stack | CTO |
| | Cloud provider | CTO + CFO + CEO |
| **Architecture** | Component | Architect |
| | Service | Architect + CTO |
| | System | CTO |
| **Security** | Standard feature | Dev + Test |
| | Authentication | Architect + CISO |
| | Data handling | CISO |
| | Compliance | CISO + CEO |

---

## 📞 Quick Commands

### Invoke Agent
```
# Through BMAD Master or direct invocation
# Agent will display menu with numbered options
```

### Common Menu Items (All Agents)
```
MH - Menu Help (redisplay menu)
CH - Chat (open conversation)
WS - Workflow Status
PM - Party Mode (multi-agent collaboration)
DA - Dismiss Agent (exit)
```

### Agent-Specific Commands

**CEO**:
- `SA` - Strategic Alignment Analysis
- `BP` - Executive Brainstorming

**CFO**:
- `RS` - Financial Research & Analysis
- `IR` - Financial Readiness Review
- `CC` - Budget Course Correction

**CTO**:
- `TR` - Technical Research
- `CA` - Architecture Review
- `IR` - Technical Readiness Review
- `CC` - Technical Course Correction

**CISO**:
- `SR` - Security & Compliance Research
- `CA` - Security Architecture Review
- `IR` - Security Readiness Review

---

## 💡 Pro Tips

### ✅ DO:
- Use c-suite for strategic decisions
- Customize personas to match your team
- Document decisions made by c-suite
- Use Party Mode for complex decisions
- Set clear approval thresholds
- Add company memories

### ❌ DON'T:
- Use c-suite for tactical decisions
- Skip customization (agents feel generic)
- Involve all agents in every decision
- Use Party Mode for simple decisions
- Forget to update thresholds as company grows
- Leave default personas unchanged

---

## 🎓 Learning Path

### Day 1: Setup
1. Add CEO agent (follow 3-minute setup)
2. Test with chat
3. Try strategic alignment analysis

### Week 1: Expand
1. Add CFO, CTO, CISO
2. Test individual agents
3. Customize personas

### Week 2: Integrate
1. Use in real decisions
2. Try Party Mode
3. Add company memories

### Month 1: Advanced
1. Create custom workflows
2. Add more roles (COO, CMO, CLO)
3. Refine decision thresholds

---

## 🔧 Troubleshooting

| Problem | Solution |
|---------|----------|
| Agent doesn't appear | Check all 3 files created (MD, YAML, CSV) |
| Wrong persona | Update YAML customization file |
| Workflows fail | Verify path in menu item, check file exists |
| CSV error | Check all fields quoted, use &quot; for nested quotes |
| Agent breaks character | Add specific memories and communication_style |
| Menu doesn't show | Check XML formatting in MD file |

---

## 📚 Document Quick Links

1. **START HERE**: `C-SUITE-AGENTS-SUMMARY.md`
2. **IMPLEMENT**: `C-SUITE-QUICK-START-GUIDE.md`
3. **CUSTOMIZE**: `C-SUITE-AGENT-CREATION-TEMPLATE.md`
4. **DECIDE**: `AGENT-CAPABILITIES-MATRIX.md`
5. **QUICK REF**: `C-SUITE-AGENTS-CHEAT-SHEET.md` ← You are here

---

## 🎯 Your Implementation Checklist

### Setup (Day 1)
- [ ] Read summary document
- [ ] Review quick start guide
- [ ] Choose first agent (CEO recommended)
- [ ] Copy 3 files for agent
- [ ] Test agent

### Customize (Week 1)
- [ ] Personalize agent personas
- [ ] Add company memories
- [ ] Add remaining c-suite agents
- [ ] Test each agent individually

### Integrate (Week 2)
- [ ] Use agents in real decisions
- [ ] Test Party Mode
- [ ] Set approval thresholds
- [ ] Document decision-making process

### Advanced (Month 1)
- [ ] Create custom workflows
- [ ] Add more roles if needed
- [ ] Refine based on usage
- [ ] Train team on agent usage

---

## 🚀 Ready to Start?

**Quick Start**: Open `C-SUITE-QUICK-START-GUIDE.md` → Copy CEO agent files → Test

**Full Context**: Read `C-SUITE-AGENTS-SUMMARY.md` first

**Need Help?**: Check `AGENT-CAPABILITIES-MATRIX.md` for detailed guidance

---

**You've got this! 🎉**

Your c-suite council is ready to bring executive-level insights to your project governance.

---

## 📞 One-Line Summary

**C-Suite Agents**: Add CEO, CFO, CTO, CISO personas to BMAD for executive-level strategic decision-making and governance.

