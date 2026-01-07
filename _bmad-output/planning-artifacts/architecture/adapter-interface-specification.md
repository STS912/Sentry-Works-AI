# Discovery Adapter Interface Specification

---
**Document Type:** 🟢 CANONICAL SOURCE  
**Domain:** Framework Adapter Interfaces & Types  
**Authority:** This document is the source of truth for all adapter interfaces, type definitions, and implementation contracts.  
**Last Updated:** 2026-01-07  
**Hierarchy:** See `CANONICAL-SOURCE-HIERARCHY.md` for conflict resolution protocol  
---

**Date:** 2026-01-07  
**Purpose:** Reference specification for implementing framework adapters  
**Target Audience:** Backend engineers implementing discovery engine  
**Status:** ✅ READY FOR IMPLEMENTATION

---

## Overview

This document specifies the **Framework Adapter interface** that all discovery adapters must implement. It serves as the contract between the Discovery Orchestrator and framework-specific detection logic.

**Phase 1 Adapters:**
1. LangChain Adapter
2. OpenAI Adapter
3. Anthropic Adapter

**Future Adapters (Phase 2+):**
- AWS Bedrock
- Google Vertex AI
- HuggingFace
- Custom/Generic adapter

---

## 1. Core Interface

### 1.1 FrameworkAdapter Interface

```typescript
// framework-adapter.interface.ts

/**
 * Core interface that all framework adapters must implement.
 * Adapters are responsible for detecting AI decisions from source code.
 */
export interface FrameworkAdapter {
  /**
   * Unique identifier for this adapter (e.g., 'langchain', 'openai')
   */
  readonly name: string;

  /**
   * Human-readable display name (e.g., 'LangChain', 'OpenAI')
   */
  readonly displayName: string;

  /**
   * Adapter version (semantic versioning)
   */
  readonly version: string;

  /**
   * Supported file extensions (e.g., ['.py', '.ts', '.js'])
   */
  readonly supportedExtensions: string[];

  /**
   * Detect AI decisions from a codebase.
   * 
   * @param codebase - Source code files to scan
   * @param options - Optional configuration
   * @returns Array of detected decisions (raw format)
   * @throws AdapterError if critical failure occurs
   */
  detect(
    codebase: Codebase,
    options?: DetectionOptions
  ): Promise<RawDecision[]>;

  /**
   * Get coverage metrics for the last detection run.
   * Call after detect() completes.
   * 
   * @returns Coverage statistics
   */
  getCoverage(): AdapterCoverage;

  /**
   * Calculate confidence score for a detected decision.
   * 
   * @param decision - Raw decision to evaluate
   * @returns Confidence score (0-1)
   */
  getConfidence(decision: RawDecision): number;

  /**
   * Validate that the adapter can run in the current environment.
   * Check for required dependencies, tools, etc.
   * 
   * @returns Validation result with errors if any
   */
  validate(): Promise<AdapterValidation>;

  /**
   * Optional: Detect if this framework is present in the codebase.
   * Used for auto-detection of which adapters to run.
   * 
   * @param codebase - Source code files
   * @returns true if framework detected, false otherwise
   */
  isFrameworkPresent?(codebase: Codebase): Promise<boolean>;
}
```

---

## 2. Type Definitions

### 2.1 Codebase

```typescript
/**
 * Represents a source code repository or file collection.
 */
export interface Codebase {
  /**
   * Root path of the codebase (for reference)
   */
  rootPath: string;

  /**
   * Source code files
   */
  files: CodeFile[];

  /**
   * Metadata about the codebase
   */
  metadata: CodebaseMetadata;
}

export interface CodeFile {
  /**
   * Relative path from rootPath (e.g., 'src/agents/assistant.py')
   */
  path: string;

  /**
   * File content (UTF-8 string)
   */
  content: string;

  /**
   * Detected language
   */
  language: CodeLanguage;

  /**
   * File size in bytes
   */
  size: number;

  /**
   * Last modified timestamp (if available)
   */
  lastModified?: Date;
}

export type CodeLanguage =
  | 'typescript'
  | 'javascript'
  | 'python'
  | 'json'
  | 'yaml'
  | 'markdown'
  | 'other';

export interface CodebaseMetadata {
  /**
   * Source type (github, gitlab, upload, local)
   */
  source: 'github' | 'gitlab' | 'upload' | 'local';

  /**
   * Source identifier (repo URL, file path, etc.)
   */
  sourceIdentifier: string;

  /**
   * Git branch name (if applicable)
   */
  branch?: string;

  /**
   * Git commit hash (if applicable)
   */
  commit?: string;

  /**
   * Timestamp when codebase was acquired
   */
  acquiredAt: Date;
}
```

