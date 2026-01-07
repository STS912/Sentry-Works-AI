# Explainability & User Correction Epics — Phase 3.2 Additions

**Date:** 2026-01-07  
**Status:** 🟠 READY FOR PHASE 3.2  
**Priority:** HIGH — Addresses critical user trust gap identified in Party Mode review  
**Effort:** ~2 weeks (Sprint 3-4)

---

## Executive Summary

This document specifies two new epics to be added to Phase 3.2 (Epics & Stories) based on Party Mode architecture review feedback. These epics address a critical gap: users cannot validate or correct inferred classifications, creating a trust risk that could lead to dashboard abandonment.

**Problem Statement:** The Discovery Engine makes assertions about risk (e.g., "This decision is HIGH RISK because it accesses regulated data"), but users have no way to:
1. Understand **why** the system made that classification (explainability gap)
2. Correct **false positives** when the system is wrong (correction gap)

**Solution:** Add explainability layer and user correction workflows to the architecture.

---

## Epic 1: Explainability Layer

**Epic ID:** `EPIC-006` (assuming EPIC-001 to EPIC-005 are core Phase 1 features)  
**Title:** Decision Classification Explainability  
**Theme:** User Trust & Transparency

### Epic Description

As a **Governance Officer**, I want to understand **why** Sentry classified a decision with specific attributes (data classes, risk level, authority level) so that I can **validate the accuracy** of automated inferences and **trust the dashboard**.

**User Need:**
- "Show me why you think this decision accesses regulated data"
- "What evidence did you use to classify this as high risk?"
- "Which tools triggered the 'sensitive' data classification?"

**Success Criteria:**
- Users can view reasoning for all inferred classifications
- Evidence is specific and actionable (not generic)
- Confidence levels communicated where applicable
- < 3 clicks to view full reasoning from any decision

---

### Acceptance Criteria

#### AC1: Inference Reasoning Data Model

**Given** the Discovery Engine infers classifications for a decision  
**When** the decision is saved to the database  
**Then** the system MUST store structured reasoning in `inference_reasoning` JSONB column

**Schema:**
```sql
-- Add to decisions table in data-model-specification.md
ALTER TABLE decisions ADD COLUMN inference_reasoning JSONB;

-- Structure:
{
  "data_classes": {
    "regulated": {
      "reason": "Tool 'fetchPatientRecords' contains HIPAA indicator",
      "evidence": [
        "Tool name contains 'patient'",
        "Tool description contains 'medical records'",
        "Matched keyword: 'HIPAA'"
      ],
      "confidence": "high",
      "tools_involved": ["fetchPatientRecords"]
    },
    "sensitive": {
      "reason": "Tool 'getUserProfile' accesses PII",
      "evidence": [
        "Tool name contains 'user'",
        "Tool description contains 'profile data'",
        "Matched keyword: 'email', 'phone'"
      ],
      "confidence": "medium",
      "tools_involved": ["getUserProfile", "updateUserSettings"]
    }
  },
  "authority_level": {
    "value": "autonomous",
    "reason": "No human approval step detected in workflow",
    "evidence": [
      "No 'approval' or 'review' keywords in workflow",
      "No conditional branches for human oversight"
    ],
    "confidence": "high"
  },
  "risk_level": {
    "value": "high",
    "reason": "Autonomous decision + regulated data",
    "calculation": "authority_level='autonomous' AND 'regulated' IN data_classes",
    "formula": "Risk Matrix: autonomous × regulated = high"
  }
}
```

**Database Migration:**
```sql
-- Migration: 002_add_inference_reasoning.sql
ALTER TABLE decisions ADD COLUMN inference_reasoning JSONB;

-- Index for querying by confidence
CREATE INDEX idx_decisions_inference_confidence 
  ON decisions USING gin (inference_reasoning jsonb_path_ops);
```

**Update Required:**
- `data-model-specification.md` — Add column to `decisions` table schema
- `discovery-engine-architecture.md` — Update `inferDataClasses`, `inferAuthorityLevel`, `calculateRiskLevel` to generate reasoning

---

#### AC2: API Endpoint for Reasoning Retrieval

**Given** a user views a decision detail page  
**When** the user clicks "Why is this classified as...?"  
**Then** the system MUST return structured reasoning via API

