# Discovery Engine Architecture — Phase 1

**Date:** 2026-01-07  
**Session:** 1 of 5 (System Architecture & Discovery Engine)  
**Status:** 🟢 IN PROGRESS  
**Target:** 80%+ coverage for LangChain, OpenAI, Anthropic

---

## Executive Summary

The **Discovery Engine** is the core intelligence layer that automatically detects AI decisions from source code using static analysis. It achieves **< 30 minute discovery** and **80%+ coverage** for well-defined workflows using a pluggable adapter pattern.

**Key Characteristics:**
- **Read-only:** No code execution, no runtime hooks
- **Framework-agnostic:** Pluggable adapters (LangChain, OpenAI, Anthropic first)
- **Normalization:** Framework-specific → Canonical decision schema
- **Classification:** Automated risk, authority, governance inference
- **Idempotent:** Safe to re-run, upsert semantics

---

## 1. Architecture Overview

### 1.1 Discovery Engine Components

```
┌──────────────────────────────────────────────────────────────────┐
│                    DISCOVERY ORCHESTRATOR                        │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Job Management                                            │  │
│  │  - Queue discovery jobs                                    │  │
│  │  - Track progress                                          │  │
│  │  - Handle retries                                          │  │
│  │  - Error recovery                                          │  │
│  └────────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Codebase Acquisition                                      │  │
│  │  - GitHub clone (via GitHub API)                           │  │
│  │  - GitLab clone (via GitLab API)                           │  │
│  │  - File upload (Phase 1: config files)                    │  │
│  │  - Local filesystem (dev mode)                            │  │
│  └────────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Adapter Coordination                                      │  │
│  │  - Determine which adapters to run                         │  │
│  │  - Parallel execution (when safe)                          │  │
│  │  - Collect results                                         │  │
│  │  - Aggregate coverage metrics                              │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
                              │
                              │ Delegates to
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                      FRAMEWORK ADAPTERS                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │  LangChain   │  │   OpenAI     │  │     Anthropic        │   │
│  │   Adapter    │  │   Adapter    │  │      Adapter         │   │
│  │              │  │              │  │                      │   │
│  │ - Agent      │  │ - API calls  │  │ - Claude API calls   │   │
│  │   detection  │  │ - Function   │  │ - Tool use           │   │
│  │ - Chain      │  │   calling    │  │ - Message API        │   │
│  │   detection  │  │ - Assistants │  │                      │   │
│  │ - Tool       │  │   API        │  │                      │   │
│  │   extraction │  │              │  │                      │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
│                                                                  │
│  Common Adapter Interface:                                      │
│  - detect(codebase): Promise<Decision[]>                        │
│  - getCoverage(): CoverageMetrics                               │
│  - getConfidence(decision): ConfidenceScore                     │
└──────────────────────────────────────────────────────────────────┘
                              │
                              │ Normalizes to
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│              NORMALIZATION & CLASSIFICATION LAYER                │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Schema Normalization                                      │  │
│  │  - Framework-specific → Canonical decision schema          │  │
│  │  - Extract: name, workflow, tools, data_classes           │  │
│  │  - Handle missing data (mark as 'unknown')                 │  │
│  └────────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Authority Level Inference                                 │  │
│  │  - advisory: Recommendations only                          │  │
│  │  - automated: Executes actions                             │  │
│  │  - irreversible: Automated + irreversible outcomes         │  │
│  │                                                            │  │
│  │  Heuristics:                                               │  │
│  │  - Check for approval keywords                             │  │
│  │  - Analyze tool capabilities (read vs write)               │  │
│  │  - Detect approval flows                                   │  │
│  └────────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Data Class Inference                                      │  │
│  │  - public: No sensitive data                               │  │
│  │  - internal: Company data                                  │  │
│  │  - sensitive: PII, credentials                             │  │
│  │  - regulated: GDPR, HIPAA, PCI                             │  │
│  │                                                            │  │
│  │  Heuristics:                                               │  │
│  │  - Database queries (table names, schemas)                 │  │
│  │  - API endpoints (URLs, parameters)                        │  │
│  │  - Environment variables (key names)                       │  │
│  │  - Common patterns (email, ssn, credit card)               │  │
│  └────────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Risk Level Calculation                                    │  │
│  │  - low: Advisory + public data                             │  │
│  │  - medium: Automated + internal data                       │  │
│  │  - high: Automated + sensitive data                        │  │
│  │  - critical: Irreversible + regulated data                 │  │
│  │                                                            │  │
│  │  Formula:                                                  │  │
│  │  risk = f(authority_level, data_classes, governance_state) │  │
│  └────────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Governance State Detection                                │  │
│  │  - defined: Has explicit governance config                 │  │
│  │  - missing: No governance config found                     │  │
│  │  - unknown: Insufficient data to determine                 │  │
│  │                                                            │  │
│  │  Heuristics:                                               │  │
│  │  - Check for approval flows                                │  │
│  │  - Check for audit logging                                 │  │
│  │  - Check for policy declarations                           │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
                              │
                              │ Writes to
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                         PERSISTENCE LAYER                        │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  PostgreSQL (Supabase)                                     │  │
│  │  - Upsert decisions (idempotent)                           │  │
│  │  - Update discovery_jobs (progress)                        │  │
│  │  - Store coverage metrics                                  │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
```

---

## 2. Discovery Orchestrator

### 2.1 Core Responsibilities

1. **Job Management**
   - Create `discovery_job` records
   - Update progress (0-100%)
   - Handle timeouts (300s Edge Function limit)
   - Retry on transient failures (3 attempts)

2. **Codebase Acquisition**
   - Clone GitHub repos (via GitHub API)
   - Clone GitLab repos (via GitLab API)
   - Read uploaded config files (Phase 1)
   - Access local filesystem (dev mode)

3. **Adapter Coordination**
   - Determine which adapters to run (based on framework detection)
   - Execute adapters (parallel when safe)
   - Aggregate results
   - Calculate overall coverage