### 2.2 DetectionOptions

```typescript
/**
 * Optional configuration for detection.
 */
export interface DetectionOptions {
  /**
   * Include deprecated/commented-out code
   * Default: false
   */
  includeDeprecated?: boolean;

  /**
   * Maximum number of decisions to return (prevent runaway detection)
   * Default: 10000
   */
  maxDecisions?: number;

  /**
   * Timeout in milliseconds
   * Default: 300000 (5 minutes)
   */
  timeout?: number;

  /**
   * Minimum confidence threshold (0-1)
   * Decisions below this threshold will be filtered out
   * Default: 0.5
   */
  minConfidence?: number;

  /**
   * Framework-specific options (adapter-defined)
   */
  frameworkOptions?: Record<string, any>;
}
```

### 2.3 RawDecision

```typescript
/**
 * Raw decision data extracted by an adapter.
 * This is the adapter's native format, not yet normalized.
 */
export interface RawDecision {
  /**
   * Framework-specific raw data (free-form)
   * Adapter can put anything here
   */
  rawData: Record<string, any>;

  /**
   * Source location in codebase
   */
  source: DecisionSource;

  /**
   * Confidence score (0-1)
   * 0 = very uncertain, 1 = very certain
   */
  confidence: number;

  /**
   * Extraction metadata
   */
  metadata: DecisionMetadata;
}

export interface DecisionSource {
  /**
   * File path (relative to codebase root)
   */
  file: string;

  /**
   * Line number (1-indexed)
   */
  line: number;

  /**
   * Column number (1-indexed, optional)
   */
  column?: number;

  /**
   * Framework name (e.g., 'langchain', 'openai')
   */
  framework: string;

  /**
   * Optional: Code snippet (for display in UI)
   */
  snippet?: string;
}

export interface DecisionMetadata {
  /**
   * Detection method used
   */
  detectionMethod: DetectionMethod;

  /**
   * Warnings or issues during extraction
   */
  warnings?: string[];

  /**
   * Optional: Additional metadata
   */
  extra?: Record<string, any>;
}

export type DetectionMethod =
  | 'ast-parsing'       // AST analysis (high confidence)
  | 'pattern-match'     // Regex or string matching (medium confidence)
  | 'heuristic'         // Heuristic-based (low confidence)
  | 'config-parsing'    // Configuration file parsing (high confidence)
  | 'import-analysis';  // Import statement analysis (medium confidence)
```

### 2.4 AdapterCoverage

```typescript
/**
 * Coverage metrics for an adapter's detection run.
 */
export interface AdapterCoverage {
  /**
   * Number of files scanned
   */
  filesScanned: number;

  /**
   * Number of files that contain decisions
   */
  filesWithDecisions: number;

  /**
   * Number of files skipped (e.g., due to parsing errors)
   */
  filesSkipped: number;

  /**
   * Total decisions found
   */
  decisionsFound: number;

  /**
   * Breakdown by decision type
   */
  decisionsByType?: Record<DecisionType, number>;

  /**
   * Breakdown by authority level
   */
  decisionsByAuthority?: Record<AuthorityLevel, number>;

  /**
   * Average confidence across all decisions
   */
  confidenceAverage: number;

  /**
   * Confidence distribution
   */
  confidenceDistribution: {
    high: number;    // 0.8-1.0
    medium: number;  // 0.5-0.8
    low: number;     // 0-0.5
  };

  /**
   * Errors encountered during detection
   */
  errors: AdapterError[];

  /**
   * Time spent on detection (milliseconds)
   */
  executionTime?: number;
}

export interface AdapterError {
  /**
   * Error message
   */
  message: string;

  /**
   * File path where error occurred (if applicable)
   */
  file?: string;

  /**
   * Error severity
   */
  severity: 'warning' | 'error' | 'critical';

  /**
   * Stack trace (for debugging)
   */
  stack?: string;
}
```