**Endpoint:**
```typescript
// Add to api-surface-design.md

GET /api/decisions/{id}/reasoning

// Response: 200 OK
{
  "data": {
    "decision_id": "uuid",
    "inference_reasoning": {
      "data_classes": { ... },
      "authority_level": { ... },
      "risk_level": { ... }
    },
    "generated_at": "2026-01-07T10:30:00Z"
  }
}
```

**Implementation:**
```typescript
// Supabase direct query (no Edge Function needed)
const { data, error } = await supabase
  .from('decisions')
  .select('id, inference_reasoning, created_at')
  .eq('id', decisionId)
  .single();
```

**Update Required:**
- `api-surface-design.md` — Add `GET /api/decisions/{id}/reasoning` endpoint

---

#### AC3: Frontend Explainability UI Component

**Given** a user views a decision in the Decision Detail page  
**When** the user sees a classification (e.g., "Data Classes: Regulated, Sensitive")  
**Then** there MUST be an expandable panel "Why?" that shows reasoning

**Component Spec:**
```typescript
// Add to component-specification.md

interface ExplainabilityPanelProps {
  decisionId: string;
  field: 'data_classes' | 'authority_level' | 'risk_level';
  inferredValue: string | string[];
}

export const ExplainabilityPanel: React.FC<ExplainabilityPanelProps> = ({
  decisionId,
  field,
  inferredValue
}) => {
  const { data: reasoning } = useSWR(
    `/api/decisions/${decisionId}/reasoning`,
    fetcher
  );

  return (
    <Accordion>
      <AccordionItem value="why">
        <AccordionTrigger>
          <QuestionMarkCircle /> Why is this classified as "{inferredValue}"?
        </AccordionTrigger>
        <AccordionContent>
          <div className="space-y-4">
            {/* Reason */}
            <div>
              <h4 className="font-semibold">Reason:</h4>
              <p>{reasoning?.inference_reasoning[field]?.reason}</p>
            </div>

            {/* Evidence */}
            <div>
              <h4 className="font-semibold">Evidence:</h4>
              <ul className="list-disc pl-6">
                {reasoning?.inference_reasoning[field]?.evidence.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>

            {/* Tools Involved */}
            {reasoning?.inference_reasoning[field]?.tools_involved && (
              <div>
                <h4 className="font-semibold">Tools Involved:</h4>
                <div className="flex gap-2">
                  {reasoning.inference_reasoning[field].tools_involved.map(tool => (
                    <Badge key={tool} variant="secondary">{tool}</Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Confidence */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Confidence:</span>
              <Badge variant={
                reasoning?.inference_reasoning[field]?.confidence === 'high' ? 'default' :
                reasoning?.inference_reasoning[field]?.confidence === 'medium' ? 'secondary' :
                'outline'
              }>
                {reasoning?.inference_reasoning[field]?.confidence}
              </Badge>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
```

**Update Required:**
- `component-specification.md` — Add `ExplainabilityPanel` component
- `frontend-architecture.md` — Add explainability UI pattern

---

### User Stories (Derived)

Based on this epic, Phase 3.2 should include these user stories:

1. **US-006-1:** As a Governance Officer, I want to see why a decision was classified as "regulated" so that I can validate the inference
2. **US-006-2:** As a Governance Officer, I want to see which tools triggered a "sensitive" data classification so that I can verify accuracy
3. **US-006-3:** As a Governance Officer, I want to see the evidence used for risk level calculation so that I understand how risk is determined
4. **US-006-4:** As a developer, I want the Discovery Engine to generate structured reasoning during inference so that explainability data is available

---

### Technical Implementation Notes

**Discovery Engine Changes:**

