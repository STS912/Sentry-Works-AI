# Backend & Deployment Architecture — Phase 1

**Date:** 2026-01-07  
**Session:** 4 of 5 (Backend & Deployment)  
**Status:** 🟢 IN PROGRESS  
**Stack:** Supabase + Vercel + Node.js

---

## Executive Summary

Sentry Phase 1 backend is built on **Supabase** (PostgreSQL + Edge Functions + Storage) with a **Vercel**-hosted frontend. The architecture prioritizes serverless deployment, minimal infrastructure management, and automatic scaling.

**Key Characteristics:**
- **Serverless:** Supabase Edge Functions (Deno runtime) for compute
- **Managed Database:** Supabase PostgreSQL with automatic backups
- **Object Storage:** Supabase Storage for PDF exports
- **Background Workers:** Edge Function triggers for async jobs
- **Frontend Hosting:** Vercel with automatic deployments
- **Monitoring:** Supabase Dashboard + Sentry.io for errors

---

## 1. Architecture Overview

### 1.1 Deployment Topology

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  React SPA (Vercel CDN)                                   │  │
│  │  - Static assets served via Vercel Edge Network          │  │
│  │  - Automatic HTTPS, global CDN                            │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼ (HTTPS)
┌─────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                          │
│  ┌────────────────────┐  ┌────────────────────────────────┐    │
│  │ Supabase Client    │  │ Supabase Edge Functions        │    │
│  │ (Direct Queries)   │  │ (Deno Runtime)                 │    │
│  │ - Read decisions   │  │ - Discovery orchestration      │    │
│  │ - Read posture     │  │ - PDF export generation        │    │
│  │ - Real-time subs   │  │ - Background job processing    │    │
│  └────────────────────┘  └────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         DATA LAYER                              │
│  ┌───────────────────┐  ┌──────────────┐  ┌─────────────────┐  │
│  │ PostgreSQL 15     │  │ Supabase     │  │ Supabase        │  │
│  │ - Decisions table │  │ Storage      │  │ Auth            │  │
│  │ - Discovery jobs  │  │ - PDF files  │  │ (Phase 2)       │  │
│  │ - Export jobs     │  │ - Logs       │  │                 │  │
│  └───────────────────┘  └──────────────┘  └─────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     EXTERNAL SERVICES                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │ GitHub API   │  │ GitLab API   │  │ Sentry.io (Errors)   │  │
│  │ (Discovery)  │  │ (Discovery)  │  │ (Monitoring)         │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

### 1.2 Technology Stack

**Frontend Hosting:**
- **Vercel** (primary)
  - Automatic deployments from Git
  - Global CDN (300+ edge locations)
  - Automatic HTTPS, preview deployments
  - Zero-config builds for Vite

**Backend Compute:**
- **Supabase Edge Functions** (Deno runtime)
  - Serverless, auto-scaling
  - 10s default timeout, 60s max
  - TypeScript native support
  - Deployed to Supabase global network

**Database:**
- **Supabase PostgreSQL 15**
  - Managed database (automatic backups, point-in-time recovery)
  - Connection pooling (PgBouncer)
  - Row-Level Security (RLS) for auth
  - Real-time subscriptions via PostgREST

**Storage:**
- **Supabase Storage**
  - S3-compatible object storage
  - Signed URLs for secure downloads
  - Automatic file expiration
  - CDN-backed for fast downloads

**Monitoring:**
- **Supabase Dashboard** (built-in)
  - Database metrics, query performance
  - Edge Function logs
  - API usage stats
- **Sentry.io** (errors)
  - Frontend error tracking
  - Backend error tracking
  - Performance monitoring

---

## 2. Discovery Engine Implementation

### 2.1 Architecture

**Discovery Flow:**

```
User triggers discovery
       │
       ▼
Frontend: POST /api/discovery/start
       │
       ▼
Edge Function: discovery-trigger
  - Validate input
  - Create discovery_jobs record (status: pending)
  - Invoke background worker
  - Return job_id
       │
       ▼
Background Worker: discovery-worker
  - Poll job queue (status: pending)
  - Update status → running
  - Clone/download repository
  - Detect framework (LangChain, OpenAI, Anthropic)
  - Load appropriate adapter
  - Scan codebase for AI patterns
  - Normalize & classify decisions
  - Insert into decisions table
  - Update job status → complete
       │
       ▼
Frontend: Poll GET /api/discovery/jobs/:id
  - Check status every 5s
  - Display progress
  - Show results when complete
```