### 2.5 AdapterValidation

```typescript
/**
 * Result of adapter validation check.
 */
export interface AdapterValidation {
  /**
   * Whether adapter is valid and can run
   */
  valid: boolean;

  /**
   * Validation errors (if any)
   */
  errors: string[];

  /**
   * Warnings (non-blocking)
   */
  warnings: string[];

  /**
   * Environment info (for debugging)
   */
  environment?: {
    nodeVersion?: string;
    platform?: string;
    dependencies?: Record<string, string>; // dependency versions
  };
}
```

---

## 3. Canonical Decision Schema

After detection, raw decisions are **normalized** to this canonical schema for storage in PostgreSQL.

### 3.1 Normalized Decision

```typescript
/**
 * Canonical decision schema (matches PostgreSQL `decisions` table).
 * Adapters don't produce this directly, but the normalization layer does.
 */
export interface NormalizedDecision {
  // Core fields
  name: string;                      // Human-readable decision name
  description?: string;              // Optional explanation
  workflow: string;                  // AI workflow/service identifier

  // Classification fields
  decision_type: DecisionType;       // Type of decision
  authority_level: AuthorityLevel;   // Authority level
  data_classes: DataClass[];         // Data sensitivity classes
  tools_invoked: string[];           // Tools/APIs used

  // Governance fields
  owner?: string;                    // Owning team or individual
  governance_state: GovernanceState; // Governance posture
  risk_level: RiskLevel;             // Calculated risk
  status: DecisionStatus;            // Lifecycle status

  // Timestamps
  last_reviewed_at?: Date;           // Manual review timestamp
  created_at: Date;                  // Discovery timestamp
  updated_at: Date;                  // Last update timestamp

  // Source tracking (for traceability)
  _source: DecisionSource;           // Where decision was found
}

// Enums (match PostgreSQL enums)

export type DecisionType =
  | 'approve'     // Approve/allow an action
  | 'deny'        // Deny/block an action
  | 'modify'      // Modify data or configuration
  | 'trigger'     // Trigger an external action
  | 'recommend';  // Recommend an action (advisory)

export type AuthorityLevel =
  | 'advisory'       // Recommendation only (no automatic action)
  | 'automated'      // Executes automatically (reversible)
  | 'irreversible';  // Executes automatically (irreversible)

export type DataClass =
  | 'public'      // Public data (no sensitivity)
  | 'internal'    // Internal company data
  | 'sensitive'   // PII, credentials, etc.
  | 'regulated';  // GDPR, HIPAA, PCI, etc.

export type GovernanceState =
  | 'defined'   // Has explicit governance
  | 'missing'   // No governance found
  | 'unknown';  // Insufficient data to determine

export type RiskLevel =
  | 'low'       // Low risk
  | 'medium'    // Medium risk
  | 'high'      // High risk
  | 'critical'; // Critical risk

export type DecisionStatus =
  | 'pilot'       // Pilot/experimental
  | 'production'  // Production
  | 'deprecated'; // Deprecated
```

---

## 4. Adapter Implementation Guidelines

### 4.1 Detection Algorithm

**Recommended Flow:**

1. **Filter Files:** Only scan files with supported extensions
2. **Parse AST:** Use language-specific AST parser
3. **Detect Patterns:** Look for framework-specific patterns (API calls, decorators, configs)
4. **Extract Metadata:** Extract decision metadata (tools, data access, etc.)
5. **Calculate Confidence:** Assign confidence score based on detection method
6. **Return RawDecisions:** Return array of raw decisions

**Example (Pseudo-code):**

```typescript
async detect(codebase: Codebase): Promise<RawDecision[]> {
  const decisions: RawDecision[] = [];

  // Filter to supported files
  const relevantFiles = codebase.files.filter(f =>
    this.supportedExtensions.includes(path.extname(f.path))
  );

  // Scan each file
  for (const file of relevantFiles) {
    try {
      // Parse AST
      const ast = await this.parseAST(file);

      // Detect framework-specific patterns
      const fileDecisions = this.detectPatterns(ast, file);

      decisions.push(...fileDecisions);
    } catch (error) {
      // Log error, continue to next file
      this.logError(file, error);
    }
  }

  return decisions;
}
```