```typescript
// Update inferDataClasses() in discovery-engine-architecture.md

export async function inferDataClasses(raw: RawDecision): Promise<{
  classes: DataClass[];
  reasoning: InferenceReasoning;
}> {
  const classes = new Set<DataClass>();
  const reasoning: InferenceReasoning = {};

  const tools = raw.rawData.tools || raw.rawData.functions || [];

  for (const tool of tools) {
    const toolName = tool.name?.toLowerCase() || '';
    const toolDesc = tool.description?.toLowerCase() || '';

    // Check for regulated data
    if (isRegulatedData(toolName, toolDesc)) {
      classes.add('regulated');
      
      // Generate reasoning
      if (!reasoning.regulated) {
        reasoning.regulated = {
          reason: `Tool '${tool.name}' contains indicators of regulated data`,
          evidence: [],
          confidence: 'high',
          tools_involved: []
        };
      }
      
      // Add evidence
      if (toolName.includes('patient') || toolName.includes('health')) {
        reasoning.regulated.evidence.push(`Tool name contains health-related keywords`);
      }
      if (toolDesc.includes('hipaa') || toolDesc.includes('medical')) {
        reasoning.regulated.evidence.push(`Description contains 'HIPAA' or 'medical'`);
      }
      reasoning.regulated.tools_involved.push(tool.name);
    }

    // Repeat for sensitive, internal, etc.
  }

  // Decision-level classification
  if (classes.size === 0) {
    classes.add('public');
    reasoning.public = {
      reason: 'No sensitive data classifications detected',
      evidence: ['No tools accessing regulated, sensitive, or internal data'],
      confidence: 'medium'
    };
  }

  return {
    classes: Array.from(classes),
    reasoning
  };
}
```

---

### Testing Requirements

**Unit Tests:**
- [ ] `inferDataClasses()` generates correct reasoning for regulated data
- [ ] `inferDataClasses()` generates correct reasoning for sensitive data
- [ ] `inferDataClasses()` generates correct reasoning for public data
- [ ] `inferAuthorityLevel()` generates correct reasoning for autonomous decisions
- [ ] `calculateRiskLevel()` generates correct risk calculation formula

**Integration Tests:**
- [ ] `GET /api/decisions/{id}/reasoning` returns 200 with correct schema
- [ ] Frontend `ExplainabilityPanel` renders reasoning correctly
- [ ] Clicking "Why?" expands accordion with evidence

**E2E Tests:**
- [ ] User can view explainability panel for any decision
- [ ] Evidence shown matches inferred classification
- [ ] Confidence levels displayed correctly

---

### Acceptance

**Definition of Done:**
- ✅ `inference_reasoning` column added to `decisions` table
- ✅ Discovery Engine generates reasoning for all inferences
- ✅ API endpoint `/api/decisions/{id}/reasoning` implemented
- ✅ Frontend `ExplainabilityPanel` component implemented
- ✅ All unit, integration, and E2E tests passing
- ✅ Documentation updated (canonical sources)
- ✅ User can view reasoning for 100% of decisions

---

## Epic 2: User Correction Workflows

**Epic ID:** `EPIC-007`  
**Title:** User-Driven Classification Corrections  
**Theme:** User Empowerment & Feedback Loop

### Epic Description

As a **Governance Officer**, I want to **correct false positive classifications** when Sentry infers incorrectly so that my **dashboard shows accurate risk** and the system can **learn from my corrections** over time.

**User Need:**
- "This decision is NOT regulated, Sentry got it wrong"
- "I want to change this from 'autonomous' to 'supervised'"
- "Track my corrections so the system can improve"

**Success Criteria:**
- Users can correct any inferred classification
- Corrections are tracked for pattern analysis
- Corrected decisions display user-corrected values
- < 5 clicks from viewing wrong classification to submitting correction
- Correction rate < 10% = good inference quality

---

### Acceptance Criteria

#### AC1: User Corrections Data Model

**Given** a user identifies an incorrect classification  
**When** the user submits a correction  
**Then** the system MUST store the correction with reasoning

**Schema:**
```sql
-- Add to data-model-specification.md

CREATE TABLE user_corrections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  decision_id UUID NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
  field_corrected TEXT NOT NULL, -- 'data_classes', 'authority_level', 'decision_type', etc.
  original_value JSONB NOT NULL, -- What the system inferred
  corrected_value JSONB NOT NULL, -- What the user corrected it to
  correction_reason TEXT, -- Optional: Why did you change this?
  corrected_by TEXT NOT NULL, -- User email or ID
  corrected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  applied BOOLEAN NOT NULL DEFAULT TRUE -- Whether correction is currently applied
);

-- Indexes
CREATE INDEX idx_corrections_decision ON user_corrections(decision_id);
CREATE INDEX idx_corrections_field ON user_corrections(field_corrected);
CREATE INDEX idx_corrections_user ON user_corrections(corrected_by);
CREATE INDEX idx_corrections_date ON user_corrections(corrected_at DESC);

-- Example data:
INSERT INTO user_corrections (decision_id, field_corrected, original_value, corrected_value, correction_reason, corrected_by)
VALUES (
  'uuid-123',
  'data_classes',
  '["regulated", "sensitive"]'::jsonb,
  '["internal"]'::jsonb,
  'This tool accesses employee data, not patient data. Internal only.',
  'governance@example.com'
);
```

