# Frontend Architecture — Phase 1

**Date:** 2026-01-07  
**Session:** 3 of 5 (Frontend Architecture & Decision Authority Graph)  
**Status:** 🟢 IN PROGRESS  
**Stack:** Vite + React 18 + Redux Toolkit + Tailwind CSS

---

## Executive Summary

Sentry Phase 1 frontend is a **Single Page Application (SPA)** built with React, leveraging an existing template that provides 70-80% of required UI components. The architecture prioritizes the **Decision Authority Graph** as the primary "aha moment" visualization.

**Key Characteristics:**
- **Template-based:** Reuse existing `decision-posture-dashboard` components (80% coverage)
- **State Management:** Redux Toolkit for global state + SWR for data fetching
- **Data Layer:** Direct Supabase client access (no API middleware)
- **Routing:** React Router v6 (already in template)
- **Styling:** Tailwind CSS with existing design system

---

## 1. Architecture Overview

### 1.1 Template Assessment

**Template Location:** `specs/Website template dev/`

**Existing Decision Posture Components:**
- ✅ `DecisionPostureDashboard` - Main page layout
- ✅ `DecisionGraph` - Visual graph component (needs enhancement)
- ✅ `DecisionInventoryTable` - Decision table (needs data binding)
- ✅ `AuthorityMatrix` - Authority/permission matrix
- ✅ `MetricsCard` - Key metrics display
- ✅ `TopExposures` - High-risk exposure list
- ✅ `DecisionPathDetail` - Sidebar detail panel

**Reusability:** ~80% of UI components can be reused with data binding changes

---

### 1.2 Frontend Stack

```
┌─────────────────────────────────────────────────────────────┐
│                      PRESENTATION LAYER                     │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  React 18 Components                                  │  │
│  │  - Functional components + hooks                      │  │
│  │  - Template components (reused)                       │  │
│  │  - Custom Sentry components (new)                     │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      STATE MANAGEMENT                       │
│  ┌────────────────────┐  ┌────────────────────────────┐    │
│  │ Redux Toolkit      │  │ SWR (React Query alternative)│   │
│  │ - Global state     │  │ - Data fetching            │    │
│  │ - UI state         │  │ - Real-time subscriptions  │    │
│  │ - Filters          │  │ - Cache management         │    │
│  └────────────────────┘  └────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        DATA LAYER                           │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Supabase Client (Direct PostgreSQL Access)          │  │
│  │  - @supabase/supabase-js                             │  │
│  │  - Real-time subscriptions                           │  │
│  │  - Optimistic updates                                │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      STYLING & UI                           │
│  - Tailwind CSS 3.x                                         │
│  - Radix UI primitives (from template)                     │
│  - lucide-react icons                                       │
│  - Framer Motion (animations)                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Application Structure

### 2.1 Directory Structure

```
src/
├── App.jsx                      # Root component
├── Routes.jsx                   # Route definitions
├── index.jsx                    # Entry point
│
├── components/                  # Shared components
│   ├── ui/                      # UI primitives (from template)
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   ├── Header.jsx
│   │   ├── Sidebar.jsx
│   │   └── ...
│   ├── AppIcon.jsx             # Icon wrapper
│   ├── ErrorBoundary.jsx       # Error handling
│   └── ScrollToTop.jsx         # Scroll utility
│
├── pages/                       # Page components
│   ├── decision-posture-dashboard/    # ← PRIMARY PAGE (Phase 1)
│   │   ├── index.jsx                  # Main dashboard
│   │   └── components/
│   │       ├── DecisionGraph.jsx              # Visual graph
│   │       ├── DecisionInventoryTable.jsx     # Table view
│   │       ├── AuthorityMatrix.jsx            # Matrix view
│   │       ├── MetricsCard.jsx                # Key metrics
│   │       ├── TopExposures.jsx               # High-risk list
│   │       └── DecisionPathDetail.jsx         # Detail panel
│   │
│   ├── decision-detail/        # NEW: Decision detail page
│   │   └── index.jsx
│   │
│   ├── discovery/              # NEW: Discovery job page
│   │   └── index.jsx
│   │
│   └── NotFound.jsx           # 404 page
│
├── store/                      # NEW: Redux store
│   ├── index.js               # Store configuration
│   ├── slices/
│   │   ├── decisionsSlice.js  # Decisions state
│   │   ├── discoverySlice.js  # Discovery jobs state
│   │   ├── postureSlice.js    # Posture overview state
│   │   └── uiSlice.js         # UI state (sidebar, modals, etc.)
│   └── hooks.js               # Typed hooks
│
├── hooks/                      # NEW: Custom hooks
│   ├── useDecisions.js        # Fetch decisions (SWR)
│   ├── usePosture.js          # Fetch posture data (SWR)
│   ├── useDiscovery.js        # Discovery job polling
│   └── useSupabase.js         # Supabase client hook
│
├── lib/                        # NEW: Libraries
│   ├── supabase.js            # Supabase client setup
│   └── api.js                 # API utilities
│
├── styles/                     # Styles
│   ├── index.css              # Global styles
│   └── tailwind.css           # Tailwind directives
│
└── utils/                      # Utilities
    └── cn.js                   # Classname utility (from template)
