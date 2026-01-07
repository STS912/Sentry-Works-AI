# Component Specification — Frontend

**Date:** 2026-01-07  
**Session:** 3 of 5  
**Status:** 🟢 COMPLETE  

---

## Purpose

This document provides detailed specifications for all React components in Sentry Phase 1, including props, state, data dependencies, and implementation notes.

---

## Component Hierarchy

```
App
├── ErrorBoundary
│   └── Routes
│       ├── DecisionPostureDashboard ← PRIMARY PAGE
│       │   ├── Header (global)
│       │   ├── Sidebar (global)
│       │   ├── Breadcrumb
│       │   ├── MetricsCard (4x)
│       │   ├── ViewTabs
│       │   │   ├── DecisionInventoryTable
│       │   │   ├── DecisionAuthorityGraph (NEW)
│       │   │   ├── AuthorityMatrix
│       │   │   └── TopExposures
│       │   └── DecisionPathDetail (sidebar)
│       │
│       ├── DiscoveryPage (NEW)
│       │   ├── Header
│       │   ├── Sidebar
│       │   ├── DiscoveryForm
│       │   ├── JobsList
│       │   └── JobStatusCard
│       │
│       └── DecisionDetailPage (NEW)
│           ├── Header
│           ├── Sidebar
│           ├── DecisionHeader
│           ├── DecisionMetadata
│           ├── GovernancePanel
│           └── RelatedDecisions
```

---

## 1. Page Components

### 1.1 DecisionPostureDashboard

**File:** `src/pages/decision-posture-dashboard/index.jsx`

**Purpose:** Primary dashboard for viewing decision inventory and posture

**Props:** None (route component)

**State:**

```javascript
{
  sidebarCollapsed: boolean,
  selectedDecision: Decision | null,
  showDetailPanel: boolean,
  activeView: 'inventory' | 'graph' | 'matrix' | 'exposures'
}
```

**Redux Dependencies:**
- `ui.activeView` - Active tab view
- `ui.selectedDecisionId` - Currently selected decision
- `ui.showDetailPanel` - Detail panel visibility
- `decisions.filters` - Current filters

**Data Dependencies:**
- `usePostureOverview()` - Key metrics
- `useDecisions()` - Decision list (for inventory view)

**Implementation:**

```jsx
const DecisionPostureDashboard = () => {
  const dispatch = useDispatch();
  const activeView = useSelector(state => state.ui.activeView);
  const showDetailPanel = useSelector(state => state.ui.showDetailPanel);
  const selectedDecisionId = useSelector(state => state.ui.selectedDecisionId);

  const { data: postureData, isLoading: postureLoading } = usePostureOverview();

  const handleDecisionClick = (decision) => {
    dispatch(selectDecision(decision.id));
  };

  const handleCloseDetail = () => {
    dispatch(closeDetailPanel());
  };

  const handleViewChange = (view) => {
    dispatch(setActiveView(view));
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Sidebar />
      
      <main className={`pt-16 transition-layout ${sidebarCollapsed ? 'lg:pl-16' : 'lg:pl-72'}`}>
        <div className="p-6">
          <Breadcrumb items={[{ label: 'Decision Posture', path: '/' }]} />
          
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <MetricsCard
              title="Total Decisions"
              value={postureData?.total_decisions || 0}
              icon="GitBranch"
              color="primary"
            />
            <MetricsCard
              title="High Risk"
              value={postureData?.high_risk_count || 0}
              icon="Shield"
              color="warning"
            />
            <MetricsCard
              title="Ungoverned"
              value={postureData?.ungoverned_count || 0}
              icon="AlertCircle"
              color="error"
            />
            <MetricsCard
              title="Compliance"
              value={`${postureData?.compliance_rate || 0}%`}
              icon="CheckCircle"
              color="success"
            />
          </div>

          {/* View Tabs */}
          <div className="bg-card border border-border rounded-lg">
            <ViewTabs activeView={activeView} onChange={handleViewChange} />
            
            <div className="p-6">
              {activeView === 'inventory' && (
                <DecisionInventoryTable onDecisionClick={handleDecisionClick} />
              )}
              {activeView === 'graph' && (
                <DecisionAuthorityGraph onNodeClick={handleDecisionClick} />
              )}
              {activeView === 'matrix' && (
                <AuthorityMatrix onCellClick={handleDecisionClick} />
              )}
              {activeView === 'exposures' && (
                <TopExposures onExposureClick={handleDecisionClick} />
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Right-side Detail Panel */}
      {showDetailPanel && (
        <DecisionPathDetail
          decisionId={selectedDecisionId}
          isOpen={showDetailPanel}
          onClose={handleCloseDetail}
        />
      )}
    </div>
  );
};
```