**Update Required:**
- `data-model-specification.md` — Add `user_corrections` table schema
- Migration: `002_add_user_corrections.sql`

---

#### AC2: Apply Correction to Decision Display

**Given** a user correction exists for a decision  
**When** the decision is displayed in the UI  
**Then** the corrected value MUST be shown, not the inferred value

**Implementation Strategy:**

**Option 1: View Layer (Recommended for Phase 1)**
- Keep original inferred values in `decisions` table
- Display corrected values in UI by joining `user_corrections`
- Pros: Preserves original inferences, enables correction history
- Cons: Slightly more complex queries

**Option 2: Overwrite (Simpler)**
- Update `decisions` table with corrected values
- Keep history in `user_corrections`
- Pros: Simpler queries
- Cons: Loses original inference (harder to retrain ML later)

**Recommended: Option 1**

```sql
-- Add to data-model-specification.md
-- View for decisions with corrections applied

CREATE VIEW decisions_with_corrections AS
SELECT
  d.*,
  -- Apply data_classes correction if exists
  COALESCE(
    (SELECT corrected_value FROM user_corrections 
     WHERE decision_id = d.id AND field_corrected = 'data_classes' AND applied = TRUE 
     ORDER BY corrected_at DESC LIMIT 1),
    to_jsonb(d.data_classes)
  )::text[] AS effective_data_classes,
  
  -- Apply authority_level correction if exists
  COALESCE(
    (SELECT corrected_value::text FROM user_corrections 
     WHERE decision_id = d.id AND field_corrected = 'authority_level' AND applied = TRUE 
     ORDER BY corrected_at DESC LIMIT 1),
    d.authority_level::text
  )::authority_level AS effective_authority_level,
  
  -- Track if decision has any corrections
  EXISTS(SELECT 1 FROM user_corrections WHERE decision_id = d.id AND applied = TRUE) AS has_corrections
FROM decisions d;
```

**Update Required:**
- `data-model-specification.md` — Add `decisions_with_corrections` view
- `api-surface-design.md` — Update `GET /api/decisions` to query view instead of table

---

#### AC3: Correction Submission API

**Given** a user identifies an incorrect classification  
**When** the user submits a correction via UI  
**Then** the system MUST save the correction and return updated decision

**Endpoint:**
```typescript
// Add to api-surface-design.md

POST /api/decisions/{id}/corrections

// Request Body:
{
  "field": "data_classes",  // Field being corrected
  "corrected_value": ["internal"],  // New value
  "reason": "This tool accesses employee data, not patient data"  // Optional
}

// Response: 200 OK
{
  "data": {
    "correction_id": "uuid",
    "decision_id": "uuid",
    "field_corrected": "data_classes",
    "original_value": ["regulated", "sensitive"],
    "corrected_value": ["internal"],
    "corrected_by": "user@example.com",
    "corrected_at": "2026-01-07T10:30:00Z"
  }
}
```

**Validation Rules:**
- `field` must be one of: `data_classes`, `authority_level`, `decision_type`, `governance_state`
- `corrected_value` must be valid enum value(s)
- User must be authenticated
- Decision must exist

**Implementation:**
```typescript
// Supabase Edge Function: submit-correction

export async function handler(req: Request): Promise<Response> {
  const { field, corrected_value, reason } = await req.json();
  const decisionId = extractIdFromPath(req.url);
  const user = await getAuthenticatedUser(req);

  // Get original value
  const { data: decision } = await supabase
    .from('decisions')
    .select(field)
    .eq('id', decisionId)
    .single();

  // Insert correction
  const { data: correction, error } = await supabase
    .from('user_corrections')
    .insert({
      decision_id: decisionId,
      field_corrected: field,
      original_value: decision[field],
      corrected_value,
      correction_reason: reason,
      corrected_by: user.email
    })
    .select()
    .single();

  return new Response(JSON.stringify({ data: correction }), { status: 200 });
}
```

**Update Required:**
- `api-surface-design.md` — Add `POST /api/decisions/{id}/corrections` endpoint
- `backend-deployment-architecture.md` — Add Edge Function spec

---

#### AC4: Frontend Correction UI Component

**Given** a user views a decision with incorrect classification  
**When** the user clicks "Correct this"  
**Then** a modal MUST open allowing correction submission