```

**NEW directories:** `store/`, `hooks/`, `lib/` (rest are from template)

---

## 3. Page Structure

### 3.1 Decision Posture Dashboard (Primary Page)

**Route:** `/` or `/posture`

**File:** `src/pages/decision-posture-dashboard/index.jsx`

**Purpose:** Primary dashboard showing Decision Authority Graph and decision inventory

**Layout:**

```
┌────────────────────────────────────────────────────────────┐
│  Header (Global)                                           │
├──────┬─────────────────────────────────────────────────────┤
│      │  Breadcrumb: Decision Posture                       │
│      │                                                      │
│ Side │  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐              │
│ bar  │  │Total│  │Active│ │Ungovr│ │High │   [Refresh] │
│      │  │1,247│  │  89 │  │  34 │  │ Risk│   [Export]  │
│      │  └─────┘  └─────┘  └─────┘  └─────┘              │
│      │                                                      │
│      │  ┌──────────────────────────────────────────────┐  │
│      │  │ [Inventory] [Decision Graph] [Matrix] [Expo] │  │
│      │  ├──────────────────────────────────────────────┤  │
│      │  │                                              │  │
│      │  │   Active View Content:                      │  │
│      │  │   - Inventory: DecisionInventoryTable       │  │
│      │  │   - Graph: DecisionGraph (primary)          │  │
│      │  │   - Matrix: AuthorityMatrix                 │  │
│      │  │   - Exposures: TopExposures                 │  │
│      │  │                                              │  │
│      │  └──────────────────────────────────────────────┘  │
└──────┴─────────────────────────────────────────────────────┘
```

**Views:**
1. **Inventory** (default) - Table of all decisions
2. **Decision Graph** - Visual graph (PRIMARY "aha moment")
3. **Authority Matrix** - Permission matrix
4. **Top Exposures** - High-risk decisions list

---

### 3.2 Discovery Page (NEW)

**Route:** `/discovery`

**Purpose:** Start and monitor discovery jobs

**Components:**
- Discovery job form (GitHub, GitLab, Upload)
- Job status list
- Progress tracking
- Results summary

---

### 3.3 Decision Detail Page (NEW)

**Route:** `/decisions/:id`

**Purpose:** Detailed view of a single decision

**Components:**
- Decision metadata
- Authority and governance details
- Related decisions
- Tools invoked
- Data classes accessed
- History/audit trail

---

## 4. Component Mapping (Template → Sentry)

### 4.1 Direct Reuse (80% of template)

| Template Component | Sentry Use | Changes Needed |
|-------------------|------------|----------------|
| `Header` | Global header | ✅ No changes |
| `Sidebar` | Global sidebar | ✅ No changes |
| `Button` | UI primitive | ✅ No changes |
| `Input` | UI primitive | ✅ No changes |
| `Breadcrumb` | Navigation | ✅ No changes |
| `MetricsCard` | Key metrics display | 🔄 Update data source |
| `DecisionInventoryTable` | Decision table | 🔄 Bind to Supabase data |
| `AuthorityMatrix` | Matrix view | 🔄 Bind to Supabase data |
| `DecisionPathDetail` | Detail panel | 🔄 Bind to Supabase data |

---

### 4.2 Major Enhancements Needed

#### Component: `DecisionGraph`

**Template Version:** Basic static graph with hardcoded nodes

**Sentry Requirements:**
- Dynamic data from PostgreSQL
- Aggregate by risk level and authority level
- Interactive drill-downs
- Real-time updates

**Enhancement Strategy:** Replace with Decision Authority Graph (see Section 5)

---

#### Component: `DecisionInventoryTable`

**Template Version:** Hardcoded mock data

**Sentry Requirements:**
- Fetch from Supabase `decisions` table
- Real-time updates via subscriptions
- Filtering (risk, authority, governance, status)
- Sorting and pagination
- Search functionality

**Changes:**
```jsx
// Before (template):
const decisions = [ /* hardcoded mock data */ ];

