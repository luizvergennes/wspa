# Data Model: Web Dashboard Client-Side State

**Feature**: 002-web-dashboard
**Date**: 2025-10-23
**Context**: Client-side state management for WSPA dashboard using TanStack Query

## Overview

This document defines the client-side data model for the Web Dashboard. All entities mirror the backend API structure but include client-side specific concerns like caching strategies, computed properties, and UI state.

---

## Core Entities (API-Backed)

### 1. BenchmarkConfig

**Purpose**: Represents a reusable load testing profile

**Source**: API endpoint `/benchmarks`

**Fields**:
```typescript
interface BenchmarkConfig {
  id: string;                    // Unique identifier (CUID from API)
  name: string;                  // Unique name (1-100 chars)
  description: string;           // Description (1-500 chars)
  loadProfile: LoadProfile;      // Test configuration
  createdAt: string;             // ISO 8601 timestamp
  updatedAt: string;             // ISO 8601 timestamp
}

interface LoadProfile {
  duration: number;              // Test duration in seconds (1-3600)
  testType: 'SIMPLE' | 'CUSTOM'; // Test execution mode
  concurrency: number;           // Concurrent connections (1-10000)
  scriptPath?: string;           // Required if testType === 'CUSTOM'
}
```

**TanStack Query Configuration**:
```typescript
// Query Key Structure
['benchmarks']                   // All benchmarks
['benchmarks', id]               // Single benchmark by ID

// Cache Strategy
staleTime: 5 * 60 * 1000        // 5 minutes (infrequent changes)
cacheTime: 10 * 60 * 1000       // 10 minutes
refetchOnWindowFocus: false     // Stable data, no need to refetch
```

**Mutations**:
- `createBenchmark`: POST `/benchmarks` → invalidates `['benchmarks']`
- `updateBenchmark`: PUT `/benchmarks/:id` → invalidates `['benchmarks']` and `['benchmarks', id]`
- `deleteBenchmark`: DELETE `/benchmarks/:id` → invalidates `['benchmarks']`

**Validation Rules**:
- Name must be unique (API enforces, UI shows error)
- Duration: 1-3600 seconds
- Concurrency: 1-10000
- ScriptPath required if testType === 'CUSTOM'

---

### 2. ServerConfig

**Purpose**: Represents a web server container configuration for testing

**Source**: API endpoint `/servers`

**Fields**:
```typescript
interface ServerConfig {
  id: string;                    // Unique identifier (CUID from API)
  name: string;                  // Unique name (1-100 chars)
  containerImage: string;        // Docker image (e.g., "nginx:alpine")
  route: string;                 // Test route path (must start with '/')
  containerOptions?: ContainerOptions; // Optional resource constraints
  createdAt: string;             // ISO 8601 timestamp
  updatedAt: string;             // ISO 8601 timestamp
}

interface ContainerOptions {
  memory?: string;               // e.g., "512m", "1g"
  cpus?: number;                 // e.g., 0.5, 1, 2
  [key: string]: any;            // Additional Docker options
}
```

**TanStack Query Configuration**:
```typescript
// Query Key Structure
['servers']                      // All servers
['servers', id]                  // Single server by ID

// Cache Strategy
staleTime: 5 * 60 * 1000        // 5 minutes (infrequent changes)
cacheTime: 10 * 60 * 1000       // 10 minutes
refetchOnWindowFocus: false     // Stable data
```

**Mutations**:
- `createServer`: POST `/servers` → invalidates `['servers']`
- `updateServer`: PUT `/servers/:id` → invalidates `['servers']` and `['servers', id]`
- `deleteServer`: DELETE `/servers/:id` → invalidates `['servers']`

**Validation Rules**:
- Name must be unique (API enforces)
- containerImage must match regex: `/^[a-z0-9._/-]+(:[\w.-]+)?$/`
- route must start with '/'
- containerOptions must be valid JSON if provided

---

### 3. TestRun

**Purpose**: Represents a single execution of a benchmark against a server

**Source**: API endpoint `/test-runs`

**Fields**:
```typescript
interface TestRun {
  id: string;                    // Unique identifier (CUID from API)
  benchmarkId: string;           // Reference to BenchmarkConfig
  serverId: string;              // Reference to ServerConfig
  status: TestRunStatus;         // Execution state
  containerId?: string;          // Docker container ID (when running)
  startTime: string;             // ISO 8601 timestamp
  endTime?: string;              // ISO 8601 timestamp (when completed)
  metrics?: PerformanceMetrics;  // Results (when completed)
  errorMessage?: string;         // Error details (when failed)
  createdAt: string;             // ISO 8601 timestamp
}

type TestRunStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
```