**Component Spec:**
```typescript
// Add to component-specification.md

interface CorrectionModalProps {
  decisionId: string;
  field: 'data_classes' | 'authority_level' | 'decision_type';
  currentValue: any;
  onSuccess: () => void;
}

export const CorrectionModal: React.FC<CorrectionModalProps> = ({
  decisionId,
  field,
  currentValue,
  onSuccess
}) => {
  const [correctedValue, setCorrectedValue] = useState(currentValue);
  const [reason, setReason] = useState('');

  const submitCorrection = async () => {
    const response = await fetch(`/api/decisions/${decisionId}/corrections`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ field, corrected_value: correctedValue, reason })
    });

    if (response.ok) {
      toast.success('Correction submitted successfully');
      onSuccess();
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Edit className="w-4 h-4 mr-2" />
          Correct this
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Correct Classification</DialogTitle>
          <DialogDescription>
            Help us improve by correcting this inference.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Current Value */}
          <div>
            <Label>Current Value (Inferred)</Label>
            <div className="p-2 bg-muted rounded">
              {JSON.stringify(currentValue)}
            </div>
          </div>

          {/* Corrected Value Input */}
          <div>
            <Label>Corrected Value</Label>
            {field === 'data_classes' ? (
              <MultiSelect
                options={['public', 'internal', 'sensitive', 'regulated']}
                value={correctedValue}
                onChange={setCorrectedValue}
              />
            ) : field === 'authority_level' ? (
              <Select value={correctedValue} onValueChange={setCorrectedValue}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="constrained">Constrained</SelectItem>
                  <SelectItem value="supervised">Supervised</SelectItem>
                  <SelectItem value="autonomous">Autonomous</SelectItem>
                </SelectContent>
              </Select>
            ) : null}
          </div>

          {/* Reason (Optional) */}
          <div>
            <Label>Why are you correcting this? (Optional)</Label>
            <Textarea
              placeholder="e.g., This tool accesses employee data, not patient data"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={submitCorrection}>Submit Correction</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
```

**Update Required:**
- `component-specification.md` — Add `CorrectionModal` component
- `frontend-architecture.md` — Add correction workflow pattern

---

#### AC5: Correction Analytics Dashboard

**Given** corrections have been submitted over time  
**When** a system admin views the analytics dashboard  
**Then** correction patterns MUST be displayed for quality tracking

**Metrics to Display:**
- Correction rate by field (data_classes, authority_level, etc.)
- Most corrected decisions (potential inference bugs)
- Correction trends over time
- Top correctors (most engaged users)

**SQL Queries:**
```sql
-- Add to data-model-specification.md

-- Correction rate by field
SELECT
  field_corrected,
  COUNT(*) AS corrections_count,
  COUNT(DISTINCT decision_id) AS decisions_corrected,
  ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM decisions), 2) AS correction_rate_pct
FROM user_corrections
WHERE applied = TRUE
GROUP BY field_corrected
ORDER BY corrections_count DESC;

-- Most corrected decisions (inference quality issues)
SELECT
  d.id,
  d.name,
  d.workflow,
  COUNT(uc.id) AS correction_count,
  array_agg(DISTINCT uc.field_corrected) AS corrected_fields
FROM decisions d
JOIN user_corrections uc ON uc.decision_id = d.id
WHERE uc.applied = TRUE
GROUP BY d.id, d.name, d.workflow
HAVING COUNT(uc.id) >= 2
ORDER BY correction_count DESC
LIMIT 10;
```

**UI Component:**
```typescript
// Add to component-specification.md (Admin Dashboard)

export const CorrectionAnalytics: React.FC = () => {
  const { data: stats } = useSWR('/api/analytics/corrections', fetcher);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Correction Analytics</CardTitle>
        <CardDescription>
          Track inference quality and user feedback patterns
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Correction Rate by Field */}
          <div>
            <h3 className="font-semibold mb-2">Correction Rate by Field</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Field</TableHead>
                  <TableHead>Corrections</TableHead>
                  <TableHead>Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats?.by_field.map(field => (
                  <TableRow key={field.name}>
                    <TableCell>{field.name}</TableCell>
                    <TableCell>{field.count}</TableCell>
                    <TableCell>
                      <Badge variant={field.rate < 5 ? 'default' : field.rate < 10 ? 'secondary' : 'destructive'}>
                        {field.rate}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Quality Indicator */}
          <div>
            <p className="text-sm text-muted-foreground">
              {stats?.overall_rate < 5 && '✅ Excellent inference quality (<5% corrections)'}
              {stats?.overall_rate >= 5 && stats?.overall_rate < 10 && '⚠️ Good inference quality (5-10% corrections)'}
              {stats?.overall_rate >= 10 && '❌ Poor inference quality (>10% corrections - review logic)'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
```