---

### 1.2 DiscoveryPage (NEW)

**File:** `src/pages/discovery/index.jsx`

**Purpose:** Start and monitor discovery jobs

**Props:** None (route component)

**State:**

```javascript
{
  activeTab: 'new' | 'jobs',
  selectedJobId: string | null
}
```

**Redux Dependencies:**
- `discovery.jobs` - List of discovery jobs
- `discovery.activeJobId` - Currently running job

**Data Dependencies:**
- `useDiscoveryJobs()` - Fetch all jobs
- `useDiscoveryJobStatus(jobId)` - Poll job status

**Key Features:**
1. Start new discovery (GitHub, GitLab, Upload)
2. View job list (pending, running, complete, failed)
3. Monitor job progress (real-time polling)
4. View results summary

---

### 1.3 DecisionDetailPage (NEW)

**File:** `src/pages/decision-detail/index.jsx`

**Purpose:** Detailed view of a single decision

**Props:**
```typescript
interface DecisionDetailPageProps {
  // None (uses route params)
}
```

**Route Params:**
- `id: string` - Decision UUID

**Data Dependencies:**
- `useDecision(id)` - Fetch single decision
- `useRelatedDecisions(id)` - Fetch related decisions

**Key Sections:**
1. Decision header (name, workflow, status)
2. Authority & governance details
3. Tools invoked
4. Data classes accessed
5. Related decisions
6. History/audit trail

---

## 2. Core Components (Decision Posture)

### 2.1 DecisionAuthorityGraph (NEW)

**File:** `src/pages/decision-posture-dashboard/components/DecisionAuthorityGraph.jsx`

**Purpose:** Visual graph showing decision posture grouped by risk/authority

**Props:**

```typescript
interface DecisionAuthorityGraphProps {
  onSegmentClick?: (segment: GraphSegment) => void;
}

interface GraphSegment {
  risk_level: 'critical' | 'high' | 'medium' | 'low';
  count: number;
  governance_gaps: number;
}
```

**Data Dependencies:**
- `usePostureOverview()` - Aggregated posture data

**Visualization Library:** Recharts (PieChart + custom labels)

**Layout:**
- Pie chart with 4 segments (risk levels)
- Size proportional to decision count
- Color-coded by risk (red = critical, orange = high, yellow = medium, green = low)
- Governance gaps highlighted below chart

**Interactivity:**
- Click segment → filter decisions by that risk level
- Hover → show tooltip with count and governance gaps

**Implementation:**

