# Component Contracts: Web Dashboard UI Components

**Feature**: 002-web-dashboard
**Date**: 2025-10-23
**Purpose**: Define prop interfaces, event handlers, and component behaviors

## Overview

This document specifies the contracts (interfaces) for all React components in the Web Dashboard. Each contract defines props, events, internal state, and expected behaviors to ensure consistent implementation.

---

## Form Components

### BenchmarkForm

**Purpose**: Create or edit benchmark configuration

**Props**:
```typescript
interface BenchmarkFormProps {
  initialData?: Partial<BenchmarkConfig>;  // Pre-populate for edit mode
  onSubmit: (data: BenchmarkInput) => void | Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;                     // Show loading state during submission
}

interface BenchmarkInput {
  name: string;
  description: string;
  loadProfile: {
    duration: number;
    testType: 'SIMPLE' | 'CUSTOM';
    concurrency: number;
    scriptPath?: string;
  };
}
```

**Events**:
- `onSubmit(data)`: Fires when form is valid and user clicks "Save"
- `onCancel()`: Fires when user clicks "Cancel" button

**Validation**:
- Name: Required, 1-100 characters, unique (API validates uniqueness)
- Description: Required, 1-500 characters
- Duration: Required, number 1-3600
- Test Type: Required, radio buttons
- Concurrency: Required, number 1-10000
- Script Path: Required if testType === 'CUSTOM', file path format

**Internal State**:
- Form values (managed by React Hook Form)
- Validation errors (displayed inline)
- Submission loading state

**Behavior**:
- Pre-populate fields if `initialData` provided
- Disable submit button while `isLoading === true`
- Show "Script Path" field only when testType === 'CUSTOM'
- Reset form after successful submission
- Display validation errors below each field

---

### ServerForm

**Purpose**: Register or edit server configuration

**Props**:
```typescript
interface ServerFormProps {
  initialData?: Partial<ServerConfig>;
  onSubmit: (data: ServerInput) => void | Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

interface ServerInput {
  name: string;
  containerImage: string;
  route: string;
  containerOptions?: Record<string, any>;
}
```

**Events**:
- `onSubmit(data)`: Fires when form is valid
- `onCancel()`: Fires on cancel button click

**Validation**:
- Name: Required, 1-100 characters, unique
- Container Image: Required, matches Docker image regex `/^[a-z0-9._/-]+(:[\w.-]+)?$/`
- Route: Required, must start with '/'
- Container Options: Optional, valid JSON object

**Internal State**:
- Form values
- JSON editor for containerOptions (with syntax validation)
- Validation errors

**Behavior**:
- Show JSON editor for advanced users (collapsible section)
- Provide Docker image suggestions (nginx:alpine, httpd:alpine, etc.)
- Validate JSON syntax before submission
- Show example containerOptions in placeholder

---

### TestRunForm

**Purpose**: Start a new test run

**Props**:
```typescript
interface TestRunFormProps {
  benchmarks: BenchmarkConfig[];           // Available benchmarks for dropdown
  servers: ServerConfig[];                 // Available servers for dropdown
  onSubmit: (data: TestRunInput) => void | Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

interface TestRunInput {
  benchmarkId: string;
  serverId: string;
}
```

**Events**:
- `onSubmit(data)`: Fires when both benchmark and server selected
- `onCancel()`: Fires on cancel

**Validation**:
- Benchmark: Required, must exist in `benchmarks` array
- Server: Required, must exist in `servers` array

**Internal State**:
- Selected benchmark ID
- Selected server ID
- Preview of selected configuration (read-only display)

**Behavior**:
- Show benchmark details when selected (duration, type, concurrency)
- Show server details when selected (image, route)
- Disable submit until both selections made
- Show warning if trying to start >3 concurrent tests

---

## Metrics & Visualization Components

### MetricsCard

**Purpose**: Display real-time or final test metrics