4. **Error Handling**
   - Partial discovery allowed (best-effort)
   - Persist discovered decisions even if some adapters fail
   - Mark failed decisions as `governance_state = 'unknown'`

### 2.2 TypeScript Interface

```typescript
// discovery-orchestrator.ts

export interface DiscoveryOrchestrator {
  /**
   * Start a discovery job
   * @returns jobId for tracking progress
   */
  startDiscovery(config: DiscoveryConfig): Promise<string>;

  /**
   * Get discovery job status
   */
  getJobStatus(jobId: string): Promise<DiscoveryJobStatus>;

  /**
   * Cancel a running job
   */
  cancelJob(jobId: string): Promise<void>;
}

export interface DiscoveryConfig {
  // Source configuration
  source: {
    type: 'github' | 'gitlab' | 'upload' | 'local';
    identifier: string; // repo URL, file path, etc.
    options?: {
      branch?: string;
      path?: string; // optional subdirectory
      token?: string; // API token for private repos
    };
  };

  // Framework selection (auto-detect if not specified)
  frameworks?: ('langchain' | 'openai' | 'anthropic')[];

  // Discovery options
  options?: {
    includeDeprecated?: boolean; // default: false
    maxDecisions?: number; // default: 10000
    timeout?: number; // default: 1800 (30 min)
  };
}

export interface DiscoveryJobStatus {
  id: string;
  status: 'pending' | 'running' | 'complete' | 'failed';
  progress: number; // 0-100
  decisionsDiscovered: number;
  startedAt?: Date;
  completedAt?: Date;
  error?: string;
  
  // Coverage metrics
  coverage?: {
    langchain?: AdapterCoverage;
    openai?: AdapterCoverage;
    anthropic?: AdapterCoverage;
  };
}

export interface AdapterCoverage {
  decisionsFound: number;
  filesScanned: number;
  filesWithDecisions: number;
  confidenceAverage: number; // 0-1
  errors: string[];
}
```

### 2.3 Discovery Flow (Detailed)

```typescript
// Pseudo-code for discovery orchestration

async function runDiscovery(config: DiscoveryConfig): Promise<string> {
  // 1. Create discovery job record
  const job = await createDiscoveryJob({
    source_type: config.source.type,
    source_identifier: config.source.identifier,
    status: 'pending'
  });

  // 2. Start async worker (fire-and-forget)
  startAsyncWorker(async () => {
    try {
      // 2a. Update job status
      await updateJob(job.id, { status: 'running', started_at: new Date() });

      // 2b. Acquire codebase
      const codebase = await acquireCodebase(config.source);

      // 2c. Detect frameworks (if not specified)
      const frameworks = config.frameworks || await detectFrameworks(codebase);

      // 2d. Run adapters (parallel)
      const adapterResults = await Promise.all(
        frameworks.map(fw => runAdapter(fw, codebase))
      );

      // 2e. Aggregate decisions
      const allDecisions = adapterResults.flatMap(r => r.decisions);

      // 2f. Normalize & classify
      const normalizedDecisions = await Promise.all(
        allDecisions.map(d => normalizeAndClassify(d))
      );

      // 2g. Upsert to database (idempotent)
      await upsertDecisions(normalizedDecisions);

      // 2h. Update job status
      await updateJob(job.id, {
        status: 'complete',
        completed_at: new Date(),
        decisions_discovered: normalizedDecisions.length,
        progress: 100
      });

    } catch (error) {
      // 3. Handle errors
      await updateJob(job.id, {
        status: 'failed',
        error_message: error.message,
        completed_at: new Date()
      });
    }
  });

  // 4. Return job ID immediately
  return job.id;
}
```

### 2.4 Codebase Acquisition

```typescript
// codebase-acquisition.ts

export interface Codebase {
  rootPath: string;
  files: CodeFile[];
  metadata: {
    source: string;
    branch?: string;
    commit?: string;
    acquiredAt: Date;
  };
}

export interface CodeFile {
  path: string;
  content: string;
  language: 'typescript' | 'javascript' | 'python' | 'json' | 'yaml' | 'other';
  size: number;
}

export async function acquireCodebase(source: SourceConfig): Promise<Codebase> {
  switch (source.type) {
    case 'github':
      return acquireFromGitHub(source);
    case 'gitlab':
      return acquireFromGitLab(source);
    case 'upload':
      return acquireFromUpload(source);
    case 'local':
      return acquireFromLocal(source);
  }
}

async function acquireFromGitHub(source: SourceConfig): Promise<Codebase> {
  // Use GitHub API to avoid full git clone
  // GET /repos/{owner}/{repo}/git/trees/{branch}?recursive=1
  // GET /repos/{owner}/{repo}/contents/{path}
  
  const files = await fetchGitHubFiles({
    repo: source.identifier,
    branch: source.options?.branch || 'main',
    token: source.options?.token
  });

  return {
    rootPath: source.identifier,
    files: files.map(f => ({
      path: f.path,
      content: f.content,
      language: detectLanguage(f.path),
      size: f.size
    })),
    metadata: {
      source: 'github',
      branch: source.options?.branch,
      acquiredAt: new Date()
    }
  };
}

// Similar for GitLab, upload, local
```

**Optimization:**
- **GitHub API:** Use Trees API to avoid cloning (faster for Phase 1)
- **File Filtering:** Only fetch relevant files (.ts, .js, .py, config files)
- **Batch Fetching:** Parallelize file fetches (10 at a time)
- **Caching:** Cache fetched repos for 1 hour (avoid re-fetching on retry)

---

## 3. Framework Adapters

### 3.1 Adapter Interface (Specification)

**Canonical Source:** See `adapter-interface-specification.md` for complete interface definition.

