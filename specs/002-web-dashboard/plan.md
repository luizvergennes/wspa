# Implementation Plan: Web Dashboard for Benchmark Management

**Branch**: `002-web-dashboard` | **Date**: 2025-10-23 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-web-dashboard/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Create an intuitive web-based dashboard interface for the WSPA Benchmark REST API, enabling users to create and manage benchmark configurations, register web server containers, execute performance tests with real-time monitoring, and analyze results through visualizations and comparative analytics. The dashboard leverages existing Vite + TanStack Router foundation with TanStack Query for data management and shadcn/ui components for the UI layer.

## Technical Context

**Language/Version**: TypeScript 5.8+ / Bun 1.2+
**Primary Dependencies**: Vite 6.x, TanStack Router 1.x, TanStack Query 5.x, shadcn/ui components, Recharts for visualizations
**Storage**: Browser LocalStorage for user preferences (dashboard settings, filters)
**Testing**: Bun test for component tests, Playwright for E2E testing
**Target Platform**: Modern browsers (Chrome, Firefox, Safari, Edge - last 2 versions)
**Project Type**: Web application (frontend-only, consumes existing REST API)
**Performance Goals**: Initial page load <2s, real-time updates every 2s without UI lag, handle 1000+ test results with pagination
**Constraints**: <500ms UI interaction response time, <3s metrics update latency, maintain responsiveness during concurrent polling
**Scale/Scope**: 5 main views (Benchmarks, Servers, Test Runs, Test History, Comparison), ~15 components, API-driven with no backend logic

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle II: Separation of Concerns
✅ **PASS** - Dashboard is cleanly separated from backend API. Frontend communicates via well-defined REST endpoints. No business logic in UI layer - all validation and execution handled by existing API.

### Principle III: Documentation-Driven Development
✅ **PASS** - Comprehensive spec with user scenarios, functional requirements, success criteria. Quickstart guide will be generated in Phase 1.

### Principle IV: Test Integrity and Validation
✅ **PASS** - Dashboard does not interfere with test execution (server-side). Client-side E2E tests will validate UI flows. Real-time polling verified through integration tests.

### Principle V: User Experience Consistency
✅ **PASS** - Spec defines consistent visualization patterns (bar/line charts), progressive disclosure (basic vs advanced filters), and interpretation guidance for metrics.

### Principle VI: Performance and Efficiency
✅ **PASS** - Batch polling strategy minimizes API load. Pagination prevents performance degradation with large datasets. LocalStorage for preferences avoids unnecessary API calls.

### Principle VII: Scientific Rigor and Transparency
✅ **PASS** - Dashboard displays all metrics without manipulation. Comparison view shows raw percentage differences. Warning messages for invalid comparisons maintain transparency.

### Principle VIII: Extensibility and Integration Standards
✅ **PASS** - Consumes existing OpenAPI-compliant REST API. Environment variable configuration for API endpoint enables different deployment contexts.

**Overall Status**: ✅ ALL GATES PASSED - No constitution violations. Dashboard design aligns with separation of concerns, transparency, and user experience principles.

## Project Structure

### Documentation (this feature)