// After (Sentry):
const { data: decisions, isLoading } = useDecisions({
  filters: { risk_level: ['high', 'critical'] },
  sort: 'risk_level.desc'
});
```

---

#### Component: `AuthorityMatrix`

**Template Version:** Static matrix with hardcoded values

**Sentry Requirements:**
- Dynamic from PostgreSQL aggregation
- Show which workflows access which data classes
- Highlight high-risk combinations (irreversible + regulated)

**Changes:**
```jsx
// Before (template):
const matrix = [ /* hardcoded 2D array */ ];

// After (Sentry):
const { data: matrix } = useAuthorityMatrix();
// Query: SELECT workflow, data_classes, authority_level FROM decisions
```

---

## 5. Decision Authority Graph Design

### 5.1 Purpose

The **Decision Authority Graph** is the primary "aha moment" visualization that shows:
- Total decisions grouped by risk level and authority level
- Governance gaps (missing governance for high-risk decisions)
- High-risk combinations (irreversible + regulated data)

**Target:** Executive dashboard that provides instant comprehension

---

### 5.2 Visual Design

**Layout:** Sunburst or Hierarchical Bubble Chart

```
               ┌─────────────────────────────────────┐
               │     Decision Authority Graph        │
               ├─────────────────────────────────────┤
               │                                     │
               │          ┌────────────┐            │
               │          │  CRITICAL  │            │
               │          │     5      │            │
               │          └────────────┘            │
               │                                     │
               │   ┌──────────────┐                │
               │   │    HIGH      │                 │
               │   │     23       │                 │
               │   └──────────────┘                 │
               │                                     │
               │            ┌──────────────────┐    │
               │            │     MEDIUM       │    │
               │            │       89         │    │
               │            └──────────────────┘    │
               │                                     │
               │                    ┌────────────┐  │
               │                    │    LOW     │  │
               │                    │    130     │  │
               │                    └────────────┘  │
               │                                     │
               │  Legend:                            │
               │  ■ Advisory  ■ Automated  ■ Irreversible │
               └─────────────────────────────────────┘
```

**Breakdown:**
- **Outer layer:** Risk level (critical, high, medium, low)
- **Inner layer:** Authority level (advisory, automated, irreversible)
- **Size:** Proportional to decision count
- **Color:** Risk level (red for critical, orange for high, etc.)

---

### 5.3 Data Query

**PostgreSQL Query:**

```sql
-- Get decision counts grouped by risk + authority
SELECT 
  risk_level,
  authority_level,
  COUNT(*) as count,
  COUNT(*) FILTER (WHERE governance_state = 'missing') as ungoverned_count
FROM decisions
WHERE status = 'production'
GROUP BY risk_level, authority_level
ORDER BY 
  CASE risk_level
    WHEN 'critical' THEN 1
    WHEN 'high' THEN 2
    WHEN 'medium' THEN 3
    WHEN 'low' THEN 4
  END,
  CASE authority_level
    WHEN 'irreversible' THEN 1
    WHEN 'automated' THEN 2
    WHEN 'advisory' THEN 3
  END;
```

**Result:**

```json
[
  { "risk_level": "critical", "authority_level": "irreversible", "count": 5, "ungoverned_count": 2 },
  { "risk_level": "high", "authority_level": "automated", "count": 18, "ungoverned_count": 5 },
  { "risk_level": "high", "authority_level": "irreversible", "count": 5, "ungoverned_count": 1 },
  // ...
]
```

---

### 5.4 React Component (NEW)

**File:** `src/pages/decision-posture-dashboard/components/DecisionAuthorityGraph.jsx`

```jsx
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { usePostureOverview } from '../../../../hooks/usePosture';