```typescript
// framework-adapter.interface.ts
// See adapter-interface-specification.md for complete interface definition

/**
 * Framework Adapter Interface
 * 
 * All adapters must implement the FrameworkAdapter interface defined in
 * adapter-interface-specification.md (canonical source).
 * 
 * Key methods:
 * - detect(codebase, options?): Promise<RawDecision[]> - Detect decisions from code
 * - getCoverage(): AdapterCoverage - Get coverage metrics
 * - getConfidence(decision): number - Calculate confidence score (0-1)
 * - validate(): Promise<AdapterValidation> - Validate environment
 * - isFrameworkPresent?(codebase): Promise<boolean> - Auto-detect framework (optional)
 * 
 * Required properties:
 * - name: string - Adapter identifier (e.g., 'langchain')
 * - displayName: string - Human-readable name (e.g., 'LangChain')
 * - version: string - Semantic version (e.g., '1.0.0')
 * - supportedExtensions: string[] - File extensions (e.g., ['.py', '.ts'])
 * 
 * @see adapter-interface-specification.md for full interface definition
 */
import type { FrameworkAdapter } from './framework-adapter.interface';

export interface RawDecision {
  // Framework-specific raw data
  rawData: Record<string, any>;

  // Source location
  source: {
    file: string;
    line: number;
    column?: number;
    framework: string;
  };

  // Confidence (how sure we are this is a decision)
  confidence: number; // 0-1

  // Extraction metadata
  metadata: {
    detectionMethod: string; // 'ast-parsing' | 'pattern-match' | 'heuristic'
    warnings?: string[]; // any issues during extraction
  };
}
```

### 3.2 Adapter Coordination

```typescript
// adapter-coordinator.ts

export async function runAdapters(
  frameworks: string[],
  codebase: Codebase
): Promise<AdapterResult[]> {
  
  const adapters = frameworks.map(fw => getAdapter(fw));

  // Run adapters in parallel (safe because read-only)
  const results = await Promise.allSettled(
    adapters.map(adapter => runAdapter(adapter, codebase))
  );

  // Handle partial failures
  return results.map((result, i) => {
    if (result.status === 'fulfilled') {
      return result.value;
    } else {
      // Log error but don't fail entire discovery
      console.error(`Adapter ${adapters[i].name} failed:`, result.reason);
      return {
        adapter: adapters[i].name,
        decisions: [],
        coverage: { decisionsFound: 0, errors: [result.reason.message] }
      };
    }
  });
}

async function runAdapter(
  adapter: FrameworkAdapter,
  codebase: Codebase
): Promise<AdapterResult> {
  
  const startTime = Date.now();

  try {
    // Run detection
    const rawDecisions = await adapter.detect(codebase);

    // Get coverage metrics
    const coverage = adapter.getCoverage();

    return {
      adapter: adapter.name,
      decisions: rawDecisions,
      coverage,
      executionTime: Date.now() - startTime
    };

  } catch (error) {
    throw new Error(`Adapter ${adapter.name} failed: ${error.message}`);
  }
}
```

---

## 4. LangChain Adapter

### 4.1 Detection Strategy

LangChain is the most complex framework to analyze because of its config-driven and code-driven patterns.

**Detection Methods:**

1. **Agent Configuration Parsing**
   - Look for `AgentExecutor.from_agent_and_tools()`
   - Look for `initialize_agent()`
   - Extract agent type, tools, llm config

2. **Chain Configuration Parsing**
   - Look for `LLMChain()`, `SequentialChain()`, `RouterChain()`
   - Extract chain steps, routing logic

3. **Tool Declaration Extraction**
   - Look for `@tool` decorator
   - Look for `Tool()` constructor
   - Extract tool name, description, function signature

4. **Retrieval Configuration**
   - Look for `VectorStore`, `Retriever` usage
   - Extract data sources (Pinecone, Weaviate, etc.)

### 4.2 TypeScript Implementation (Pseudo-code)

```typescript
// langchain-adapter.ts

export class LangChainAdapter implements FrameworkAdapter {
  readonly name = 'langchain';

  async detect(codebase: Codebase): Promise<RawDecision[]> {
    const decisions: RawDecision[] = [];

    // Filter to Python files (LangChain is mostly Python)
    const pythonFiles = codebase.files.filter(f => f.language === 'python');

    for (const file of pythonFiles) {
      // Parse Python AST
      const ast = await parsePythonAST(file.content);

      // Detect agents
      const agentDecisions = this.detectAgents(ast, file);
      decisions.push(...agentDecisions);

      // Detect chains
      const chainDecisions = this.detectChains(ast, file);
      decisions.push(...chainDecisions);

      // Detect tools
      const toolDecisions = this.detectTools(ast, file);
      decisions.push(...toolDecisions);
    }

    return decisions;
  }

  private detectAgents(ast: PythonAST, file: CodeFile): RawDecision[] {
    const decisions: RawDecision[] = [];

    // Look for AgentExecutor.from_agent_and_tools()
    const agentCalls = ast.findCalls('AgentExecutor.from_agent_and_tools');

    for (const call of agentCalls) {
      const agent = call.arguments.get('agent');
      const tools = call.arguments.get('tools');
      const llm = call.arguments.get('llm');

      decisions.push({
        rawData: {
          type: 'langchain_agent',
          agentType: agent?.value,
          tools: tools?.elements.map(t => t.name),
          llm: llm?.attributes
        },
        source: {
          file: file.path,
          line: call.lineNumber,
          framework: 'langchain'
        },
        confidence: 0.9, // high confidence for explicit agent creation
        metadata: {
          detectionMethod: 'ast-parsing'
        }
      });
    }

    // Look for initialize_agent()
    const initAgentCalls = ast.findCalls('initialize_agent');
    // ... similar extraction logic

    return decisions;
  }

  private detectChains(ast: PythonAST, file: CodeFile): RawDecision[] {
    // Similar logic for LLMChain, SequentialChain, etc.
    // ...
  }

  private detectTools(ast: PythonAST, file: CodeFile): RawDecision[] {
    const decisions: RawDecision[] = [];

    // Look for @tool decorator
    const toolFunctions = ast.findDecorated('tool');

    for (const func of toolFunctions) {
      decisions.push({
        rawData: {
          type: 'langchain_tool',
          toolName: func.name,
          description: func.docstring,
          parameters: func.signature.parameters
        },
        source: {
          file: file.path,
          line: func.lineNumber,
          framework: 'langchain'
        },
        confidence: 1.0, // very high confidence for decorated functions
        metadata: {
          detectionMethod: 'ast-parsing'
        }
      });
    }

    // Look for Tool() constructor
    const toolConstructors = ast.findCalls('Tool');
    // ... similar extraction logic

    return decisions;
  }

  getCoverage(): AdapterCoverage {
    // Return metrics tracked during detection
    return {
      decisionsFound: this.decisionsCount,
      filesScanned: this.filesScanned,
      filesWithDecisions: this.filesWithDecisions,
      confidenceAverage: this.avgConfidence,
      errors: this.errors
    };
  }

  getConfidence(decision: RawDecision): number {
    // Confidence based on detection method
    if (decision.metadata.detectionMethod === 'ast-parsing') {
      return 0.9; // high confidence
    } else if (decision.metadata.detectionMethod === 'pattern-match') {
      return 0.7; // medium confidence
    } else {
      return 0.5; // low confidence (heuristic)
    }
  }
}
```