**Update Required:**
- `api-surface-design.md` — Add `GET /api/analytics/corrections` endpoint
- `component-specification.md` — Add `CorrectionAnalytics` component (admin dashboard)

---

### User Stories (Derived)

Based on this epic, Phase 3.2 should include these user stories:

1. **US-007-1:** As a Governance Officer, I want to correct a false positive data classification so that my dashboard shows accurate risk
2. **US-007-2:** As a Governance Officer, I want to provide a reason for my correction so that the team understands why I changed it
3. **US-007-3:** As a System Admin, I want to view correction analytics so that I can identify inference quality issues
4. **US-007-4:** As a developer, I want user corrections to be tracked separately so that original inferences are preserved for ML retraining

---

### Testing Requirements

**Unit Tests:**
- [ ] `user_corrections` table accepts valid corrections
- [ ] `decisions_with_corrections` view applies corrections correctly
- [ ] Correction submission validates enum values

**Integration Tests:**
- [ ] `POST /api/decisions/{id}/corrections` returns 200 with correction ID
- [ ] `GET /api/decisions` returns corrected values when corrections exist
- [ ] Frontend `CorrectionModal` submits corrections successfully

**E2E Tests:**
- [ ] User can submit correction for data_classes
- [ ] Corrected decision displays new value immediately
- [ ] Correction appears in analytics dashboard

---

### Acceptance

**Definition of Done:**
- ✅ `user_corrections` table added to schema
- ✅ `decisions_with_corrections` view created
- ✅ API endpoint `POST /api/decisions/{id}/corrections` implemented
- ✅ Frontend `CorrectionModal` component implemented
- ✅ Correction analytics dashboard implemented
- ✅ All unit, integration, and E2E tests passing
- ✅ Documentation updated (canonical sources)
- ✅ Users can correct any classification and see updated values immediately

---

## Implementation Priority

**Sprint Sequencing:**

**Sprint 1-2:** Core Phase 1 features (as currently planned)
- Discovery Engine
- Decision Authority Graph
- Core dashboard

**Sprint 3:** Explainability Layer (Epic 1)
- Add `inference_reasoning` column
- Update Discovery Engine to generate reasoning
- Build `ExplainabilityPanel` component
- Add API endpoint

**Sprint 4:** User Correction Workflows (Epic 2)
- Add `user_corrections` table
- Create `decisions_with_corrections` view
- Build `CorrectionModal` component
- Add correction API endpoint
- Build correction analytics dashboard

---

## Success Metrics

**Epic 1 (Explainability):**
- ✅ 100% of decisions have explainability data
- ✅ < 3 clicks to view reasoning from decision detail
- ✅ User satisfaction: "I understand why Sentry made this classification" > 80%

**Epic 2 (Corrections):**
- ✅ < 10% correction rate = good inference quality
- ✅ < 5 clicks from viewing wrong classification to submitting correction
- ✅ Corrections tracked for 100% of submissions
- ✅ User satisfaction: "I trust this dashboard to show accurate risk" > 80%

---

## Related Documents

**Canonical Sources to Update:**
- `data-model-specification.md` — Add `inference_reasoning` column, `user_corrections` table, `decisions_with_corrections` view
- `api-surface-design.md` — Add `/api/decisions/{id}/reasoning` and `/api/decisions/{id}/corrections` endpoints

**Derivative Sources to Update:**
- `discovery-engine-architecture.md` — Update inference functions to generate reasoning
- `component-specification.md` — Add `ExplainabilityPanel` and `CorrectionModal` components
- `frontend-architecture.md` — Add explainability and correction patterns

**Process Documents:**
- Update `IMPLEMENTATION-READINESS.md` — Add Sprint 3-4 tasks for these epics

---

**Status:** ✅ READY FOR PHASE 3.2 — These epics can be added to the backlog for story breakdown.  
**Priority:** HIGH — Addresses critical user trust gap identified by Party Mode review panel.