**Props**:
```typescript
interface MetricsCardProps {
  metrics: PerformanceMetrics | null;
  status: TestRunStatus;
  elapsedTime?: number;                    // milliseconds
  estimatedCompletion?: string;            // ISO 8601 timestamp
  showCharts?: boolean;                    // Show inline charts
}
```

**Computed Display Values**:
- Success Rate: `(successfulRequests / totalRequests) * 100`
- Error Rate: `(failedRequests / totalRequests) * 100`
- Formatted response times: "X.XXms"
- Formatted throughput: "X.XX req/s"

**Behavior**:
- Show loading skeleton if `metrics === null && status === 'RUNNING'`
- Show progress bar based on `elapsedTime` vs expected duration
- Auto-update time display every second
- Highlight metrics in green (good) or red (poor) based on thresholds
- Show "Test Running..." message if status === 'RUNNING'
- Show "Test Complete" with summary if status === 'COMPLETED'

**Thresholds** (for color coding):
- Success Rate: >95% = green, 80-95% = yellow, <80% = red
- Avg Response Time: <100ms = green, 100-500ms = yellow, >500ms = red
- Error Rate: <1% = green, 1-5% = yellow, >5% = red

---

### ResponseTimeChart

**Purpose**: Bar chart showing response time distribution

**Props**:
```typescript
interface ResponseTimeChartProps {
  histogram: HistogramBucket[];
  title?: string;
  height?: number;                         // Default: 300px
}

interface HistogramBucket {
  bucket: string;                          // e.g., "0-50ms"
  count: number;
}
```