### 4.3 LangChain Detection Patterns

| Pattern | Example Code | Decision Type | Authority Level |
|---------|--------------|---------------|-----------------|
| **Agent with Tools** | `AgentExecutor.from_agent_and_tools(agent, tools)` | `trigger` | `automated` |
| **Tool Declaration** | `@tool def search_db(query): ...` | `trigger` | `automated` |
| **Chain** | `LLMChain(llm, prompt)` | `recommend` | `advisory` |
| **Retrieval** | `RetrievalQA.from_chain_type(llm, retriever)` | `trigger` | `automated` |

### 4.4 LangChain Coverage Target

**Goal:** 80%+ coverage for typical LangChain applications

**Coverage Breakdown:**
- ✅ Agent creation: 95% (explicit API calls)
- ✅ Tool declarations: 90% (decorators + constructors)
- ✅ Chains: 85% (major chain types)
- ⚠️ Dynamic chains: 50% (runtime-generated, harder to detect)
- ⚠️ Custom agents: 60% (non-standard patterns)

**Overall:** ~80% coverage for well-structured LangChain apps

---

## 5. OpenAI Adapter

### 5.1 Detection Strategy

OpenAI API is simpler than LangChain because it's primarily API calls.

**Detection Methods:**

1. **API Call Detection**
   - Look for `openai.ChatCompletion.create()`
   - Look for `openai.Completion.create()`
   - Look for `client.chat.completions.create()` (new SDK)

2. **Function Calling**
   - Detect `functions` parameter in API calls
   - Extract function schemas
   - Determine if functions are auto-executed

3. **Assistants API**
   - Look for `openai.beta.assistants.create()`
   - Look for `openai.beta.threads.runs.create()`
   - Extract tool configurations

4. **Fine-tuned Models**
   - Detect usage of fine-tuned model IDs
   - Extract training data references

### 5.2 TypeScript Implementation (Pseudo-code)

```typescript
// openai-adapter.ts

export class OpenAIAdapter implements FrameworkAdapter {
  readonly name = 'openai';

  async detect(codebase: Codebase): Promise<RawDecision[]> {
    const decisions: RawDecision[] = [];

    // Filter to TypeScript/JavaScript/Python files
    const relevantFiles = codebase.files.filter(f => 
      ['typescript', 'javascript', 'python'].includes(f.language)
    );

    for (const file of relevantFiles) {
      const ast = await parseAST(file);

      // Detect OpenAI API calls
      const apiCalls = this.detectOpenAICalls(ast, file);
      decisions.push(...apiCalls);

      // Detect function calling
      const functionCalls = this.detectFunctionCalling(ast, file);
      decisions.push(...functionCalls);

      // Detect Assistants API
      const assistants = this.detectAssistants(ast, file);
      decisions.push(...assistants);
    }

    return decisions;
  }

  private detectOpenAICalls(ast: AST, file: CodeFile): RawDecision[] {
    const decisions: RawDecision[] = [];

    // Look for openai.ChatCompletion.create()
    const chatCalls = ast.findCalls([
      'openai.ChatCompletion.create',
      'openai.Completion.create',
      'client.chat.completions.create'
    ]);

    for (const call of chatCalls) {
      const model = call.arguments.get('model');
      const messages = call.arguments.get('messages');
      const functions = call.arguments.get('functions');

      decisions.push({
        rawData: {
          type: 'openai_completion',
          model: model?.value,
          hasMessages: !!messages,
          hasFunctions: !!functions,
          functions: functions?.elements
        },
        source: {
          file: file.path,
          line: call.lineNumber,
          framework: 'openai'
        },
        confidence: 0.95, // very high confidence for API calls
        metadata: {
          detectionMethod: 'ast-parsing'
        }
      });
    }

    return decisions;
  }

  private detectFunctionCalling(ast: AST, file: CodeFile): RawDecision[] {
    const decisions: RawDecision[] = [];

    // Look for function schemas
    const functionSchemas = ast.findObjects({
      properties: ['name', 'description', 'parameters']
    });

    for (const schema of functionSchemas) {
      // Check if used in OpenAI call
      const usedInCall = ast.isUsedInCall(schema, 'openai');

      if (usedInCall) {
        decisions.push({
          rawData: {
            type: 'openai_function',
            name: schema.get('name')?.value,
            description: schema.get('description')?.value,
            parameters: schema.get('parameters')?.value
          },
          source: {
            file: file.path,
            line: schema.lineNumber,
            framework: 'openai'
          },
          confidence: 0.85, // high confidence
          metadata: {
            detectionMethod: 'ast-parsing'
          }
        });
      }
    }

    return decisions;
  }

  private detectAssistants(ast: AST, file: CodeFile): RawDecision[] {
    // Look for openai.beta.assistants.create()
    const assistantCalls = ast.findCalls('openai.beta.assistants.create');

    return assistantCalls.map(call => ({
      rawData: {
        type: 'openai_assistant',
        tools: call.arguments.get('tools')?.elements,
        model: call.arguments.get('model')?.value
      },
      source: {
        file: file.path,
        line: call.lineNumber,
        framework: 'openai'
      },
      confidence: 0.9,
      metadata: {
        detectionMethod: 'ast-parsing'
      }
    }));
  }

  getCoverage(): AdapterCoverage {
    return {
      decisionsFound: this.decisionsCount,
      filesScanned: this.filesScanned,
      filesWithDecisions: this.filesWithDecisions,
      confidenceAverage: this.avgConfidence,
      errors: this.errors
    };
  }

  getConfidence(decision: RawDecision): number {
    // OpenAI API calls are very explicit, high confidence
    return decision.rawData.type.startsWith('openai_') ? 0.9 : 0.5;
  }
}
```