const DecisionAuthorityGraph = ({ onSegmentClick }) => {
  const { data: postureData, isLoading } = usePostureOverview();

  // Transform data for visualization
  const chartData = useMemo(() => {
    if (!postureData) return [];
    
    const { by_risk, by_authority } = postureData;
    
    return [
      { 
        name: 'Critical', 
        value: by_risk.critical, 
        color: '#ef4444',
        governance_gaps: postureData.governance_gaps_by_risk?.critical || 0
      },
      { 
        name: 'High', 
        value: by_risk.high, 
        color: '#f97316',
        governance_gaps: postureData.governance_gaps_by_risk?.high || 0
      },
      { 
        name: 'Medium', 
        value: by_risk.medium, 
        color: '#eab308',
        governance_gaps: postureData.governance_gaps_by_risk?.medium || 0
      },
      { 
        name: 'Low', 
        value: by_risk.low, 
        color: '#22c55e',
        governance_gaps: postureData.governance_gaps_by_risk?.low || 0
      }
    ];
  }, [postureData]);

  if (isLoading) {
    return <div className="flex items-center justify-center h-96">Loading...</div>;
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
            onClick={(data, index) => onSegmentClick?.(chartData[index])}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>

      {/* Governance Gaps Highlight */}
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

export default DecisionAuthorityGraph;
```

---

## 6. State Management

### 6.1 Redux Toolkit Store

**File:** `src/store/index.js`

```javascript
import { configureStore } from '@reduxjs/toolkit';
import decisionsReducer from './slices/decisionsSlice';
import discoveryReducer from './slices/discoverySlice';
import postureReducer from './slices/postureSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    decisions: decisionsReducer,
    discovery: discoveryReducer,
    posture: postureReducer,
    ui: uiReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false // For Supabase client
    })
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

---

### 6.2 State Slices

#### decisionsSlice.js

```javascript
import { createSlice } from '@reduxjs/toolkit';

const decisionsSlice = createSlice({
  name: 'decisions',
  initialState: {
    filters: {
      risk_level: [],
      authority_level: [],
      governance_state: [],
      status: 'production',
      search: ''
    },
    sort: { field: 'risk_level', order: 'desc' },
    pagination: { limit: 100, offset: 0 }
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.offset = 0; // Reset to first page
    },
    setSort: (state, action) => {
      state.sort = action.payload;
    },
    setPagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = {
        risk_level: [],
        authority_level: [],
        governance_state: [],
        status: 'production',
        search: ''
      };
      state.pagination.offset = 0;
    }
  }
});

export const { setFilters, setSort, setPagination, resetFilters } = decisionsSlice.actions;
export default decisionsSlice.reducer;
```

---

#### uiSlice.js

```javascript
import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarCollapsed: false,
    activeView: 'graph', // 'graph', 'inventory', 'matrix', 'exposures'
    selectedDecisionId: null,
    showDetailPanel: false,
    notifications: []
  },
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setActiveView: (state, action) => {
      state.activeView = action.payload;
    },
    selectDecision: (state, action) => {
      state.selectedDecisionId = action.payload;
      state.showDetailPanel = true;
    },
    closeDetailPanel: (state) => {
      state.showDetailPanel = false;
      state.selectedDecisionId = null;
    },
    addNotification: (state, action) => {
      state.notifications.push({
        id: Date.now(),
        ...action.payload
      });
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(
        n => n.id !== action.payload
      );
    }
  }
});

export const {
  toggleSidebar,
  setActiveView,
  selectDecision,
  closeDetailPanel,
  addNotification,
  removeNotification
} = uiSlice.actions;

export default uiSlice.reducer;
```

---

## 7. Data Fetching (SWR)

### 7.1 Custom Hooks

#### useDecisions.js

```javascript
import useSWR from 'swr';
import { useSelector } from 'react-redux';
import { supabase } from '../lib/supabase';

export function useDecisions() {
  const filters = useSelector(state => state.decisions.filters);
  const sort = useSelector(state => state.decisions.sort);
  const pagination = useSelector(state => state.decisions.pagination);

  const { data, error, mutate } = useSWR(
    ['decisions', filters, sort, pagination],
    async () => {
      let query = supabase
        .from('decisions')
        .select('*', { count: 'exact' });

      // Apply filters
      if (filters.risk_level.length > 0) {
        query = query.in('risk_level', filters.risk_level);
      }
      if (filters.authority_level.length > 0) {
        query = query.in('authority_level', filters.authority_level);
      }
      if (filters.governance_state.length > 0) {
        query = query.in('governance_state', filters.governance_state);
      }
      if (filters.status) {
        query = query.eq('status', filters.status);
      }
      if (filters.search) {
        query = query.or(`name.ilike.%${filters.search}%,workflow.ilike.%${filters.search}%`);
      }

      // Apply sorting
      query = query.order(sort.field, { ascending: sort.order === 'asc' });

      // Apply pagination
      query = query.range(
        pagination.offset,
        pagination.offset + pagination.limit - 1
      );

      const { data, error, count } = await query;

      if (error) throw error;

      return { data, count };
    },
    {
      revalidateOnFocus: false,
      refreshInterval: 30000 // Refresh every 30 seconds
    }
  );

  return {
    decisions: data?.data || [],
    totalCount: data?.count || 0,
    isLoading: !error && !data,
    isError: error,
    mutate
  };
}
```