### 4.2 Error Handling

**Guidelines:**

- **Fail gracefully:** Don't throw on individual file errors
- **Log errors:** Collect errors in `AdapterCoverage.errors`
- **Partial results:** Return decisions found before error
- **Critical errors only:** Only throw `AdapterError` if adapter cannot run at all

**Example:**

```typescript
try {
  const ast = await this.parseAST(file);
  // ... detection logic
} catch (error) {
  // Log error but don't throw
  this.errors.push({
    message: `Failed to parse ${file.path}: ${error.message}`,
    file: file.path,
    severity: 'warning'
  });
  // Continue to next file
}
```

### 4.3 Confidence Scoring

**Guidelines:**

- **High confidence (0.8-1.0):** Explicit API calls, decorators, constructors
- **Medium confidence (0.5-0.8):** Pattern matching, heuristics with context
- **Low confidence (0-0.5):** Weak heuristics, ambiguous patterns

**Example:**

```typescript
getConfidence(decision: RawDecision): number {
  switch (decision.metadata.detectionMethod) {
    case 'ast-parsing':
      return 0.9; // high confidence
    case 'config-parsing':
      return 0.95; // very high confidence
    case 'pattern-match':
      return 0.7; // medium confidence
    case 'heuristic':
      return 0.5; // low confidence
    default:
      return 0.3; // very low confidence
  }
}
```

### 4.4 Coverage Tracking

**Guidelines:**

- Track metrics during detection
- Store in instance variables
- Return via `getCoverage()`

**Example:**

```typescript
class MyAdapter implements FrameworkAdapter {
  private filesScanned = 0;
  private filesWithDecisions = 0;
  private decisionsFound = 0;
  private errors: AdapterError[] = [];

  async detect(codebase: Codebase): Promise<RawDecision[]> {
    // ... detection logic
    this.filesScanned++;
    if (decisions.length > 0) {
      this.filesWithDecisions++;
      this.decisionsFound += decisions.length;
    }
    // ...
  }

  getCoverage(): AdapterCoverage {
    return {
      filesScanned: this.filesScanned,
      filesWithDecisions: this.filesWithDecisions,
      decisionsFound: this.decisionsFound,
      confidenceAverage: this.calculateAvgConfidence(),
      errors: this.errors
    };
  }
}
```

---

## 5. Framework-Specific Guidance

### 5.1 LangChain Adapter

**Key Patterns to Detect:**

| Pattern | Code Example | Detection Method |
|---------|--------------|------------------|
| Agent creation | `AgentExecutor.from_agent_and_tools(...)` | AST parsing (function call) |
| Tool decorator | `@tool def my_tool(...): ...` | AST parsing (decorator) |
| Tool constructor | `Tool(name='...', func=...)` | AST parsing (constructor) |
| Chain creation | `LLMChain(llm=..., prompt=...)` | AST parsing (constructor) |

**RawData Format:**

```typescript
// LangChain agent
{
  type: 'langchain_agent',
  agentType: 'zero-shot-react-description',
  tools: ['search', 'calculator'],
  llm: { model: 'gpt-4', temperature: 0 }
}

// LangChain tool
{
  type: 'langchain_tool',
  toolName: 'search_database',
  description: 'Search internal database',
  parameters: { query: 'string' }
}
```

**Supported Extensions:** `.py`

**Framework Detection:**

```typescript
async isFrameworkPresent(codebase: Codebase): Promise<boolean> {
  // Check for LangChain imports
  return codebase.files.some(f =>
    f.content.includes('from langchain') ||
    f.content.includes('import langchain')
  );
}
```

---

### 5.2 OpenAI Adapter

**Key Patterns to Detect:**

| Pattern | Code Example | Detection Method |
|---------|--------------|------------------|
| Chat completion | `openai.ChatCompletion.create(...)` | AST parsing (function call) |
| Function calling | `functions=[{name: '...', ...}]` | AST parsing (function parameter) |
| Assistants API | `openai.beta.assistants.create(...)` | AST parsing (function call) |