```jsx
const DecisionAuthorityGraph = ({ onSegmentClick }) => {
  const { data: postureData, isLoading } = usePostureOverview();

  const chartData = useMemo(() => {
    if (!postureData) return [];
    
    return [
      { 
        name: 'Critical', 
        value: postureData.by_risk.critical,
        color: '#ef4444',
        governance_gaps: postureData.governance_gaps_by_risk?.critical || 0
      },
      { 
        name: 'High', 
        value: postureData.by_risk.high,
        color: '#f97316',
        governance_gaps: postureData.governance_gaps_by_risk?.high || 0
      },
      { 
        name: 'Medium', 
        value: postureData.by_risk.medium,
        color: '#eab308',
        governance_gaps: postureData.governance_gaps_by_risk?.medium || 0
      },
      { 
        name: 'Low', 
        value: postureData.by_risk.low,
        color: '#22c55e',
        governance_gaps: postureData.governance_gaps_by_risk?.low || 0
      }
    ];
  }, [postureData]);

  const handleClick = (data, index) => {
    const segment = chartData[index];
    onSegmentClick?.(segment);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-96">Loading graph...</div>;
  }

  return (
    <div className="bg-card p-6 rounded-lg border border-border">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">Decision Authority Overview</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Risk distribution across {postureData?.total_decisions} decisions
        </p>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, value }) => `${name}: ${value}`}
            outerRadius={150}
            fill="#8884d8"
            dataKey="value"
            onClick={handleClick}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>

      {/* Governance Gaps */}
      {postureData?.governance_gaps > 0 && (
        <div className="mt-4 p-4 bg-warning/10 border border-warning/20 rounded-lg">
          <div className="flex items-center space-x-2">
            <Icon name="AlertTriangle" size={20} className="text-warning" />
            <div>
              <p className="text-sm font-medium text-warning">
                {postureData.governance_gaps} Governance Gaps Detected
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                High-risk decisions without defined governance controls
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
```

---

### 2.2 DecisionInventoryTable

**File:** `src/pages/decision-posture-dashboard/components/DecisionInventoryTable.jsx`

**Purpose:** Table view of all decisions with filters and search

**Props:**

```typescript
interface DecisionInventoryTableProps {
  onDecisionClick?: (decision: Decision) => void;
}
```

**Data Dependencies:**
- `useDecisions()` - Fetch decisions with filters

**Features:**
1. Search by name, workflow, owner
2. Filter by risk, authority, governance, status
3. Sort by any column
4. Pagination (100 rows/page, max 1000)
5. Click row → open detail panel

**Columns:**
- Workflow Name
- Decision Types (badges)
- Authority Level
- Data Scope (badges)
- Governance Status (badge with color)
- Owner
- Actions (View button)

**Implementation:** (Already exists in template, needs data binding)

```jsx
// Template version uses hardcoded data
const decisions = [ /* mock */ ];

// Sentry version uses SWR hook
const { decisions, totalCount, isLoading } = useDecisions();
```

---

### 2.3 AuthorityMatrix

**File:** `src/pages/decision-posture-dashboard/components/AuthorityMatrix.jsx`

**Purpose:** Matrix showing which workflows access which data classes

**Props:**

```typescript
interface AuthorityMatrixProps {
  onCellClick?: (workflow: string, dataClass: string) => void;
}
```

**Data Dependencies:**
- `useAuthorityMatrix()` - Fetch matrix data

**Query:**

```sql
-- Get matrix of workflows × data classes
SELECT 
  workflow,
  data_classes,
  authority_level,
  risk_level
FROM decisions
WHERE status = 'production';
```

**Layout:**
- Rows: Workflows
- Columns: Data classes (public, internal, sensitive, regulated)
- Cells: ✓ (allowed), ✗ (disallowed), ? (unknown)
- Highlight: High-risk combinations (irreversible + regulated)

**Implementation:** (Template exists, needs data binding)

---

### 2.4 TopExposures

**File:** `src/pages/decision-posture-dashboard/components/TopExposures.jsx`

**Purpose:** List of top high-risk decisions requiring attention

**Props:**

```typescript
interface TopExposuresProps {
  limit?: number; // Default 10
  onExposureClick?: (decision: Decision) => void;
}
```

**Data Dependencies:**
- `useTopExposures(limit)` - Fetch top exposures

**Query:**

```sql
-- Get top high-risk decisions
SELECT *
FROM decisions
WHERE risk_level IN ('critical', 'high')
  AND governance_state != 'governed'
  AND status = 'production'
ORDER BY
  CASE risk_level WHEN 'critical' THEN 1 WHEN 'high' THEN 2 END,
  created_at DESC
LIMIT 10;
```

**Card Layout:**