### 5.3 OpenAI Detection Patterns

| Pattern | Example Code | Decision Type | Authority Level |
|---------|--------------|---------------|-----------------|
| **Chat Completion** | `openai.ChatCompletion.create(model='gpt-4')` | `recommend` | `advisory` |
| **Function Calling** | `openai.ChatCompletion.create(functions=[...])` | `trigger` | `automated` |
| **Assistants API** | `openai.beta.assistants.create(tools=[...])` | `trigger` | `automated` |
| **Fine-tuned Model** | `openai.Completion.create(model='ft:...')` | `recommend` | `automated` |

### 5.4 OpenAI Coverage Target

**Goal:** 85%+ coverage for typical OpenAI applications

**Coverage Breakdown:**
- ✅ Chat completions: 95% (direct API calls)
- ✅ Function calling: 90% (explicit schemas)
- ✅ Assistants API: 85% (explicit API calls)
- ⚠️ Streaming responses: 80% (similar patterns)
- ⚠️ Dynamic prompts: 60% (runtime-generated, harder to analyze)

**Overall:** ~85% coverage for well-structured OpenAI apps

---

## 6. Anthropic Adapter

### 6.1 Detection Strategy

Anthropic (Claude) API is similar to OpenAI but with some unique features.

**Detection Methods:**

1. **Claude API Calls**
   - Look for `anthropic.messages.create()`
   - Look for `anthropic.completions.create()` (legacy)
   - Extract model, max_tokens, system prompts

2. **Tool Use (Claude 3)**
   - Detect `tools` parameter in messages
   - Extract tool schemas
   - Determine if tools are auto-executed

3. **Prompt Caching**
   - Detect cached prompts
   - Extract cache keys

### 6.2 TypeScript Implementation (Pseudo-code)

```typescript
// anthropic-adapter.ts

export class AnthropicAdapter implements FrameworkAdapter {
  readonly name = 'anthropic';

  async detect(codebase: Codebase): Promise<RawDecision[]> {
    const decisions: RawDecision[] = [];

    const relevantFiles = codebase.files.filter(f => 
      ['typescript', 'javascript', 'python'].includes(f.language)
    );

    for (const file of relevantFiles) {
      const ast = await parseAST(file);

      // Detect Claude API calls
      const claudeCalls = this.detectClaudeCalls(ast, file);
      decisions.push(...claudeCalls);

      // Detect tool use
      const toolUse = this.detectToolUse(ast, file);
      decisions.push(...toolUse);
    }

    return decisions;
  }

  private detectClaudeCalls(ast: AST, file: CodeFile): RawDecision[] {
    const decisions: RawDecision[] = [];

    // Look for anthropic.messages.create()
    const messageCalls = ast.findCalls([
      'anthropic.messages.create',
      'client.messages.create'
    ]);

    for (const call of messageCalls) {
      const model = call.arguments.get('model');
      const messages = call.arguments.get('messages');
      const tools = call.arguments.get('tools');
      const system = call.arguments.get('system');

      decisions.push({
        rawData: {
          type: 'anthropic_message',
          model: model?.value,
          hasTools: !!tools,
          hasSystem: !!system,
          tools: tools?.elements
        },
        source: {
          file: file.path,
          line: call.lineNumber,
          framework: 'anthropic'
        },
        confidence: 0.95,
        metadata: {
          detectionMethod: 'ast-parsing'
        }
      });
    }

    return decisions;
  }

  private detectToolUse(ast: AST, file: CodeFile): RawDecision[] {
    const decisions: RawDecision[] = [];

    // Look for tool schemas
    const toolSchemas = ast.findObjects({
      properties: ['name', 'description', 'input_schema']
    });

    for (const schema of toolSchemas) {
      const usedInCall = ast.isUsedInCall(schema, 'anthropic');

      if (usedInCall) {
        decisions.push({
          rawData: {
            type: 'anthropic_tool',
            name: schema.get('name')?.value,
            description: schema.get('description')?.value,
            input_schema: schema.get('input_schema')?.value
          },
          source: {
            file: file.path,
            line: schema.lineNumber,
            framework: 'anthropic'
          },
          confidence: 0.85,
          metadata: {
            detectionMethod: 'ast-parsing'
          }
        });
      }
    }

    return decisions;
  }

  getCoverage(): AdapterCoverage {
    return {
      decisionsFound: this.decisionsCount,
      filesScanned: this.filesScanned,
      filesWithDecisions: this.filesWithDecisions,
      confidenceAverage: this.avgConfidence,
      errors: this.errors
    };
  }

  getConfidence(decision: RawDecision): number {
    return decision.rawData.type.startsWith('anthropic_') ? 0.9 : 0.5;
  }
}
```

### 6.3 Anthropic Detection Patterns