```text
specs/002-web-dashboard/
├── plan.md              # This file
├── research.md          # Phase 0 output (technology best practices)
├── data-model.md        # Phase 1 output (client-side state model)
├── quickstart.md        # Phase 1 output (user guide)
├── contracts/           # Phase 1 output (component contracts)
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
apps/web/
├── src/
│   ├── routes/
│   │   ├── benchmarks/
│   │   │   ├── index.tsx           # Benchmarks list view
│   │   │   ├── create.tsx          # Create benchmark form
│   │   │   └── [id].tsx            # Benchmark details/edit
│   │   ├── servers/
│   │   │   ├── index.tsx           # Servers list view
│   │   │   ├── create.tsx          # Register server form
│   │   │   └── [id].tsx            # Server details/edit
│   │   ├── test-runs/
│   │   │   ├── index.tsx           # Active test runs
│   │   │   ├── create.tsx          # Start test form
│   │   │   └── [id].tsx            # Test run details
│   │   ├── history/
│   │   │   ├── index.tsx           # Test history with filters
│   │   │   └── compare.tsx         # Comparison view
│   │   └── index.tsx               # Dashboard home
│   ├── components/
│   │   ├── ui/                     # shadcn/ui components
│   │   ├── forms/
│   │   │   ├── BenchmarkForm.tsx
│   │   │   ├── ServerForm.tsx
│   │   │   └── TestRunForm.tsx
│   │   ├── metrics/
│   │   │   ├── MetricsCard.tsx     # Real-time metrics display
│   │   │   ├── ResponseTimeChart.tsx # Bar chart (histogram)
│   │   │   └── PercentilesChart.tsx  # Line chart (P50/P95/P99)
│   │   ├── lists/
│   │   │   ├── BenchmarkList.tsx
│   │   │   ├── ServerList.tsx
│   │   │   └── TestRunList.tsx
│   │   └── layout/
│   │       ├── Navigation.tsx
│   │       ├── ConnectionStatus.tsx
│   │       └── NotificationToast.tsx
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.ts           # API client with retry logic
│   │   │   ├── benchmarks.ts       # Benchmark queries/mutations
│   │   │   ├── servers.ts          # Server queries/mutations
│   │   │   └── test-runs.ts        # Test run queries/mutations
│   │   ├── hooks/
│   │   │   ├── useBenchmarks.ts    # TanStack Query hooks
│   │   │   ├── useServers.ts
│   │   │   ├── useTestRuns.ts
│   │   │   └── useRealTimeMetrics.ts # Polling hook
│   │   ├── utils/
│   │   │   ├── formatters.ts       # Format times, throughput
│   │   │   ├── validators.ts       # Form validation
│   │   │   └── storage.ts          # LocalStorage helpers
│   │   └── types/
│   │       └── api.ts              # TypeScript types for API
│   └── config.ts                   # Environment variables
└── tests/
    ├── e2e/
    │   ├── benchmark-workflow.spec.ts
    │   ├── server-workflow.spec.ts
    │   ├── test-execution.spec.ts
    │   └── comparison.spec.ts
    └── component/
        ├── forms.test.ts
        ├── charts.test.ts
        └── polling.test.ts
```

**Structure Decision**: Web application structure using TanStack Router's file-based routing. Routes map 1:1 with navigation sections. Components organized by domain (forms, metrics, lists) for reusability. API client layer abstracts all backend communication with automatic retry and connection status handling.

## Complexity Tracking

> **No constitution violations - this section left empty**

---

## Phase 0: Research & Technology Alignment

### Research Tasks

1. **TanStack Query Best Practices for Real-Time Polling**
   - Question: How to implement efficient 2-second polling without memory leaks or excessive re-renders?
   - Question: How to batch multiple queries for concurrent test runs?
   - Question: How to handle stale data and background refetching?

2. **shadcn/ui Component Integration Patterns**
   - Question: Which shadcn components best fit forms, data tables, charts, and notifications?
   - Question: How to customize theme while maintaining accessibility?
   - Question: Best practices for form validation with shadcn + React Hook Form?

3. **Recharts Configuration for Performance Metrics**
   - Question: How to render bar charts for response time histograms?
   - Question: How to display multi-line percentile charts (P50, P95, P99)?
   - Question: How to optimize chart rendering for large datasets (10k+ data points)?

4. **API Connection Resilience Patterns**
   - Question: How to implement auto-retry with exponential backoff?
   - Question: How to display connection status without blocking UI?
   - Question: How to queue mutations when offline and sync when reconnected?

5. **Browser LocalStorage Best Practices**
   - Question: How to structure preference storage for dashboard settings?
   - Question: How to handle storage quota exceeded errors?
   - Question: How to sync preferences across multiple browser tabs?

**Output**: `research.md` with consolidated findings and technology recommendations

---

## Phase 1: Design Artifacts

### Data Model (Client-Side State)

**Output**: `data-model.md`

**Client-Side Entities**:

1. **BenchmarkConfig** (mirrors API)
   - Fields: id, name, description, loadProfile (duration, testType, concurrency, scriptPath?), createdAt, updatedAt
   - State: cached in TanStack Query with 5-minute stale time
   - Mutations: create, update, delete

2. **ServerConfig** (mirrors API)
   - Fields: id, name, containerImage, route, containerOptions?, createdAt, updatedAt
   - State: cached in TanStack Query with 5-minute stale time
   - Mutations: create, update, delete