**RawData Format:**

```typescript
// OpenAI completion
{
  type: 'openai_completion',
  model: 'gpt-4',
  hasFunctions: true,
  functions: [{ name: 'get_weather', ... }]
}

// OpenAI function
{
  type: 'openai_function',
  name: 'get_weather',
  description: 'Get weather for location',
  parameters: { location: 'string' }
}
```

**Supported Extensions:** `.ts`, `.js`, `.py`

**Framework Detection:**

```typescript
async isFrameworkPresent(codebase: Codebase): Promise<boolean> {
  return codebase.files.some(f =>
    f.content.includes('openai') ||
    f.content.includes('ChatCompletion') ||
    f.content.includes('from openai')
  );
}
```

---

### 5.3 Anthropic Adapter

**Key Patterns to Detect:**

| Pattern | Code Example | Detection Method |
|---------|--------------|------------------|
| Message creation | `anthropic.messages.create(...)` | AST parsing (function call) |
| Tool use | `tools=[{name: '...', ...}]` | AST parsing (function parameter) |

**RawData Format:**

```typescript
// Anthropic message
{
  type: 'anthropic_message',
  model: 'claude-3-opus',
  hasTools: true,
  tools: [{ name: 'search', ... }]
}

// Anthropic tool
{
  type: 'anthropic_tool',
  name: 'search',
  description: 'Search the web',
  input_schema: { query: 'string' }
}
```

**Supported Extensions:** `.ts`, `.js`, `.py`

**Framework Detection:**

```typescript
async isFrameworkPresent(codebase: Codebase): Promise<boolean> {
  return codebase.files.some(f =>
    f.content.includes('anthropic') ||
    f.content.includes('claude') ||
    f.content.includes('@anthropic-ai/sdk')
  );
}
```

---

## 6. Testing Requirements

### 6.1 Unit Tests

**Required Test Cases:**

1. **Detection Accuracy:**
   - Test on realistic code samples
   - Verify all expected decisions are found
   - Check for false positives

2. **Error Handling:**
   - Test with invalid syntax
   - Test with missing imports
   - Verify graceful degradation

3. **Confidence Scoring:**
   - Test confidence calculation logic
   - Verify scores match detection methods

4. **Coverage Metrics:**
   - Test that metrics are tracked correctly
   - Verify coverage calculations

**Example:**

```typescript
describe('LangChainAdapter', () => {
  it('should detect agent creation', async () => {
    const codebase = createMockCodebase({
      files: [{
        path: 'agent.py',
        content: `
          from langchain.agents import AgentExecutor
          agent = AgentExecutor.from_agent_and_tools(
            agent=agent,
            tools=[search_tool],
            llm=llm
          )
        `
      }]
    });

    const adapter = new LangChainAdapter();
    const decisions = await adapter.detect(codebase);

    expect(decisions).toHaveLength(1);
    expect(decisions[0].rawData.type).toBe('langchain_agent');
    expect(decisions[0].confidence).toBeGreaterThan(0.8);
  });
});
```

### 6.2 Integration Tests

**Required Test Cases:**

1. **Real Repository Scan:**
   - Test on real open-source repositories
   - Verify end-to-end detection flow
   - Measure actual coverage percentages

2. **Performance:**
   - Test on large repositories (1000+ files)
   - Verify detection completes within timeout
   - Measure memory usage

**Example:**

```typescript
describe('LangChainAdapter Integration', () => {
  it('should scan langchain-examples repo', async () => {
    const codebase = await acquireCodebase({
      type: 'github',
      identifier: 'langchain-ai/langchain-examples'
    });

    const adapter = new LangChainAdapter();
    const decisions = await adapter.detect(codebase);

    expect(decisions.length).toBeGreaterThan(10);
    
    const coverage = adapter.getCoverage();
    expect(coverage.confidenceAverage).toBeGreaterThan(0.7);
  });
});
```

---

## 7. Adapter Registration

### 7.1 Adapter Registry

**Purpose:** Central registry of all available adapters