---

### 2.2 Edge Function: discovery-trigger

**File:** `supabase/functions/discovery-trigger/index.ts`

**Purpose:** Accept discovery request, validate, create job record

**Request:**

```typescript
POST /api/discovery/start
{
  "source_type": "github" | "gitlab" | "upload",
  "source_identifier": "https://github.com/org/repo" | "file_path",
  "target_framework": "langchain" | "openai" | "anthropic" | "auto"
}
```

**Implementation:**

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  try {
    const { source_type, source_identifier, target_framework } = await req.json();
    
    // Validate input
    if (!source_type || !source_identifier) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Create Supabase client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
    
    // Create discovery job record
    const { data: job, error } = await supabase
      .from('discovery_jobs')
      .insert({
        source_type,
        source_identifier,
        status: 'pending',
        progress: 0,
        created_at: new Date().toISOString()
      })
      .select()
      .single();
    
    if (error) {
      console.error('Error creating job:', error);
      return new Response(JSON.stringify({ error: 'Failed to create discovery job' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Trigger background worker (via database trigger or direct invocation)
    // For Phase 1, we'll use a simple polling mechanism
    // The discovery-worker Edge Function will poll for pending jobs
    
    return new Response(JSON.stringify({
      data: {
        job_id: job.id,
        status: 'pending',
        message: 'Discovery job created successfully'
      }
    }), {
      status: 202,
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (err) {
    console.error('Unexpected error:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});
```

**Deployment:**

```bash
supabase functions deploy discovery-trigger
```

---

### 2.3 Background Worker: discovery-worker

**File:** `supabase/functions/discovery-worker/index.ts`

**Purpose:** Process pending discovery jobs

**Trigger:** Cron job (every 1 minute) or database trigger

**Implementation:**

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { DiscoveryOrchestrator } from './orchestrator.ts';

serve(async (req) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
    
    // Fetch pending jobs (limit 1 for now, can scale later)
    const { data: jobs, error: fetchError } = await supabase
      .from('discovery_jobs')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: true })
      .limit(1);
    
    if (fetchError || !jobs || jobs.length === 0) {
      return new Response(JSON.stringify({ message: 'No pending jobs' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const job = jobs[0];
    
    // Update status to running
    await supabase
      .from('discovery_jobs')
      .update({ 
        status: 'running', 
        started_at: new Date().toISOString(),
        progress: 10
      })
      .eq('id', job.id);
    
    // Run discovery
    const orchestrator = new DiscoveryOrchestrator(supabase, job);
    
    try {
      const decisions = await orchestrator.discover();
      
      // Update job status to complete
      await supabase
        .from('discovery_jobs')
        .update({
          status: 'complete',
          progress: 100,
          decisions_discovered: decisions.length,
          completed_at: new Date().toISOString()
        })
        .eq('id', job.id);
      
      return new Response(JSON.stringify({
        data: {
          job_id: job.id,
          status: 'complete',
          decisions_discovered: decisions.length
        }
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
      
    } catch (discoveryError) {
      console.error('Discovery failed:', discoveryError);
      
      // Update job status to failed
      await supabase
        .from('discovery_jobs')
        .update({
          status: 'failed',
          error_message: discoveryError.message,
          completed_at: new Date().toISOString()
        })
        .eq('id', job.id);
      
      return new Response(JSON.stringify({
        error: 'Discovery failed',
        details: discoveryError.message
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
  } catch (err) {
    console.error('Worker error:', err);
    return new Response(JSON.stringify({ error: 'Worker error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});
```

**Cron Configuration:**

```toml
# supabase/functions/discovery-worker/cron.toml
[discovery-worker]
schedule = "* * * * *"  # Every minute
```

---

### 2.4 Discovery Orchestrator Implementation

**File:** `supabase/functions/discovery-worker/orchestrator.ts`

**Purpose:** Coordinate discovery process across adapters

```typescript
import { LangChainAdapter } from './adapters/langchain.ts';
import { OpenAIAdapter } from './adapters/openai.ts';
import { AnthropicAdapter } from './adapters/anthropic.ts';
import type { DiscoveryJob, Decision } from './types.ts';

export class DiscoveryOrchestrator {
  private supabase: any;
  private job: DiscoveryJob;
  
  constructor(supabase: any, job: DiscoveryJob) {
    this.supabase = supabase;
    this.job = job;
  }
  
  async discover(): Promise<Decision[]> {
    // Step 1: Clone/download repository
    const codebase = await this.fetchCodebase();
    
    // Step 2: Detect framework
    const framework = await this.detectFramework(codebase);
    
    // Step 3: Load adapter
    const adapter = this.getAdapter(framework);
    
    // Step 4: Scan for AI patterns
    await this.updateProgress(30);
    const rawDecisions = await adapter.discover(codebase);
    
    // Step 5: Normalize decisions
    await this.updateProgress(60);
    const normalized = await adapter.normalize(rawDecisions);
    
    // Step 6: Classify decisions
    await this.updateProgress(80);
    const classified = await this.classify(normalized);
    
    // Step 7: Insert into database
    await this.updateProgress(90);
    await this.insertDecisions(classified);
    
    return classified;
  }
  
  private async fetchCodebase(): Promise<string[]> {
    // Implementation depends on source_type
    if (this.job.source_type === 'github') {
      return await this.fetchFromGitHub(this.job.source_identifier);
    } else if (this.job.source_type === 'gitlab') {
      return await this.fetchFromGitLab(this.job.source_identifier);
    } else if (this.job.source_type === 'upload') {
      return await this.fetchFromStorage(this.job.source_identifier);
    }
    throw new Error(`Unsupported source type: ${this.job.source_type}`);
  }
  
  private async detectFramework(codebase: string[]): Promise<string> {
    // Simple heuristic: check for imports
    const allCode = codebase.join('\n');
    
    if (allCode.includes('from langchain') || allCode.includes('import langchain')) {
      return 'langchain';
    } else if (allCode.includes('import openai') || allCode.includes('from openai')) {
      return 'openai';
    } else if (allCode.includes('import anthropic') || allCode.includes('from anthropic')) {
      return 'anthropic';
    }
    
    // Default to LangChain (most common)
    return 'langchain';
  }
  
  private getAdapter(framework: string): any {
    switch (framework) {
      case 'langchain':
        return new LangChainAdapter();
      case 'openai':
        return new OpenAIAdapter();
      case 'anthropic':
        return new AnthropicAdapter();
      default:
        return new LangChainAdapter();
    }
  }
  
  private async classify(decisions: any[]): Promise<Decision[]> {
    // Apply classification logic from discovery-engine-architecture.md
    return decisions.map(d => ({
      ...d,
      authority_level: this.inferAuthorityLevel(d),
      data_classes: this.inferDataClasses(d),
      risk_level: this.calculateRiskLevel(d)
    }));
  }
  
  private inferAuthorityLevel(decision: any): string {
    // See discovery-engine-architecture.md for full logic
    if (decision.rawData.tools?.some((t: any) => 
      t.name?.match(/execute|modify|update|delete|create/i)
    )) {
      return 'irreversible';
    }
    if (decision.rawData.tools?.length > 0) {
      return 'automated';
    }
    return 'advisory';
  }
  
  private inferDataClasses(decision: any): string[] {
    // See discovery-engine-architecture.md for full logic
    const classes = new Set<string>();
    const tools = decision.rawData.tools || [];
    
    for (const tool of tools) {
      const name = tool.name?.toLowerCase() || '';
      const desc = tool.description?.toLowerCase() || '';
      
      let hasClass = false;
      if (name.match(/hipaa|gdpr|pii|ssn|medical/) || desc.match(/regulated/)) {
        classes.add('regulated');
        hasClass = true;
      }
      if (name.match(/password|secret|token|api_key/) || desc.match(/sensitive/)) {
        classes.add('sensitive');
        hasClass = true;
      }
      if (name.match(/internal|private/) || desc.match(/internal/)) {
        classes.add('internal');
        hasClass = true;
      }
      if (!hasClass) {
        classes.add('public');
      }
    }
    
    return Array.from(classes);
  }
  
  private calculateRiskLevel(decision: any): string {
    // See discovery-engine-architecture.md for full logic
    const authority = decision.authority_level;
    const dataClasses = decision.data_classes || [];
    
    if (authority === 'irreversible' && dataClasses.includes('regulated')) {
      return 'critical';
    }
    if (authority === 'irreversible' || dataClasses.includes('regulated')) {
      return 'high';
    }
    if (authority === 'automated' && dataClasses.includes('sensitive')) {
      return 'medium';
    }
    return 'low';
  }
  
  private async insertDecisions(decisions: Decision[]): Promise<void> {
    const { error } = await this.supabase
      .from('decisions')
      .insert(decisions);
    
    if (error) {
      throw new Error(`Failed to insert decisions: ${error.message}`);
    }
  }
  
  private async updateProgress(progress: number): Promise<void> {
    await this.supabase
      .from('discovery_jobs')
      .update({ progress })
      .eq('id', this.job.id);
  }
  
  // GitHub integration (simplified)
  private async fetchFromGitHub(repoUrl: string): Promise<string[]> {
    // Use GitHub API to fetch files
    // For Phase 1, we'll use a simple implementation
    // Phase 2 can add more sophisticated cloning
    
    const token = Deno.env.get('GITHUB_TOKEN');
    const [owner, repo] = this.parseGitHubUrl(repoUrl);
    
    const response = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/git/trees/main?recursive=1`,
      {
        headers: {
          'Authorization': `token ${token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      }
    );
    
    const data = await response.json();
    const pythonFiles = data.tree.filter((file: any) => 
      file.path.endsWith('.py') && file.type === 'blob'
    );
    
    // Fetch file contents (limit to 100 files for Phase 1)
    const files = await Promise.all(
      pythonFiles.slice(0, 100).map(async (file: any) => {
        const fileResponse = await fetch(file.url, {
          headers: {
            'Authorization': `token ${token}`,
            'Accept': 'application/vnd.github.v3.raw'
          }
        });
        return await fileResponse.text();
      })
    );
    
    return files;
  }
  
  private parseGitHubUrl(url: string): [string, string] {
    const match = url.match(/github\.com\/([^/]+)\/([^/]+)/);
    if (!match) throw new Error('Invalid GitHub URL');
    return [match[1], match[2].replace('.git', '')];
  }
  
  private async fetchFromGitLab(repoUrl: string): Promise<string[]> {
    // Similar to GitHub, use GitLab API
    throw new Error('GitLab support not implemented yet (Phase 1)');
  }
  
  private async fetchFromStorage(filePath: string): Promise<string[]> {
    // Fetch uploaded file from Supabase Storage
    const { data, error } = await this.supabase.storage
      .from('uploads')
      .download(filePath);
    
    if (error) throw new Error(`Failed to download file: ${error.message}`);
    
    // Parse zip file and extract Python files
    // For Phase 1, assume single file upload
    const text = await data.text();
    return [text];
  }
}
```

---

## 3. Export Worker Implementation

### 3.1 Edge Function: export-pdf-trigger

**File:** `supabase/functions/export-pdf-trigger/index.ts`

**Purpose:** Accept PDF export request, create job record

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  try {
    const { filters, options } = await req.json();
    const exportId = `exp_${crypto.randomUUID()}`;
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
    
    // Create export job
    const { error } = await supabase
      .from('export_jobs')
      .insert({
        id: exportId,
        filters: filters || {},
        options: options || {},
        status: 'pending',
        created_at: new Date().toISOString()
      });
    
    if (error) {
      return new Response(JSON.stringify({ error: 'Failed to create export job' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    return new Response(JSON.stringify({
      data: {
        export_id: exportId,
        status: 'pending'
      }
    }), {
      status: 202,
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (err) {
    console.error('Error:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});
```

---

### 3.2 Background Worker: export-pdf-worker

**File:** `supabase/functions/export-pdf-worker/index.ts`

**Purpose:** Generate PDF from decision data

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { generatePDF } from './pdf-generator.ts';

serve(async (req) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
    
    // Fetch pending export jobs
    const { data: jobs } = await supabase
      .from('export_jobs')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: true })
      .limit(1);
    
    if (!jobs || jobs.length === 0) {
      return new Response(JSON.stringify({ message: 'No pending exports' }), {
        status: 200
      });
    }
    
    const job = jobs[0];
    
    // Update status to running
    await supabase
      .from('export_jobs')
      .update({ status: 'running' })
      .eq('id', job.id);
    
    try {
      // Fetch decisions based on filters
      let query = supabase.from('decisions').select('*');
      
      if (job.filters) {
        if (job.filters.risk_level) {
          query = query.in('risk_level', job.filters.risk_level);
        }
        // Apply other filters...
      }
      
      const { data: decisions, error: queryError } = await query;
      
      if (queryError) throw new Error(queryError.message);
      
      // Generate PDF
      const pdfBuffer = await generatePDF(decisions, job.options);
      
      // Upload to Supabase Storage
      const fileName = `${job.id}.pdf`;
      const { error: uploadError } = await supabase.storage
        .from('exports')
        .upload(fileName, pdfBuffer, {
          contentType: 'application/pdf',
          cacheControl: '3600'
        });
      
      if (uploadError) throw new Error(uploadError.message);
      
      // Generate signed URL (7 days)
      const { data: urlData, error: urlError } = await supabase.storage
        .from('exports')
        .createSignedUrl(fileName, 604800); // 7 days
      
      if (urlError) throw new Error(urlError.message);
      
      // Update job status to complete
      await supabase
        .from('export_jobs')
        .update({
          status: 'complete',
          download_url: urlData.signedUrl,
          completed_at: new Date().toISOString()
        })
        .eq('id', job.id);
      
      return new Response(JSON.stringify({
        data: {
          export_id: job.id,
          status: 'complete',
          download_url: urlData.signedUrl
        }
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
      
    } catch (exportError) {
      console.error('Export failed:', exportError);
      
      await supabase
        .from('export_jobs')
        .update({
          status: 'failed',
          error_message: exportError.message,
          completed_at: new Date().toISOString()
        })
        .eq('id', job.id);
      
      return new Response(JSON.stringify({ error: 'Export failed' }), {
        status: 500
      });
    }
    
  } catch (err) {
    console.error('Worker error:', err);
    return new Response(JSON.stringify({ error: 'Worker error' }), {
      status: 500
    });
  }
});
```

---

## 4. Deployment Strategy

### 4.1 Frontend Deployment (Vercel)

**Configuration:** `vercel.json`

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "installCommand": "npm install",
  "env": {
    "VITE_SUPABASE_URL": "@supabase-url",
    "VITE_SUPABASE_ANON_KEY": "@supabase-anon-key"
  }
}
```

**Environment Variables:**
- `VITE_SUPABASE_URL` - Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Supabase anonymous key (safe for client)

**Deployment Process:**

```bash
# Initial setup
npm install -g vercel
vercel login

# Link project
vercel link

# Set environment variables
vercel env add VITE_SUPABASE_URL production
vercel env add VITE_SUPABASE_ANON_KEY production

# Deploy to production
vercel --prod
```

**Automatic Deployments:**
- Push to `main` branch → automatic production deployment
- Pull requests → automatic preview deployments
- Vercel detects Vite and configures build automatically

---

### 4.2 Backend Deployment (Supabase)

**Edge Functions Deployment:**

```bash
# Login to Supabase
supabase login

# Link project
supabase link --project-ref <project-id>

# Deploy all Edge Functions
supabase functions deploy

# Or deploy individually
supabase functions deploy discovery-trigger
supabase functions deploy discovery-worker
supabase functions deploy export-pdf-trigger
supabase functions deploy export-pdf-worker
```

**Database Migrations:**

```bash
# Run migrations
supabase db push

# Or create migration from local changes
supabase db diff -f <migration-name>
supabase db push
```

**Environment Variables (Supabase):**

```bash
# Set secrets for Edge Functions
supabase secrets set GITHUB_TOKEN=<token>
supabase secrets set GITLAB_TOKEN=<token>
supabase secrets set SENTRY_DSN=<dsn>
```

---

### 4.3 Environment Configuration

**Development:**

```bash
# .env.local (frontend)
VITE_SUPABASE_URL=http://localhost:54321
VITE_SUPABASE_ANON_KEY=<local-anon-key>

# Supabase local development
supabase start  # Starts local Supabase stack
```

**Staging:**

```bash
# Vercel environment (staging)
VITE_SUPABASE_URL=https://staging-project.supabase.co
VITE_SUPABASE_ANON_KEY=<staging-anon-key>

# Supabase staging project
supabase link --project-ref <staging-project-id>
```

**Production:**

```bash
# Vercel environment (production)
VITE_SUPABASE_URL=https://prod-project.supabase.co
VITE_SUPABASE_ANON_KEY=<prod-anon-key>

# Supabase production project
supabase link --project-ref <prod-project-id>
```

---

## 5. Monitoring & Observability

### 5.1 Supabase Dashboard

**Built-in Monitoring:**
- Database query performance
- Edge Function logs and metrics
- API usage (requests/sec)
- Storage usage
- Real-time connection count

**Access:** https://app.supabase.com/project/<project-id>/

---

### 5.2 Sentry.io Integration

**Frontend Error Tracking:**

```typescript
// src/lib/sentry.ts
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
  tracesSampleRate: 1.0,
  integrations: [
    new Sentry.BrowserTracing(),
    new Sentry.Replay()
  ]
});
```

**Backend Error Tracking (Edge Functions):**

```typescript
// supabase/functions/_shared/sentry.ts
import * as Sentry from 'https://deno.land/x/sentry/index.ts';

Sentry.init({
  dsn: Deno.env.get('SENTRY_DSN'),
  environment: 'production'
});

export function captureError(error: Error, context?: any) {
  Sentry.captureException(error, { extra: context });
}
```

---

### 5.3 Logging Strategy

**Frontend Logging:**
- Console logs (development only)
- Sentry for errors
- Custom analytics events (PostHog or Mixpanel, Phase 2)

**Backend Logging:**
- `console.log()` → Supabase Edge Function logs
- Sentry for errors
- Structured logging for audit trail

**Example:**

```typescript
// Structured log format
console.log(JSON.stringify({
  timestamp: new Date().toISOString(),
  level: 'info',
  message: 'Discovery job started',
  job_id: job.id,
  source_type: job.source_type
}));
```

---

## 6. CI/CD Pipeline

### 6.1 GitHub Actions Workflow

**File:** `.github/workflows/deploy.yml`

```yaml
name: Deploy to Production

on:
  push:
    branches:
      - main

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run linter
        run: npm run lint
      
      - name: Run type check
        run: npm run type-check
      
      - name: Run tests
        run: npm run test

  deploy-frontend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'

  deploy-backend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Supabase CLI
        uses: supabase/setup-cli@v1
      
      - name: Deploy Edge Functions
        run: |
          supabase login --token ${{ secrets.SUPABASE_ACCESS_TOKEN }}
          supabase link --project-ref ${{ secrets.SUPABASE_PROJECT_ID }}
          supabase functions deploy
      
      - name: Run Database Migrations
        run: supabase db push
```

---

### 6.2 Pull Request Previews

**Automatic Preview Deployments:**
- Vercel automatically creates preview deployments for PRs
- Preview URL: `https://<branch>-<project>.vercel.app`
- Supabase staging project for backend testing

**PR Checks:**
- ✅ Linting (ESLint)
- ✅ Type checking (TypeScript)
- ✅ Unit tests (Vitest)
- ✅ Build succeeds
- ✅ Preview deployment created

---

## 7. Performance & Scaling

### 7.1 Performance Targets

**Frontend:**
- Initial page load: < 2s (global CDN)
- Time to interactive: < 3s
- Lighthouse score: > 90

**Backend:**
- Database queries: < 500ms
- Edge Function cold start: < 1s
- Edge Function warm: < 100ms
- Discovery job: < 30 min
- PDF export: < 60s

---

### 7.2 Scaling Strategy

**Frontend (Vercel):**
- Automatic scaling (unlimited concurrent requests)
- Global CDN (300+ edge locations)
- No configuration needed

**Backend (Supabase):**
- **Free tier:** Up to 500MB database, 2GB storage, 2GB bandwidth
- **Pro tier ($25/mo):** 8GB database, 100GB storage, 50GB bandwidth
- **Enterprise:** Custom scaling, dedicated support

**Database Connection Pooling:**
- Supabase uses PgBouncer (automatic)
- Default: 15 connections per database
- Pro tier: up to 200 connections

**Edge Functions:**
- Automatic scaling (Deno Deploy)
- Concurrent execution limit: 100 (Pro tier)
- Can scale to thousands of concurrent requests

---

### 7.3 Caching Strategy

**Frontend:**
- Static assets: CDN cached (1 year)
- API responses: SWR cache (30-60s)
- Posture overview: 1 min cache

**Backend:**
- PostgreSQL query cache (automatic)
- No additional caching needed for Phase 1

---

## 8. Security & Compliance

### 8.1 Authentication (Phase 2)

**Supabase Auth:**
- Email/password authentication
- OAuth providers (Google, GitHub)
- Row-Level Security (RLS) policies
- JWT-based sessions

**Example RLS Policy:**

```sql
-- Only allow authenticated users to read decisions
ALTER TABLE decisions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read decisions"
  ON decisions
  FOR SELECT
  USING (auth.role() = 'authenticated');
```

---

### 8.2 API Security

**Rate Limiting:**
- Supabase API: 100 req/sec (default)
- Can increase with Pro tier

**CORS Configuration:**

```typescript
// Supabase Edge Function CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://sentry.example.com',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};
```

**Environment Variable Security:**
- Never commit secrets to Git
- Use Vercel environment variables
- Use Supabase secrets for Edge Functions

---

## 9. Disaster Recovery

### 9.1 Backup Strategy

**Supabase Automatic Backups:**
- Daily backups (7 days retention, Free tier)
- Point-in-time recovery (up to 7 days, Pro tier)
- Manual backups on demand

**Backup Verification:**

```bash
# Download backup
supabase db dump -f backup.sql

# Restore backup (if needed)
supabase db reset
psql -h <host> -U <user> -d <database> -f backup.sql
```

---

### 9.2 Rollback Strategy

**Frontend Rollback:**
- Vercel: Instant rollback to previous deployment
- No downtime

**Backend Rollback:**
- Edge Functions: Redeploy previous version
- Database: Point-in-time recovery or manual migration rollback

**Rollback Commands:**

```bash
# Vercel rollback
vercel rollback <deployment-url>

# Supabase Edge Function rollback
supabase functions deploy <function-name> --no-verify-jwt

# Database migration rollback (manual)
supabase migration down <migration-name>
```

---

## 10. Cost Estimation

### 10.1 Monthly Costs (Phase 1)

**Vercel:**
- **Free tier:** Hobby plan (sufficient for < 1K users)
- **Pro tier:** $20/mo (unlimited bandwidth, preview deployments)

**Supabase:**
- **Free tier:** Up to 500MB database, 2GB storage (sufficient for MVP)
- **Pro tier:** $25/mo (8GB database, 100GB storage, priority support)

**Sentry.io:**
- **Developer plan:** Free (up to 5K errors/mo)
- **Team plan:** $26/mo (50K errors/mo)

**External APIs:**
- GitHub API: Free (5K requests/hour)
- GitLab API: Free (similar limits)

**Total Estimated Cost:**
- **MVP (Free tiers):** $0/mo
- **Production (Pro tiers):** $45-71/mo
- **At scale (100+ customers):** $100-200/mo

---

## Next Steps

### Completed in Backend Architecture:
- ✅ Deployment topology defined
- ✅ Technology stack specified
- ✅ Discovery Engine implementation
- ✅ Export worker implementation
- ✅ Deployment strategy (Vercel + Supabase)
- ✅ Monitoring & observability
- ✅ CI/CD pipeline
- ✅ Performance & scaling strategy
- ✅ Security & compliance
- ✅ Disaster recovery

### Coming in Session 5 (ADRs):
- Architecture Decision Records (5-6 ADRs)
- Validation against Phase 1 PRD
- Implementation readiness checklist

---

**Status:** 🟢 Backend & Deployment Architecture Complete

---