```
┌─────────────────────────────────────────┐
│ ⚠️ Customer Onboarding Approval         │
│ Risk: CRITICAL | Authority: Irreversible│
│ Data: Regulated, PII                    │
│ Governance: Missing                     │
│ [View Details →]                        │
└─────────────────────────────────────────┘
```

---

### 2.5 DecisionPathDetail

**File:** `src/pages/decision-posture-dashboard/components/DecisionPathDetail.jsx`

**Purpose:** Right-side panel showing decision details

**Props:**

```typescript
interface DecisionPathDetailProps {
  decisionId: string;
  isOpen: boolean;
  onClose: () => void;
}
```

**Data Dependencies:**
- `useDecision(decisionId)` - Fetch decision details
- `useRelatedDecisions(decisionId)` - Fetch related decisions

**Sections:**
1. **Header:** Name, workflow, status
2. **Authority:** Level, type, data classes
3. **Governance:** State, owner, last reviewed
4. **Tools:** List of tools invoked
5. **Data Access:** Data classes accessed
6. **Related Decisions:** Other decisions in same workflow
7. **Actions:** Edit, Delete, Export

**Implementation:**

```jsx
const DecisionPathDetail = ({ decisionId, isOpen, onClose }) => {
  const { data: decision, isLoading } = useDecision(decisionId);
  const { data: relatedDecisions } = useRelatedDecisions(decisionId);

  if (!isOpen) return null;

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-card border-l border-border shadow-lg overflow-y-auto z-50">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">{decision?.name}</h2>
          <Button variant="ghost" size="sm" iconName="X" onClick={onClose} />
        </div>

        {/* Workflow */}
        <div className="mb-4">
          <label className="text-sm text-muted-foreground">Workflow</label>
          <p className="text-foreground font-medium">{decision?.workflow}</p>
        </div>

        {/* Authority & Risk */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-sm text-muted-foreground">Authority</label>
            <Badge color={getAuthorityColor(decision?.authority_level)}>
              {decision?.authority_level}
            </Badge>
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Risk</label>
            <Badge color={getRiskColor(decision?.risk_level)}>
              {decision?.risk_level}
            </Badge>
          </div>
        </div>

        {/* Governance */}
        <div className="mb-4">
          <label className="text-sm text-muted-foreground">Governance</label>
          <Badge color={getGovernanceColor(decision?.governance_state)}>
            {decision?.governance_state}
          </Badge>
          {decision?.owner && (
            <p className="text-sm mt-1">Owner: {decision.owner}</p>
          )}
        </div>

        {/* Data Classes */}
        <div className="mb-4">
          <label className="text-sm text-muted-foreground">Data Access</label>
          <div className="flex flex-wrap gap-1 mt-1">
            {decision?.data_classes?.map(dc => (
              <Badge key={dc} color={getDataClassColor(dc)}>{dc}</Badge>
            ))}
          </div>
        </div>

        {/* Tools */}
        <div className="mb-4">
          <label className="text-sm text-muted-foreground">Tools Invoked</label>
          <ul className="list-disc list-inside mt-1">
            {decision?.tools_invoked?.map(tool => (
              <li key={tool} className="text-sm">{tool}</li>
            ))}
          </ul>
        </div>

        {/* Related Decisions */}
        {relatedDecisions?.length > 0 && (
          <div className="mb-4">
            <label className="text-sm text-muted-foreground">Related Decisions</label>
            <ul className="mt-1 space-y-2">
              {relatedDecisions.map(rd => (
                <li key={rd.id} className="text-sm hover:underline cursor-pointer">
                  {rd.name}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Actions */}
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" iconName="Edit">Edit</Button>
          <Button variant="outline" size="sm" iconName="Download">Export</Button>
        </div>
      </div>
    </div>
  );
};
```

---

### 2.6 MetricsCard

**File:** `src/pages/decision-posture-dashboard/components/MetricsCard.jsx`

**Purpose:** Display key metric with icon and trend

**Props:**