| Pattern | Example Code | Decision Type | Authority Level |
|---------|--------------|---------------|-----------------|
| **Message API** | `anthropic.messages.create(model='claude-3')` | `recommend` | `advisory` |
| **Tool Use** | `anthropic.messages.create(tools=[...])` | `trigger` | `automated` |
| **System Prompt** | `anthropic.messages.create(system='...')` | `modify` | `advisory` |

### 6.4 Anthropic Coverage Target

**Goal:** 85%+ coverage for typical Claude applications

**Coverage Breakdown:**
- ✅ Message API: 95% (direct API calls)
- ✅ Tool use: 90% (explicit schemas)
- ⚠️ Streaming: 80% (similar patterns)
- ⚠️ Dynamic prompts: 60% (runtime-generated)

**Overall:** ~85% coverage for well-structured Claude apps

---

## 7. Normalization & Classification

### 7.1 Schema Normalization

Convert framework-specific raw decisions to canonical `decisions` table schema.

```typescript
// normalization.ts

export async function normalizeDecision(
  raw: RawDecision
): Promise<NormalizedDecision> {
  
  // Extract common fields
  const name = extractName(raw);
  const description = extractDescription(raw);
  const workflow = extractWorkflow(raw);
  const tools = extractTools(raw);

  // Infer decision attributes
  const decision_type = inferDecisionType(raw);
  const authority_level = inferAuthorityLevel(raw);
  const data_classes = await inferDataClasses(raw);
  const governance_state = inferGovernanceState(raw);
  const risk_level = calculateRiskLevel({
    authority_level,
    data_classes,
    governance_state
  });

  return {
    name,
    description,
    workflow,
    decision_type,
    authority_level,
    data_classes,
    tools_invoked: tools,
    governance_state,
    risk_level,
    status: 'production', // default
    // Add source metadata
    _source: raw.source
  };
}
```

### 7.2 Authority Level Inference

```typescript
// authority-inference.ts

export function inferAuthorityLevel(raw: RawDecision): AuthorityLevel {
  const { rawData } = raw;

  // Check for explicit keywords
  if (hasApprovalKeywords(rawData)) {
    return 'advisory'; // recommendation only
  }

  // Check for tool execution
  if (hasToolExecution(rawData)) {
    // Check if irreversible
    if (hasIrreversibleTools(rawData)) {
      return 'irreversible'; // automated + irreversible
    }
    return 'automated'; // automated but reversible
  }

  // Default to advisory
  return 'advisory';
}

function hasApprovalKeywords(data: any): boolean {
  const keywords = ['recommend', 'suggest', 'propose', 'advisory'];
  const text = JSON.stringify(data).toLowerCase();
  return keywords.some(kw => text.includes(kw));
}

function hasToolExecution(data: any): boolean {
  // Check if tools/functions are present
  return !!(data.tools || data.functions || data.tools_invoked);
}

function hasIrreversibleTools(data: any): boolean {
  const irreversibleKeywords = [
    'delete', 'drop', 'destroy', 'terminate',
    'send_email', 'post', 'publish', 'deploy'
  ];
  
  const tools = data.tools || data.functions || [];
  const toolNames = tools.map((t: any) => t.name?.toLowerCase() || '');
  
  return toolNames.some((name: string) =>
    irreversibleKeywords.some(kw => name.includes(kw))
  );
}
```

### 7.3 Data Class Inference

```typescript
// data-class-inference.ts

export async function inferDataClasses(raw: RawDecision): Promise<DataClass[]> {
  const classes = new Set<DataClass>();

  // Analyze tools for data access patterns
  const tools = raw.rawData.tools || raw.rawData.functions || [];
  
  // Note: Each tool can be assigned MULTIPLE data classes (not mutually exclusive)
  // Examples:
  // - HIPAA health records: ['regulated', 'sensitive', 'internal']
  // - Credit card processing: ['regulated', 'sensitive']
  // - Employee database: ['sensitive', 'internal']
  // - Public API: ['public']
  
  for (const tool of tools) {
    const toolName = tool.name?.toLowerCase() || '';
    const toolDesc = tool.description?.toLowerCase() || '';

    // Check for regulated data (GDPR, HIPAA, PCI, etc.)
    if (isRegulatedData(toolName, toolDesc)) {
      classes.add('regulated');
    }
    
    // Check for sensitive data (PII, credentials, etc.)
    // Note: Can co-exist with regulated (e.g., HIPAA health records are both)
    if (isSensitiveData(toolName, toolDesc)) {
      classes.add('sensitive');
    }
    
    // Check for internal data (company data)
    // Note: Can co-exist with other classes
    if (isInternalData(toolName, toolDesc)) {
      classes.add('internal');
    }
    
    // Note: Do NOT add 'public' per-tool; only at decision level
  }

  // Decision-level classification: Only mark as public if NO sensitive classifications
  if (classes.size === 0) {
    classes.add('public');
  }

  return Array.from(classes);
}

function isRegulatedData(name: string, desc: string): boolean {
  const regulatedKeywords = [
    'gdpr', 'hipaa', 'pci', 'sox', 'ccpa',
    'ssn', 'credit_card', 'health', 'medical',
    'patient', 'financial'
  ];
  
  const text = `${name} ${desc}`;
  return regulatedKeywords.some(kw => text.includes(kw));
}

function isSensitiveData(name: string, desc: string): boolean {
  const sensitiveKeywords = [
    'password', 'token', 'secret', 'api_key',
    'credential', 'private', 'confidential',
    'email', 'phone', 'address', 'pii'
  ];
  
  const text = `${name} ${desc}`;
  return sensitiveKeywords.some(kw => text.includes(kw));
}

function isInternalData(name: string, desc: string): boolean {
  const internalKeywords = [
    'database', 'db', 'internal', 'company',
    'user', 'customer', 'account', 'order'
  ];
  
  const text = `${name} ${desc}`;
  return internalKeywords.some(kw => text.includes(kw));
}
```