```typescript
// adapter-registry.ts

export class AdapterRegistry {
  private adapters = new Map<string, FrameworkAdapter>();

  register(adapter: FrameworkAdapter): void {
    this.adapters.set(adapter.name, adapter);
  }

  get(name: string): FrameworkAdapter | undefined {
    return this.adapters.get(name);
  }

  getAll(): FrameworkAdapter[] {
    return Array.from(this.adapters.values());
  }

  async detectFrameworks(codebase: Codebase): Promise<string[]> {
    const detected: string[] = [];
    
    for (const adapter of this.adapters.values()) {
      if (adapter.isFrameworkPresent) {
        const present = await adapter.isFrameworkPresent(codebase);
        if (present) {
          detected.push(adapter.name);
        }
      }
    }
    
    return detected;
  }
}

// Global registry
export const adapterRegistry = new AdapterRegistry();
```

### 7.2 Adapter Registration (Phase 1)

```typescript
// index.ts

import { adapterRegistry } from './adapter-registry';
import { LangChainAdapter } from './adapters/langchain';
import { OpenAIAdapter } from './adapters/openai';
import { AnthropicAdapter } from './adapters/anthropic';

// Register Phase 1 adapters
adapterRegistry.register(new LangChainAdapter());
adapterRegistry.register(new OpenAIAdapter());
adapterRegistry.register(new AnthropicAdapter());
```

---

## 8. Future Extensibility

### 8.1 Adding New Adapters

**Steps:**

1. Implement `FrameworkAdapter` interface
2. Add to adapter registry
3. Write unit tests
4. Test on real repositories
5. Document in this specification

**Example:**

```typescript
// adapters/bedrock/bedrock-adapter.ts

export class BedrockAdapter implements FrameworkAdapter {
  readonly name = 'bedrock';
  readonly displayName = 'AWS Bedrock';
  readonly version = '1.0.0';
  readonly supportedExtensions = ['.ts', '.js', '.py'];

  async detect(codebase: Codebase): Promise<RawDecision[]> {
    // Implementation
  }

  // ... implement other methods
}
```

### 8.2 Custom Adapters

**Use Case:** Customers want to add support for proprietary frameworks

**Approach:**

1. **Plugin System (Phase 2+):**
   - Allow customers to upload custom adapter code
   - Sandbox execution (security)
   - Validation before registration

2. **Adapter SDK:**
   - Provide npm package with adapter interface
   - Documentation and examples
   - Testing utilities

---

## 9. Performance Benchmarks

### 9.1 Target Performance

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Files/second** | 10-50 files/sec | Depends on file size and complexity |
| **Decisions/second** | 100+ decisions/sec | Extraction rate |
| **Memory usage** | < 500 MB | Peak memory during detection |
| **Timeout** | 5 min (300s) | Per adapter max execution time |

### 9.2 Optimization Strategies

1. **Parallel File Processing:**
   - Process files in parallel (10 at a time)
   - Use worker threads if needed

2. **AST Caching:**
   - Cache parsed ASTs in memory
   - Avoid re-parsing same file

3. **Early Exit:**
   - Stop after `maxDecisions` reached
   - Respect timeout limits

4. **Streaming Results:**
   - Yield decisions as they're found (async generator)
   - Don't wait for all files to be processed

---

## 10. Implementation Checklist

### For Each Adapter:

- [ ] Implement `FrameworkAdapter` interface
- [ ] Define `rawData` format (framework-specific)
- [ ] Implement detection logic (AST parsing or pattern matching)
- [ ] Implement confidence scoring
- [ ] Implement coverage tracking
- [ ] Implement validation logic
- [ ] Implement framework detection (optional)
- [ ] Write unit tests (10+ test cases)
- [ ] Write integration tests (2+ real repos)
- [ ] Document in this specification
- [ ] Register in adapter registry
- [ ] Validate on real-world codebases (target coverage: 80%+)

---

## 11. Reference Implementation

See:
- `discovery-engine-architecture.md` (Section 4-6) for detailed adapter designs
- LangChain Adapter: Section 4
- OpenAI Adapter: Section 5
- Anthropic Adapter: Section 6

---

**Status:** ✅ SPECIFICATION COMPLETE  
**Ready for Implementation:** ✅ Yes  
**Next Steps:** Begin implementing LangChain adapter (highest priority)

---