3. **TestRun** (mirrors API)
   - Fields: id, benchmarkId, serverId, status, containerId?, startTime, endTime?, metrics?, errorMessage?, createdAt
   - State: cached with 2-second stale time for active runs, 30-minute for completed
   - Mutations: create, cancel
   - Real-time: polling enabled when status is "PENDING" or "RUNNING"

4. **PerformanceMetrics** (nested in TestRun)
   - Fields: totalRequests, successfulRequests, failedRequests, avgResponseTime, minResponseTime, maxResponseTime, p50ResponseTime, p95ResponseTime, p99ResponseTime, requestsPerSecond
   - Computed: errorRate (derived from successful/total), successRate

5. **UserPreferences** (LocalStorage only)
   - Fields: defaultFilters (benchmark, server, status, dateRange), paginationSize, theme?, dashboardLayout?
   - Persistence: LocalStorage key "wspa_preferences"
   - Sync: cross-tab using storage event listener

6. **ConnectionState** (ephemeral UI state)
   - Fields: status (connected | disconnected | reconnecting), lastSuccessfulPing, retryCount
   - State: managed by custom hook with 5-second health check

### API Contracts (Component Interfaces)

**Output**: `contracts/component-contracts.md`

**Form Contracts**:
- BenchmarkForm: Props (initialData?, onSubmit, onCancel), Events (submit with BenchmarkInput, cancel)
- ServerForm: Props (initialData?, onSubmit, onCancel), Events (submit with ServerInput, cancel)
- TestRunForm: Props (benchmarks, servers, onSubmit, onCancel), Events (submit with {benchmarkId, serverId})

**Metrics Contracts**:
- MetricsCard: Props (metrics, status, elapsedTime?, estimatedCompletion?)
- ResponseTimeChart: Props (histogram: {bucket: string, count: number}[])
- PercentilesChart: Props (data: {time: number, p50: number, p95: number, p99: number}[])

**List Contracts**:
- BenchmarkList: Props (benchmarks, onSelect, onDelete), Events (select with id, delete with id)
- ServerList: Props (servers, onSelect, onDelete), Events (select with id, delete with id)
- TestRunList: Props (testRuns, onSelect, onCancel), Events (select with id, cancel with id)

**Hook Contracts**:
- useBenchmarks(): Returns {data, isLoading, error, create, update, delete}
- useServers(): Returns {data, isLoading, error, create, update, delete}
- useTestRuns(filters?): Returns {data, isLoading, error, create, cancel}
- useRealTimeMetrics(testRunId, enabled): Returns {metrics, status, elapsedTime, isPolling}

### Quickstart Guide

**Output**: `quickstart.md`

**Sections**:
1. Prerequisites (API running, Docker available)
2. Configuration (set VITE_API_URL environment variable)
3. Installation (bun install, bun dev)
4. First Benchmark (step-by-step walkthrough)
5. First Test Run (create, monitor, view results)
6. Comparison Workflow (run multiple tests, compare)
7. Troubleshooting (connection issues, API errors, browser compatibility)

---

## Phase 2: Task Decomposition

**Note**: This phase is handled by the `/speckit.tasks` command, not by `/speckit.plan`.

The tasks will be organized by:
1. Setup (dependencies, configuration)
2. API client layer (with retry/reconnect logic)
3. Hooks (TanStack Query integration)
4. UI components (forms, charts, lists)
5. Routes (views with routing)
6. E2E tests (workflow validation)

Estimated tasks: ~40-50 tasks across 6-8 phases

---

## Agent Context Update

After Phase 1 completion, run:
```bash
.specify/scripts/bash/update-agent-context.sh claude
```

This will add the following to `CLAUDE.md`:
- Vite 6.x + TanStack Router 1.x + TanStack Query 5.x (frontend stack)
- shadcn/ui components + Recharts (UI layer)
- Real-time polling patterns with batch requests
- LocalStorage for client-side preferences
- Connection resilience with auto-retry

---

## Next Steps

1. ✅ Phase 0: Research completed (findings in `research.md`)
2. ✅ Phase 1: Design artifacts generated (`data-model.md`, `contracts/`, `quickstart.md`)
3. ⏭️ Phase 2: Run `/speckit.tasks` to generate task breakdown
4. ⏭️ Phase 3: Implement tasks following TDD (tests first, then implementation)

**Recommendation**: Proceed to `/speckit.tasks` to generate detailed implementation tasks.