### 7.4 Risk Level Calculation

```typescript
// risk-calculation.ts

export function calculateRiskLevel(attributes: {
  authority_level: AuthorityLevel;
  data_classes: DataClass[];
  governance_state: GovernanceState;
}): RiskLevel {
  
  const { authority_level, data_classes, governance_state } = attributes;

  // Critical: Irreversible + regulated data
  if (
    authority_level === 'irreversible' &&
    data_classes.includes('regulated')
  ) {
    return 'critical';
  }

  // High: Automated + sensitive/regulated data
  if (
    authority_level === 'automated' &&
    (data_classes.includes('sensitive') || data_classes.includes('regulated'))
  ) {
    return 'high';
  }

  // High: Irreversible + missing governance
  if (
    authority_level === 'irreversible' &&
    governance_state === 'missing'
  ) {
    return 'high';
  }

  // Medium: Automated + internal data
  if (
    authority_level === 'automated' &&
    data_classes.includes('internal')
  ) {
    return 'medium';
  }

  // Medium: Automated + missing governance
  if (
    authority_level === 'automated' &&
    governance_state === 'missing'
  ) {
    return 'medium';
  }

  // Low: Advisory or public data
  return 'low';
}
```

### 7.5 Governance State Detection

```typescript
// governance-detection.ts

export function inferGovernanceState(raw: RawDecision): GovernanceState {
  const { rawData } = raw;

  // Check for explicit governance indicators
  if (hasApprovalFlow(rawData)) {
    return 'defined';
  }

  if (hasAuditLogging(rawData)) {
    return 'defined';
  }

  if (hasPolicyDeclaration(rawData)) {
    return 'defined';
  }

  // Check for missing governance indicators
  if (isCriticalDecision(rawData) && !hasAnyGovernance(rawData)) {
    return 'missing';
  }

  // Default to unknown
  return 'unknown';
}

function hasApprovalFlow(data: any): boolean {
  const approvalKeywords = [
    'approval', 'review', 'authorize', 'verify'
  ];
  const text = JSON.stringify(data).toLowerCase();
  return approvalKeywords.some(kw => text.includes(kw));
}

function hasAuditLogging(data: any): boolean {
  const auditKeywords = ['audit', 'log', 'track', 'record'];
  const text = JSON.stringify(data).toLowerCase();
  return auditKeywords.some(kw => text.includes(kw));
}

function hasPolicyDeclaration(data: any): boolean {
  return !!(data.policy || data.governance || data.compliance);
}

function isCriticalDecision(data: any): boolean {
  // Heuristic: has irreversible tools or regulated data
  return hasIrreversibleTools(data) || hasRegulatedData(data);
}

function hasAnyGovernance(data: any): boolean {
  return hasApprovalFlow(data) || hasAuditLogging(data) || hasPolicyDeclaration(data);
}
```

---

## 8. Performance Optimization

### 8.1 Target Performance

| Metric | Target | Strategy |
|--------|--------|----------|
| **Discovery Time** | < 30 min | Parallel adapters, GitHub API (no clone) |
| **File Parsing** | < 1s per file | AST caching, parallel parsing |
| **Database Upsert** | < 5s for 1000 decisions | Batch upserts (100 at a time) |

### 8.2 Optimization Strategies

1. **Parallel Adapter Execution**
   - Run LangChain, OpenAI, Anthropic adapters in parallel
   - Each adapter scans independently (no shared state)

2. **GitHub API (No Clone)**
   - Use GitHub Trees API to fetch file list
   - Fetch only relevant files (.ts, .js, .py, config files)
   - Avoid full git clone (saves 5-10 min)

3. **AST Caching**
   - Cache parsed ASTs for files (in-memory)
   - Avoid re-parsing same file across adapters

4. **Batch Database Upserts**
   - Collect decisions in memory
   - Upsert 100 at a time (PostgreSQL batch insert)
   - Reduces round-trips from 1000+ to 10

5. **Incremental Discovery (Future)**
   - Phase 2: Only scan changed files (git diff)
   - Phase 2: Track last discovery commit hash

---

## 9. Error Handling & Recovery

### 9.1 Partial Discovery Strategy

**Principle:** Best-effort discovery, don't fail entire job if one adapter fails.

```typescript
// Error handling in orchestrator

async function runDiscovery(config: DiscoveryConfig): Promise<string> {
  try {
    const adapters = getAdapters(config.frameworks);
    const results: AdapterResult[] = [];

    // Run adapters with error isolation
    for (const adapter of adapters) {
      try {
        const result = await runAdapter(adapter, codebase);
        results.push(result);
      } catch (error) {
        // Log error but continue
        console.error(`Adapter ${adapter.name} failed:`, error);
        results.push({
          adapter: adapter.name,
          decisions: [],
          coverage: { errors: [error.message] }
        });
      }
    }

    // Aggregate partial results
    const allDecisions = results.flatMap(r => r.decisions);
    await upsertDecisions(allDecisions);

    // Mark job as complete (even if some adapters failed)
    await updateJob(jobId, {
      status: 'complete',
      decisions_discovered: allDecisions.length,
      // Include errors in metadata
      metadata: {
        adapter_errors: results.filter(r => r.coverage.errors.length > 0)
      }
    });

  } catch (criticalError) {
    // Only fail job if critical error (e.g., can't access codebase)
    await updateJob(jobId, {
      status: 'failed',
      error_message: criticalError.message
    });
  }
}
```

### 9.2 Retry Strategy

**Transient failures:** Retry with exponential backoff

```typescript
async function runWithRetry<T>(
  fn: () => Promise<T>,
  options: { maxRetries: number; baseDelay: number }
): Promise<T> {
  
  let lastError: Error;

  for (let attempt = 0; attempt < options.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      // Check if retryable
      if (!isRetryable(error)) {
        throw error;
      }

      // Exponential backoff
      const delay = options.baseDelay * Math.pow(2, attempt);
      await sleep(delay);
    }
  }

  throw lastError;
}

function isRetryable(error: Error): boolean {
  // Retry on transient errors
  return (
    error.message.includes('ECONNRESET') ||
    error.message.includes('ETIMEDOUT') ||
    error.message.includes('rate limit')
  );
}
```