**TanStack Query Configuration**:
```typescript
// Query Key Structure
['test-runs']                                  // All test runs
['test-runs', { status: 'RUNNING' }]          // Filtered by status
['test-runs', { benchmarkId: id }]            // Filtered by benchmark
['test-runs', id]                             // Single test run
['test-runs', 'metrics', id]                  // Real-time metrics

// Cache Strategy (Status-Dependent)
staleTime: (data) => {
  if (data?.status === 'RUNNING' || data?.status === 'PENDING') {
    return 1000;  // 1 second (real-time updates)
  }
  return 30 * 60 * 1000;  // 30 minutes (completed tests)
}

// Polling Strategy
refetchInterval: (data) => {
  if (data?.status === 'RUNNING' || data?.status === 'PENDING') {
    return 2000;  // Poll every 2 seconds
  }
  return false;  // Stop polling when complete
}
```

**Mutations**:
- `createTestRun`: POST `/test-runs` → invalidates `['test-runs']`
- `cancelTestRun`: POST `/test-runs/:id/cancel` → invalidates `['test-runs']` and `['test-runs', id]`

**Computed Properties** (Client-Side):
```typescript
interface TestRunWithComputed extends TestRun {
  elapsedTime?: number;          // milliseconds since startTime
  estimatedCompletion?: string;  // ISO 8601 (for running tests)
  isActive: boolean;             // status === 'RUNNING' || 'PENDING'
  isComplete: boolean;           // status === 'COMPLETED' || 'FAILED' || 'CANCELLED'
}
```

---

### 4. PerformanceMetrics

**Purpose**: Performance data collected during test execution

**Source**: Nested in TestRun (API endpoint `/test-runs/:id`)

**Fields**:
```typescript
interface PerformanceMetrics {
  totalRequests: number;         // Total requests sent
  successfulRequests: number;    // HTTP 2xx responses
  failedRequests: number;        // HTTP 4xx/5xx or network errors
  avgResponseTime: number;       // Average latency (ms)
  minResponseTime: number;       // Minimum latency (ms)
  maxResponseTime: number;       // Maximum latency (ms)
  p50ResponseTime: number;       // Median latency (ms)
  p95ResponseTime: number;       // 95th percentile (ms)
  p99ResponseTime: number;       // 99th percentile (ms)
  requestsPerSecond: number;     // Throughput
}
```

**Computed Properties** (Client-Side):
```typescript
interface MetricsWithComputed extends PerformanceMetrics {
  successRate: number;           // (successfulRequests / totalRequests) * 100
  errorRate: number;             // (failedRequests / totalRequests) * 100
  responseTimeRange: number;     // maxResponseTime - minResponseTime
}

// Formatting helpers
function formatMetrics(metrics: PerformanceMetrics) {
  return {
    ...metrics,
    avgResponseTime: `${metrics.avgResponseTime.toFixed(2)}ms`,
    throughput: `${metrics.requestsPerSecond.toFixed(2)} req/s`,
    successRate: `${((metrics.successfulRequests / metrics.totalRequests) * 100).toFixed(1)}%`,
  };
}
```

**Chart Data Transformation**:
```typescript
// Response time histogram (for BarChart)
interface HistogramBucket {
  bucket: string;                // e.g., "0-50ms", "50-100ms"
  count: number;                 // Number of requests in range
}

// Percentiles over time (for LineChart)
interface PercentileDataPoint {
  time: number;                  // Seconds since test start
  p50: number;                   // Median at this time
  p95: number;                   // 95th percentile at this time
  p99: number;                   // 99th percentile at this time
}
```

---

## UI-Specific Entities (Client-Only)

### 5. UserPreferences

**Purpose**: Persistent user settings stored in browser LocalStorage

**Source**: LocalStorage key `wspa_preferences`

**Fields**:
```typescript
interface UserPreferences {
  defaultFilters: {
    benchmark?: string;          // Default benchmark filter (ID)
    server?: string;             // Default server filter (ID)
    status?: TestRunStatus;      // Default status filter
    dateRange?: {
      start: string;             // ISO 8601
      end: string;               // ISO 8601
    };
  };
  paginationSize: number;        // Results per page (default: 20)
  theme?: 'light' | 'dark';      // UI theme preference
  dashboardLayout?: 'grid' | 'list'; // Layout preference
}
```