---

#### usePostureOverview.js

```javascript
import useSWR from 'swr';
import { supabase } from '../lib/supabase';

export function usePostureOverview() {
  const { data, error, mutate } = useSWR(
    'posture-overview',
    async () => {
      // Call PostgreSQL function
      const { data, error } = await supabase
        .rpc('get_posture_overview');

      if (error) throw error;

      return data;
    },
    {
      revalidateOnFocus: false,
      refreshInterval: 60000 // Refresh every minute
    }
  );

  return {
    data,
    isLoading: !error && !data,
    isError: error,
    mutate
  };
}
```

---

## 8. Data Flow Patterns

### 8.1 Read Flow (Decisions)

```
User Action (Filter Change)
       │
       ▼
Redux Action (setFilters)
       │
       ▼
Redux Store (filters updated)
       │
       ▼
SWR Hook (useDecisions)
  - Detects filters change
  - Triggers revalidation
       │
       ▼
Supabase Client
  - Builds query with filters
  - Executes PostgreSQL query
       │
       ▼
PostgreSQL Database
  - Returns filtered results
       │
       ▼
SWR Cache
  - Updates cache
  - Triggers re-render
       │
       ▼
React Component
  - Displays updated data
```

**Performance:** < 500ms for most queries (with indexes)

---

### 8.2 Real-time Updates (Optional Phase 2)

```javascript
// Real-time subscription for decisions table
useEffect(() => {
  const subscription = supabase
    .channel('decisions-changes')
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'decisions'
    }, (payload) => {
      console.log('Decision changed:', payload);
      // Trigger SWR revalidation
      mutate();
    })
    .subscribe();

  return () => {
    subscription.unsubscribe();
  };
}, [mutate]);
```

---

## 9. Performance Optimization

### 9.1 Code Splitting

```javascript
// Lazy load pages
const DecisionPostureDashboard = lazy(() => import('./pages/decision-posture-dashboard'));
const DiscoveryPage = lazy(() => import('./pages/discovery'));
const DecisionDetailPage = lazy(() => import('./pages/decision-detail'));

// Routes with Suspense
<Suspense fallback={<LoadingSpinner />}>
  <Routes>
    <Route path="/" element={<DecisionPostureDashboard />} />
    <Route path="/discovery" element={<DiscoveryPage />} />
    <Route path="/decisions/:id" element={<DecisionDetailPage />} />
  </Routes>
</Suspense>
```

---

### 9.2 Memoization

```javascript
// Expensive calculations
const chartData = useMemo(() => {
  if (!decisions) return [];
  
  return decisions.map(d => ({
    name: d.name,
    risk: getRiskScore(d)
  }));
}, [decisions]);

// Callbacks
const handleFilterChange = useCallback((newFilters) => {
  dispatch(setFilters(newFilters));
}, [dispatch]);
```

---

### 9.3 Virtualization (for large tables)

```javascript
import { useVirtualizer } from '@tanstack/react-virtual';

// For DecisionInventoryTable with 1000+ rows
const rowVirtualizer = useVirtualizer({
  count: decisions.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 60, // Row height
  overscan: 10
});
```

---

## 10. Error Handling

### 10.1 Error Boundary

```jsx
<ErrorBoundary fallback={<ErrorFallback />}>
  <DecisionPostureDashboard />
</ErrorBoundary>
```

---

### 10.2 SWR Error Handling

```javascript
const { data, error } = useDecisions();

if (error) {
  return (
    <div className="p-4 bg-error/10 border border-error/20 rounded-lg">
      <p className="text-error">Failed to load decisions: {error.message}</p>
      <Button onClick={() => mutate()}>Retry</Button>
    </div>
  );
}
```

---

## Next Steps

### Completed in Frontend Architecture:
- ✅ Template assessment (80% reusable)
- ✅ Application structure defined
- ✅ Component mapping documented
- ✅ Decision Authority Graph designed
- ✅ State management (Redux + SWR)
- ✅ Data flow patterns specified
- ✅ Performance optimization strategies

### Coming in Session 4 (Backend):
- Discovery Engine implementation details
- Supabase Edge Functions
- Background job workers
- Deployment architecture

---

**Status:** 🟢 Frontend Architecture Complete

---