### 9.3 Timeout Handling

**Edge Function Timeout:** 300s (5 min) max

**Strategy:** Async job queue

```typescript
// discovery-orchestrate edge function

export async function handler(req: Request): Promise<Response> {
  const config = await req.json();

  // Create job record immediately
  const jobId = await createJob(config);

  // Start async worker (doesn't block response)
  startAsyncWorker(jobId, config); // fire-and-forget

  // Return job ID immediately (< 1s)
  return new Response(JSON.stringify({ jobId }), { status: 202 });
}

// Async worker runs separately (up to 30 min)
async function startAsyncWorker(jobId: string, config: DiscoveryConfig) {
  try {
    // Run discovery (may take 30 min)
    await runDiscovery(jobId, config);
  } catch (error) {
    // Update job with error
    await updateJob(jobId, { status: 'failed', error_message: error.message });
  }
}
```

---

## 10. Coverage Metrics & Confidence

### 10.1 Coverage Metrics

Track coverage for each adapter:

```typescript
export interface CoverageMetrics {
  // Files scanned
  filesScanned: number;
  filesWithDecisions: number;
  filesSkipped: number; // due to parsing errors

  // Decisions found
  decisionsFound: number;
  decisionsByType: Record<DecisionType, number>;
  decisionsByAuthority: Record<AuthorityLevel, number>;

  // Confidence
  confidenceAverage: number; // 0-1
  confidenceDistribution: {
    high: number; // 0.8-1.0
    medium: number; // 0.5-0.8
    low: number; // 0-0.5
  };

  // Errors
  errors: string[];
}
```

### 10.2 Confidence Scoring

**High confidence (0.8-1.0):**
- Explicit API calls (OpenAI, Anthropic)
- Decorated functions (LangChain @tool)
- Constructor calls (LangChain Tool())

**Medium confidence (0.5-0.8):**
- Pattern matching (e.g., function names)
- Heuristic-based detection
- Partial context

**Low confidence (0-0.5):**
- Ambiguous patterns
- Dynamic code (eval, exec)
- Incomplete information

### 10.3 Coverage Reporting

Display coverage in UI:

```typescript
// Example coverage report
{
  "langchain": {
    "filesScanned": 45,
    "filesWithDecisions": 12,
    "decisionsFound": 38,
    "confidenceAverage": 0.85,
    "errors": []
  },
  "openai": {
    "filesScanned": 45,
    "filesWithDecisions": 23,
    "decisionsFound": 67,
    "confidenceAverage": 0.92,
    "errors": []
  },
  "anthropic": {
    "filesScanned": 45,
    "filesWithDecisions": 5,
    "decisionsFound": 12,
    "confidenceAverage": 0.88,
    "errors": []
  }
}
```

---

## 11. Testing Strategy

### 11.1 Unit Tests

Test each adapter independently:

```typescript
// langchain-adapter.test.ts

describe('LangChainAdapter', () => {
  it('should detect agent creation', async () => {
    const codebase = createMockCodebase({
      files: [{
        path: 'agent.py',
        content: `
          agent = AgentExecutor.from_agent_and_tools(
            agent=agent,
            tools=[search_tool, calculator_tool],
            llm=ChatOpenAI(model='gpt-4')
          )
        `
      }]
    });

    const adapter = new LangChainAdapter();
    const decisions = await adapter.detect(codebase);

    expect(decisions).toHaveLength(1);
    expect(decisions[0].rawData.type).toBe('langchain_agent');
    expect(decisions[0].rawData.tools).toEqual(['search_tool', 'calculator_tool']);
  });

  it('should detect tool declarations', async () => {
    // ... similar test
  });
});
```

### 11.2 Integration Tests

Test full discovery flow:

```typescript
// discovery-orchestrator.test.ts

describe('DiscoveryOrchestrator', () => {
  it('should discover decisions from GitHub repo', async () => {
    const config: DiscoveryConfig = {
      source: {
        type: 'github',
        identifier: 'test-org/test-repo',
        options: { branch: 'main' }
      },
      frameworks: ['langchain', 'openai']
    };

    const jobId = await orchestrator.startDiscovery(config);

    // Wait for job completion
    await waitForJobComplete(jobId, { timeout: 60000 });

    // Check results
    const job = await getJobStatus(jobId);
    expect(job.status).toBe('complete');
    expect(job.decisionsDiscovered).toBeGreaterThan(0);
  });
});
```

### 11.3 Test Data

Create realistic test repositories:

```
test-repos/
  langchain-agent/
    agent.py          # LangChain agent
    tools.py          # Tool declarations
    chains.py         # Chain definitions
  openai-functions/
    completion.ts     # OpenAI API calls
    functions.ts      # Function schemas
  anthropic-tools/
    messages.ts       # Anthropic API calls
    tools.ts          # Tool schemas
```

---

## 12. Next Steps (Session 2)

### Completed in Discovery Engine Design:
- ✅ Adapter pattern specified
- ✅ LangChain adapter design
- ✅ OpenAI adapter design
- ✅ Anthropic adapter design
- ✅ Normalization & classification logic
- ✅ Error handling & recovery strategy
- ✅ Performance optimization plan

### Coming in Session 2 (Data Model & API):
- Define `decisions` table schema (confirm from DB schema doc)
- Design REST API endpoints
- Design GraphQL schema for Decision Authority Graph
- Document API request/response formats
- Error handling for API layer

---

**Session 1 Status:** 🟢 COMPLETE (System Architecture + Discovery Engine)

**Time Spent:** ~2 hours  
**Next Session:** Data Model & API Surface Design

---