```typescript
interface MetricsCardProps {
  title: string;
  value: string | number;
  icon: string; // lucide-react icon name
  color?: 'primary' | 'success' | 'warning' | 'error' | 'accent';
  change?: string; // e.g. "+8.2%"
  changeType?: 'increase' | 'decrease' | 'neutral';
}
```

**Implementation:** (Already exists in template, no changes needed)

---

## 3. UI Components (Reused from Template)

### 3.1 Button

**File:** `src/components/ui/Button.jsx`

**Props:**

```typescript
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  iconName?: string; // lucide-react icon
  children?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}
```

**Usage:**

```jsx
<Button variant="outline" size="sm" iconName="RefreshCw">
  Refresh
</Button>
```

---

### 3.2 Input

**File:** `src/components/ui/Input.jsx`

**Props:**

```typescript
interface InputProps {
  type?: 'text' | 'email' | 'password' | 'search' | 'number';
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  className?: string;
}
```

---

### 3.3 Select

**File:** `src/components/ui/Select.jsx`

**Props:**

```typescript
interface SelectProps {
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}
```

---

### 3.4 Badge

**Purpose:** Display status badges with color coding

**Implementation:** (NEW component)

```jsx
const Badge = ({ children, color = 'default' }) => {
  const colors = {
    default: 'bg-muted text-muted-foreground',
    primary: 'bg-primary/10 text-primary border-primary/20',
    success: 'bg-success/10 text-success border-success/20',
    warning: 'bg-warning/10 text-warning border-warning/20',
    error: 'bg-error/10 text-error border-error/20',
    accent: 'bg-accent/10 text-accent border-accent/20'
  };

  return (
    <span className={`px-2 py-1 text-xs rounded-md border ${colors[color]}`}>
      {children}
    </span>
  );
};
```

---

## 4. New Components to Build

### 4.1 DiscoveryForm (NEW)

**File:** `src/pages/discovery/components/DiscoveryForm.jsx`

**Purpose:** Form to start new discovery job

**Fields:**
- Source type: GitHub | GitLab | Upload
- Repository URL (for GitHub/GitLab)
- File upload (for Upload)
- Target framework: LangChain | OpenAI | Anthropic | Auto-detect

**Validation:**
- Required: source type, repository URL or file
- URL format validation
- File size limit: 100MB

---

### 4.2 JobsList (NEW)

**File:** `src/pages/discovery/components/JobsList.jsx`

**Purpose:** List of all discovery jobs with status

**Columns:**
- Job ID
- Created At
- Source (GitHub, GitLab, Upload)
- Status (pending, running, complete, failed)
- Progress (% complete)
- Decisions Found
- Actions (View Results, Re-run, Delete)

---

### 4.3 JobStatusCard (NEW)

**File:** `src/pages/discovery/components/JobStatusCard.jsx`

**Purpose:** Display status of a single discovery job

**Sections:**
- Progress bar
- Status (pending, running, complete, failed)
- Elapsed time
- Results summary (decisions found, workflows analyzed)
- Logs/errors

---

## 5. Implementation Priority

### Phase 1A (MVP - Week 1):
1. ✅ Decision Posture Dashboard (reuse template)
2. ✅ MetricsCard (reuse template)
3. ✅ DecisionInventoryTable (bind to Supabase)
4. 🆕 DecisionAuthorityGraph (NEW component)
5. ✅ DecisionPathDetail (bind to Supabase)

### Phase 1B (Week 2):
6. ✅ AuthorityMatrix (bind to Supabase)
7. ✅ TopExposures (bind to Supabase)
8. 🆕 DiscoveryPage (NEW page)
9. 🆕 DiscoveryForm (NEW component)
10. 🆕 JobsList (NEW component)

### Phase 1C (Week 3):
11. 🆕 DecisionDetailPage (NEW page)
12. 🆕 JobStatusCard (NEW component)
13. 🆕 Badge (NEW UI component)

---

## Next Steps

- ✅ Component specifications complete
- → Session 4: Backend implementation
- → Session 5: ADRs and validation

---

**Status:** 🟢 Component Specification Complete

---