**Behavior**:
- Render using Recharts BarChart
- X-axis: Response time buckets
- Y-axis: Request count
- Show tooltip with exact count on hover
- Responsive container (100% width)
- Blue bars (#3b82f6)

**Data Transformation** (if needed):
```typescript
// If API returns raw response times, bucket them client-side
function createHistogram(responseTimes: number[]): HistogramBucket[] {
  const buckets = [
    { min: 0, max: 50, label: '0-50ms' },
    { min: 50, max: 100, label: '50-100ms' },
    { min: 100, max: 200, label: '100-200ms' },
    { min: 200, max: 500, label: '200-500ms' },
    { min: 500, max: 1000, label: '500ms-1s' },
    { min: 1000, max: Infinity, label: '>1s' },
  ];

  return buckets.map(bucket => ({
    bucket: bucket.label,
    count: responseTimes.filter(t => t >= bucket.min && t < bucket.max).length,
  }));
}
```

---

### PercentilesChart

**Purpose**: Line chart showing P50/P95/P99 over test duration

**Props**:
```typescript
interface PercentilesChartProps {
  data: PercentileDataPoint[];
  title?: string;
  height?: number;                         // Default: 300px
}

interface PercentileDataPoint {
  time: number;                            // Seconds since test start
  p50: number;                             // Median response time (ms)
  p95: number;                             // 95th percentile (ms)
  p99: number;                             // 99th percentile (ms)
}
```

**Behavior**:
- Render using Recharts LineChart
- X-axis: Time (seconds)
- Y-axis: Response time (ms)
- Three lines: P50 (green), P95 (orange), P99 (red)
- Show legend identifying each line
- Tooltip shows all three values at hover point
- Responsive container

**Color Scheme**:
- P50: #10b981 (green - median is typically good)
- P95: #f59e0b (orange - warning zone)
- P99: #ef4444 (red - worst case)

---

## List Components

### BenchmarkList

**Purpose**: Display all benchmark configurations

**Props**:
```typescript
interface BenchmarkListProps {
  benchmarks: BenchmarkConfig[];
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  isLoading?: boolean;
  searchQuery?: string;                    // Filter by name/description
}
```

**Events**:
- `onSelect(id)`: Navigate to benchmark details
- `onDelete(id)`: Show confirmation dialog, then delete

**Display Columns**:
- Name (clickable)
- Description (truncated to 50 chars)
- Test Type (badge: SIMPLE or CUSTOM)
- Duration (formatted: "30s", "5m")
- Concurrency (number)
- Created At (relative: "2 hours ago")
- Actions (Edit, Delete buttons)

**Behavior**:
- Show loading skeleton if `isLoading === true`
- Filter rows by `searchQuery` (case-insensitive, matches name or description)
- Show empty state if no benchmarks
- Confirmation dialog before delete: "Delete benchmark '{name}'? This cannot be undone."
- Disable delete button if benchmark has active test runs

---

### ServerList

**Purpose**: Display all registered servers

**Props**:
```typescript
interface ServerListProps {
  servers: ServerConfig[];
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  isLoading?: boolean;
  searchQuery?: string;
}
```

**Events**:
- `onSelect(id)`: Navigate to server details
- `onDelete(id)`: Confirm and delete

**Display Columns**:
- Name (clickable)
- Container Image (with icon for known images)
- Route
- Options (badge if containerOptions present)
- Created At
- Actions (Edit, Delete)

**Behavior**:
- Show Docker logos for common images (nginx, apache, litespeed)
- Filter by name or containerImage
- Prevent delete if server has active test runs
- Empty state: "No servers registered. Register your first server to begin testing."

---

### TestRunList

**Purpose**: Display test runs (active or historical)

**Props**:
```typescript
interface TestRunListProps {
  testRuns: TestRun[];
  onSelect: (id: string) => void;
  onCancel?: (id: string) => void;         // Only for active tests
  showMetrics?: boolean;                   // Show inline metrics preview
  isLoading?: boolean;
}
```

**Events**:
- `onSelect(id)`: Navigate to test run details
- `onCancel(id)`: Confirm and cancel running test

**Display Columns**:
- Status (badge with color: RUNNING=blue, COMPLETED=green, FAILED=red, CANCELLED=gray)
- Benchmark Name
- Server Name
- Started At (relative time)
- Duration (elapsed for running, total for completed)
- Success Rate (if completed)
- Actions (View Details, Cancel if running)

**Behavior**:
- Real-time updates for running tests (via TanStack Query polling)
- Show progress bar for running tests
- Click row to navigate to details
- Cancel button only visible for RUNNING tests
- Confirmation before cancel: "Cancel test run? Container will be stopped."

---

## Layout Components

### Navigation

**Purpose**: Main navigation menu

**Props**:
```typescript
interface NavigationProps {
  currentPath: string;                     // For active link highlighting
}
```

**Menu Items**:
```typescript
const navItems = [
  { path: '/', label: 'Dashboard', icon: HomeIcon },
  { path: '/benchmarks', label: 'Benchmarks', icon: ChartBarIcon },
  { path: '/servers', label: 'Servers', icon: ServerIcon },
  { path: '/test-runs', label: 'Active Tests', icon: PlayIcon },
  { path: '/history', label: 'History', icon: ClockIcon },
];
```

**Behavior**:
- Highlight active menu item based on `currentPath`
- Show badge on "Active Tests" with count of running tests
- Responsive: hamburger menu on mobile
- Keyboard accessible (tab navigation)

---

### ConnectionStatus

**Purpose**: Display API connection status

**Props**:
```typescript
interface ConnectionStatusProps {
  status: 'connected' | 'disconnected' | 'reconnecting';
  retryCount?: number;
}
```

**Visual States**:
- Connected: Green dot + "Connected" text
- Disconnected: Red dot + "Disconnected" text
- Reconnecting: Yellow pulsing dot + "Reconnecting (attempt X)"

**Behavior**:
- Fixed position in header (top-right corner)
- Automatically updates every 5 seconds
- Click to manually retry connection
- Show last successful ping time in tooltip

---

### NotificationToast

**Purpose**: Display success/error notifications

**Props**:
```typescript
interface ToastProps {
  variant: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;                       // Auto-dismiss time (ms), default: 5000
  onClose?: () => void;
}
```

**Behavior**:
- Slide in from top-right corner
- Auto-dismiss after `duration` milliseconds
- Manual dismiss with X button
- Stack multiple toasts vertically
- Pause auto-dismiss on hover

**Usage Triggers**:
- Success: "Benchmark created successfully"
- Error: "Failed to delete server: {error message}"
- Warning: "Cannot start test: 3 tests already running"
- Info: "Connection restored"

---

## Hook Contracts

### useBenchmarks

**Purpose**: Manage benchmark data with TanStack Query

**Returns**:
```typescript
interface UseBenchmarksReturn {
  data: BenchmarkConfig[] | undefined;
  isLoading: boolean;
  error: Error | null;
  create: UseMutateFunction<BenchmarkConfig, Error, BenchmarkInput>;
  update: UseMutateFunction<BenchmarkConfig, Error, { id: string; data: Partial<BenchmarkInput> }>;
  delete: UseMutateFunction<void, Error, string>;
}
```

**Usage**:
```typescript
const { data: benchmarks, isLoading, create } = useBenchmarks();

// Create benchmark
create({ name: 'My Test', description: '...', loadProfile: { ... } });
```

---

### useServers

**Purpose**: Manage server data

**Returns**:
```typescript
interface UseServersReturn {
  data: ServerConfig[] | undefined;
  isLoading: boolean;
  error: Error | null;
  create: UseMutateFunction<ServerConfig, Error, ServerInput>;
  update: UseMutateFunction<ServerConfig, Error, { id: string; data: Partial<ServerInput> }>;
  delete: UseMutateFunction<void, Error, string>;
}
```

---

### useTestRuns

**Purpose**: Manage test runs with optional filtering

**Params**:
```typescript
interface UseTestRunsParams {
  status?: TestRunStatus;
  benchmarkId?: string;
  serverId?: string;
}
```

**Returns**:
```typescript
interface UseTestRunsReturn {
  data: TestRun[] | undefined;
  isLoading: boolean;
  error: Error | null;
  create: UseMutateFunction<TestRun, Error, TestRunInput>;
  cancel: UseMutateFunction<void, Error, string>;
}
```

---

### useRealTimeMetrics

**Purpose**: Poll test run metrics in real-time

**Params**:
```typescript
interface UseRealTimeMetricsParams {
  testRunId: string;
  enabled: boolean;                        // Only poll when enabled
}
```

**Returns**:
```typescript
interface UseRealTimeMetricsReturn {
  metrics: PerformanceMetrics | null;
  status: TestRunStatus;
  elapsedTime: number;                     // milliseconds
  isPolling: boolean;                      // true if actively polling
  estimatedCompletion?: string;
}
```

**Behavior**:
- Poll every 2 seconds when `enabled === true && status === 'RUNNING'`
- Stop polling when status changes to 'COMPLETED', 'FAILED', or 'CANCELLED'
- Calculate `elapsedTime` from `startTime` to current time
- Estimate completion based on configured test duration

---

## Summary

**Total Components**: 15
- Forms: 3 (BenchmarkForm, ServerForm, TestRunForm)
- Metrics: 3 (MetricsCard, ResponseTimeChart, PercentilesChart)
- Lists: 3 (BenchmarkList, ServerList, TestRunList)
- Layout: 3 (Navigation, ConnectionStatus, NotificationToast)
- Hooks: 4 (useBenchmarks, useServers, useTestRuns, useRealTimeMetrics)

**Testing Strategy**:
- Unit tests for individual components with mocked data
- Integration tests for form submission flows
- E2E tests for complete user workflows

**Accessibility**:
- All interactive elements keyboard accessible
- ARIA labels for screen readers
- Color contrast meets WCAG 2.1 AA standards
- Focus indicators visible

**Next Steps**:
1. ✅ Component contracts defined
2. ⏭️ Generate quickstart guide
3. ⏭️ Update agent context