**Default Values**:
```typescript
const DEFAULT_PREFERENCES: UserPreferences = {
  defaultFilters: {},
  paginationSize: 20,
};
```

**Persistence Strategy**:
- **Write**: On every preference change (debounced 500ms)
- **Read**: On initial app load
- **Sync**: Cross-tab using `storage` event listener
- **Fallback**: In-memory if LocalStorage unavailable (private browsing)

**Validation**:
- paginationSize: 10, 20, 50, 100 (dropdown values)
- dateRange: end must be >= start
- theme: 'light' | 'dark' only

---

### 6. ConnectionState

**Purpose**: Real-time API connectivity status

**Source**: Ephemeral (custom hook polling `/health` or any endpoint)

**Fields**:
```typescript
interface ConnectionState {
  status: 'connected' | 'disconnected' | 'reconnecting';
  lastSuccessfulPing?: string;   // ISO 8601 timestamp
  retryCount: number;             // Current retry attempt
  lastError?: string;             // Most recent error message
}
```

**State Management**:
```typescript
// Custom hook (not TanStack Query)
function useConnectionStatus() {
  const [state, setState] = useState<ConnectionState>({
    status: 'connected',
    retryCount: 0,
  });

  // Health check every 5 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        await apiClient.get('/health');
        setState({
          status: 'connected',
          lastSuccessfulPing: new Date().toISOString(),
          retryCount: 0,
        });
      } catch (error) {
        setState(prev => ({
          status: prev.retryCount > 0 ? 'reconnecting' : 'disconnected',
          retryCount: prev.retryCount + 1,
          lastError: error.message,
        }));
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return state;
}
```

**UI Indicators**:
- `connected`: Green badge, "Connected" text
- `disconnected`: Red badge, "Disconnected" text
- `reconnecting`: Yellow badge, "Reconnecting (attempt X)" text

---

## Query Invalidation Strategy

**Principle**: Invalidate queries conservatively to prevent unnecessary refetches while maintaining data freshness.

### Invalidation Rules

| Mutation | Invalidated Queries |
|----------|---------------------|
| Create Benchmark | `['benchmarks']` |
| Update Benchmark | `['benchmarks']`, `['benchmarks', id]` |
| Delete Benchmark | `['benchmarks']` |
| Create Server | `['servers']` |
| Update Server | `['servers']`, `['servers', id]` |
| Delete Server | `['servers']` |
| Create Test Run | `['test-runs']` |
| Cancel Test Run | `['test-runs']`, `['test-runs', id]` |

### Batch Invalidation

When multiple active tests exist, use batch queries:
```typescript
// Instead of N queries for N tests
const testRuns = useQueries({
  queries: activeTestIds.map(id => ({
    queryKey: ['test-runs', id],
    queryFn: () => fetchTestRun(id),
  })),
});

// Use single batch query
const activeTests = useQuery({
  queryKey: ['test-runs', 'batch', activeTestIds],
  queryFn: () => fetchBatchTestRuns(activeTestIds),
  refetchInterval: 2000,
});
```

---

## Error Handling

### API Errors

```typescript
interface APIError {
  error: string;                 // Error code (e.g., "NOT_FOUND", "VALIDATION_ERROR")
  message: string;               // Human-readable message
  details?: any;                 // Additional context
}
```

**Error Display Strategy**:
- Network errors: Show connection status indicator + toast notification
- Validation errors: Inline form errors (managed by React Hook Form)
- 404 Not Found: Redirect to list view + toast "Resource not found"
- 500 Server Error: Toast with "Server error, please try again"

### Query Error Handling

```typescript
const { data, error, isError } = useQuery({
  queryKey: ['benchmarks'],
  queryFn: fetchBenchmarks,
  retry: 3,                      // Retry 3 times before failing
  retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  onError: (error) => {
    toast.error(`Failed to load benchmarks: ${error.message}`);
  },
});
```

---

## Summary

**Total Entities**: 6 (4 API-backed, 2 client-only)
**Cache Strategy**: Status-dependent staleness, conditional polling for active tests
**Persistence**: LocalStorage for preferences with cross-tab sync
**Error Handling**: Retry with exponential backoff, user-friendly toast notifications

**Next Steps**:
1. ✅ Data model defined
2. ⏭️ Generate component contracts
3. ⏭️ Generate quickstart guide
4. ⏭️ Update agent context
