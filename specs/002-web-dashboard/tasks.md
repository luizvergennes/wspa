# Tasks: Web Dashboard for Benchmark Management

**Input**: Design documents from `/specs/002-web-dashboard/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/component-contracts.md

**Tests**: Test tasks are included based on spec requirements for E2E and component testing

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web application structure**: `apps/web/src/` for frontend code
- **Tests**: `apps/web/tests/` for E2E and component tests
- All paths are relative to repository root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and dependency setup

- [ ] T001 Install TanStack Query v5 dependency in apps/web/package.json
- [ ] T002 [P] Install Recharts dependency in apps/web/package.json for data visualizations
- [ ] T003 [P] Install React Hook Form and Zod dependencies in apps/web/package.json
- [ ] T004 [P] Install shadcn/ui CLI and initialize in apps/web
- [ ] T005 [P] Install Axios dependency in apps/web/package.json for API client
- [ ] T006 Create directory structure: apps/web/src/routes/, apps/web/src/components/, apps/web/src/lib/
- [ ] T007 [P] Create apps/web/src/config.ts for environment variables (VITE_API_URL)
- [ ] T008 [P] Create apps/web/.env.example with API URL template

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T009 Create API client with retry logic in apps/web/src/lib/api/client.ts (exponential backoff: 1s, 2s, 4s, 8s, 16s)
- [ ] T010 [P] Create TanStack Query provider and configuration in apps/web/src/lib/query-provider.tsx
- [ ] T011 [P] Create TypeScript types for API entities in apps/web/src/lib/types/api.ts (BenchmarkConfig, ServerConfig, TestRun, PerformanceMetrics)
- [ ] T012 [P] Install shadcn/ui base components: Button, Card, Input, Textarea, Select, Form, Table, Dialog, Toast, Badge
- [ ] T013 [P] Create base layout with Navigation component in apps/web/src/components/layout/Navigation.tsx
- [ ] T014 [P] Create ConnectionStatus component in apps/web/src/components/layout/ConnectionStatus.tsx with 5-second health check
- [ ] T015 [P] Create NotificationToast component in apps/web/src/components/layout/NotificationToast.tsx
- [ ] T016 [P] Create utility functions in apps/web/src/lib/utils/formatters.ts (formatResponseTime, formatThroughput, formatDuration)
- [ ] T017 [P] Create utility functions in apps/web/src/lib/utils/validators.ts (Zod schemas for forms)
- [ ] T018 [P] Create LocalStorage wrapper in apps/web/src/lib/utils/storage.ts with UserPreferences interface
- [ ] T019 Create root layout in apps/web/src/routes/__root.tsx with Navigation, ConnectionStatus, and Toast provider

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Benchmark Configuration Management (Priority: P1) 🎯 MVP

**Goal**: Users can create, view, edit, and delete reusable benchmark configurations

**Independent Test**: User can navigate to /benchmarks, click "Create Benchmark", fill form (name, description, duration, testType, concurrency), submit, and see new benchmark in list. User can edit and delete benchmarks without needing servers or test runs.

### API Integration for User Story 1

- [ ] T020 [P] [US1] Create benchmark API functions in apps/web/src/lib/api/benchmarks.ts (fetchBenchmarks, fetchBenchmark, createBenchmark, updateBenchmark, deleteBenchmark)
- [ ] T021 [P] [US1] Create useBenchmarks hook in apps/web/src/lib/hooks/useBenchmarks.ts with TanStack Query queries and mutations

### Components for User Story 1

- [ ] T022 [P] [US1] Create BenchmarkForm component in apps/web/src/components/forms/BenchmarkForm.tsx with React Hook Form + Zod validation
- [ ] T023 [P] [US1] Create BenchmarkList component in apps/web/src/components/lists/BenchmarkList.tsx with shadcn Table
- [ ] T024 [US1] Create BenchmarkCard component in apps/web/src/components/cards/BenchmarkCard.tsx for detail view (depends on T022 for shared types)

### Routes for User Story 1

- [ ] T025 [US1] Create benchmarks index route in apps/web/src/routes/benchmarks/index.tsx showing BenchmarkList
- [ ] T026 [P] [US1] Create benchmark create route in apps/web/src/routes/benchmarks/create.tsx with BenchmarkForm
- [ ] T027 [P] [US1] Create benchmark detail/edit route in apps/web/src/routes/benchmarks/[id].tsx with BenchmarkCard and edit mode

### Tests for User Story 1

- [ ] T028 [P] [US1] Component test for BenchmarkForm validation in apps/web/tests/component/benchmark-form.test.ts
- [ ] T029 [P] [US1] E2E test for benchmark CRUD workflow in apps/web/tests/e2e/benchmark-workflow.spec.ts

**Checkpoint**: At this point, User Story 1 should be fully functional - users can manage benchmarks independently

---

## Phase 4: User Story 2 - Server Configuration Registry (Priority: P2)

**Goal**: Users can register, view, edit, and delete web server container configurations

**Independent Test**: User can navigate to /servers, click "Register Server", provide container image, route, optional resource limits, submit, and see server in list. All operations work without requiring benchmarks or tests.

### API Integration for User Story 2

- [ ] T030 [P] [US2] Create server API functions in apps/web/src/lib/api/servers.ts (fetchServers, fetchServer, createServer, updateServer, deleteServer)
- [ ] T031 [P] [US2] Create useServers hook in apps/web/src/lib/hooks/useServers.ts with TanStack Query

### Components for User Story 2

- [ ] T032 [P] [US2] Create ServerForm component in apps/web/src/components/forms/ServerForm.tsx with Docker image validation
- [ ] T033 [P] [US2] Create ServerList component in apps/web/src/components/lists/ServerList.tsx with container icons for known images
- [ ] T034 [US2] Create ServerCard component in apps/web/src/components/cards/ServerCard.tsx for detail view

### Routes for User Story 2

- [ ] T035 [US2] Create servers index route in apps/web/src/routes/servers/index.tsx showing ServerList
- [ ] T036 [P] [US2] Create server create route in apps/web/src/routes/servers/create.tsx with ServerForm
- [ ] T037 [P] [US2] Create server detail/edit route in apps/web/src/routes/servers/[id].tsx with ServerCard

### Tests for User Story 2

- [ ] T038 [P] [US2] Component test for ServerForm Docker image regex validation in apps/web/tests/component/server-form.test.ts
- [ ] T039 [P] [US2] E2E test for server registration workflow in apps/web/tests/e2e/server-workflow.spec.ts

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - users can manage benchmarks and servers

---

## Phase 5: User Story 3 - Test Execution and Monitoring (Priority: P3)

**Goal**: Users can start benchmark tests against servers and monitor real-time progress with 2-second metric updates

**Independent Test**: Given existing benchmarks and servers, user selects both, clicks "Start Test", sees "Running" status with progress bar, views real-time metrics updating every 2 seconds, test completes automatically with final results.

### API Integration for User Story 3

- [ ] T040 [P] [US3] Create test run API functions in apps/web/src/lib/api/test-runs.ts (fetchTestRuns, fetchTestRun, fetchTestRunMetrics, createTestRun, cancelTestRun)
- [ ] T041 [US3] Create useTestRuns hook in apps/web/src/lib/hooks/useTestRuns.ts with filtering support
- [ ] T042 [US3] Create useRealTimeMetrics hook in apps/web/src/lib/hooks/useRealTimeMetrics.ts with conditional 2-second polling (depends on T041 for status tracking)

### Components for User Story 3

- [ ] T043 [P] [US3] Create TestRunForm component in apps/web/src/components/forms/TestRunForm.tsx with benchmark/server dropdowns
- [ ] T044 [P] [US3] Create MetricsCard component in apps/web/src/components/metrics/MetricsCard.tsx with real-time updates and color-coded thresholds
- [ ] T045 [P] [US3] Create TestRunList component in apps/web/src/components/lists/TestRunList.tsx with status badges and progress bars
- [ ] T046 [US3] Create TestRunCard component in apps/web/src/components/cards/TestRunCard.tsx for detail view with MetricsCard

### Routes for User Story 3

- [ ] T047 [US3] Create test-runs index route in apps/web/src/routes/test-runs/index.tsx showing active TestRunList
- [ ] T048 [P] [US3] Create test run create route in apps/web/src/routes/test-runs/create.tsx with TestRunForm
- [ ] T049 [P] [US3] Create test run detail route in apps/web/src/routes/test-runs/[id].tsx with real-time polling

### Tests for User Story 3

- [ ] T050 [P] [US3] Component test for real-time polling hook in apps/web/tests/component/polling.test.ts
- [ ] T051 [P] [US3] E2E test for test execution workflow in apps/web/tests/e2e/test-execution.spec.ts

**Checkpoint**: Users can now execute tests and monitor them in real-time - core benchmarking functionality complete

---

## Phase 6: User Story 4 - Results Analytics and Comparison (Priority: P4)

**Goal**: Users can view detailed analytics with charts and compare results across multiple servers

**Independent Test**: User navigates to /history, sees completed tests, clicks test to view detailed metrics + charts (bar chart histogram, line chart percentiles), selects 2+ tests, clicks "Compare", sees side-by-side metrics with percentage differences highlighted.

### Components for User Story 4

- [ ] T052 [P] [US4] Create ResponseTimeChart component in apps/web/src/components/metrics/ResponseTimeChart.tsx using Recharts BarChart
- [ ] T053 [P] [US4] Create PercentilesChart component in apps/web/src/components/metrics/PercentilesChart.tsx using Recharts LineChart with P50/P95/P99 lines
- [ ] T054 [US4] Create TestHistoryList component in apps/web/src/components/lists/TestHistoryList.tsx with filters (benchmark, server, status, dateRange)
- [ ] T055 [US4] Create ComparisonView component in apps/web/src/components/comparison/ComparisonView.tsx with side-by-side metrics and percentage calculations

### Routes for User Story 4

- [ ] T056 [US4] Create history index route in apps/web/src/routes/history/index.tsx with TestHistoryList and filters
- [ ] T057 [P] [US4] Create comparison route in apps/web/src/routes/history/compare.tsx with ComparisonView (accepts testRunIds query params)
- [ ] T058 [US4] Update test run detail route to include ResponseTimeChart and PercentilesChart in apps/web/src/routes/test-runs/[id].tsx

### Tests for User Story 4

- [ ] T059 [P] [US4] Component test for chart rendering with mock data in apps/web/tests/component/charts.test.ts
- [ ] T060 [P] [US4] E2E test for comparison workflow in apps/web/tests/e2e/comparison.spec.ts

**Checkpoint**: Users can now analyze and compare test results with visual charts - full analytics capability delivered

---

## Phase 7: User Story 5 - Test Cancellation and Control (Priority: P5)

**Goal**: Users can cancel running tests to free resources and restart with corrected configurations

**Independent Test**: Given a running test, user clicks "Cancel Test" button on test run card, confirms dialog, sees status immediately change to "Cancelled", container stopped, notification confirms success.

### Implementation for User Story 5

- [ ] T061 [US5] Add cancel button to TestRunList component in apps/web/src/components/lists/TestRunList.tsx with confirmation dialog
- [ ] T062 [US5] Add cancel button to TestRunCard component in apps/web/src/components/cards/TestRunCard.tsx
- [ ] T063 [US5] Update useTestRuns hook to include cancel mutation with query invalidation in apps/web/src/lib/hooks/useTestRuns.ts

### Tests for User Story 5

- [ ] T064 [P] [US5] E2E test for test cancellation in apps/web/tests/e2e/test-cancellation.spec.ts

**Checkpoint**: All user stories complete - full dashboard functionality delivered

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Performance optimizations, accessibility improvements, error handling refinements

- [ ] T065 [P] Add loading skeletons to all list components for better perceived performance
- [ ] T066 [P] Add error boundaries to route components for graceful error handling
- [ ] T067 [P] Implement pagination in TestHistoryList component (20 results per page)
- [ ] T068 [P] Add search functionality to BenchmarkList and ServerList components
- [ ] T069 [P] Implement cross-tab preference sync using storage event listener in apps/web/src/lib/utils/storage.ts
- [ ] T070 [P] Add keyboard shortcuts for common actions (Ctrl/Cmd+K for search, N for new, etc.)
- [ ] T071 [P] Optimize chart rendering for large datasets (>1000 points) with data sampling in chart components
- [ ] T072 [P] Add ARIA labels and roles for screen reader accessibility across all components
- [ ] T073 [P] Implement focus trap in modals and keyboard navigation in lists
- [ ] T074 [P] Add visual focus indicators (rings) for all interactive elements
- [ ] T075 [P] Create comprehensive error message catalog with actionable guidance
- [ ] T076 Run accessibility audit with axe-core and fix identified issues
- [ ] T077 Run Lighthouse performance audit and optimize bundle size
- [ ] T078 Validate all E2E tests pass successfully

---

## Dependencies & Execution Strategy

### User Story Dependencies

```mermaid
graph TD
    Setup[Phase 1: Setup] --> Foundation[Phase 2: Foundation]
    Foundation --> US1[Phase 3: US1 - Benchmarks]
    Foundation --> US2[Phase 4: US2 - Servers]
    US1 --> US3[Phase 5: US3 - Test Execution]
    US2 --> US3
    US3 --> US4[Phase 6: US4 - Analytics]
    US3 --> US5[Phase 7: US5 - Cancellation]
    US4 --> Polish[Phase 8: Polish]
    US5 --> Polish
```

### Parallel Execution Opportunities

**Phase 1 (Setup)**: Tasks T002-T008 can run in parallel (all marked [P])

**Phase 2 (Foundation)**: Tasks T011-T018 can run in parallel after T009-T010 complete

**Within Each User Story Phase**:
- API integration and components can be built in parallel
- Multiple components within same story can be built in parallel
- Tests can be written in parallel with implementation
- Routes depend on components but can be done in parallel if components are complete

**Example Parallel Execution for US1**:
1. Start: T020 (API) + T021 (Hook) + T022-T024 (Components in parallel)
2. Then: T025-T027 (Routes in parallel after components complete)
3. Finally: T028-T029 (Tests in parallel)

### Independent Testing Criteria

**US1 (Benchmarks)**: Can test by creating, editing, deleting benchmarks without touching servers or test runs
**US2 (Servers)**: Can test by registering, editing, deleting servers without touching benchmarks or test runs
**US3 (Test Execution)**: Requires US1 and US2 complete, but once done, test execution is independently testable
**US4 (Analytics)**: Requires US3 complete (needs completed tests), but analytics features are independently testable
**US5 (Cancellation)**: Requires US3 complete (needs running tests), but cancellation is independently testable

---

## Implementation Strategy

### MVP Scope (Minimum Viable Product)

**Recommended MVP**: Phase 1-3 (Setup + Foundation + US1)
- Delivers: Benchmark management (create, view, edit, delete)
- Users can: Define reusable test configurations
- Value: Foundation for all testing workflows
- Timeline: ~15 tasks (T001-T029)

**MVP+1**: Add Phase 4 (US2 - Servers)
- Delivers: Server registration
- Users can: Define test targets
- Value: Ready to execute tests (with US3)

**Full Feature**: All phases (T001-T078)
- Delivers: Complete dashboard with analytics
- Users can: Execute, monitor, analyze, and compare tests
- Timeline: 78 tasks total

### Incremental Delivery Approach

1. **Sprint 1**: Phase 1-2 (Foundation) - 19 tasks
2. **Sprint 2**: Phase 3 (US1 - Benchmarks) - 10 tasks
3. **Sprint 3**: Phase 4 (US2 - Servers) - 10 tasks
4. **Sprint 4**: Phase 5 (US3 - Test Execution) - 12 tasks
5. **Sprint 5**: Phase 6 (US4 - Analytics) - 9 tasks
6. **Sprint 6**: Phase 7 (US5 - Cancellation) + Phase 8 (Polish) - 18 tasks

**Each sprint delivers a testable, valuable increment**

---

## Summary

**Total Tasks**: 78
- Phase 1 (Setup): 8 tasks
- Phase 2 (Foundation): 11 tasks
- Phase 3 (US1): 10 tasks
- Phase 4 (US2): 10 tasks
- Phase 5 (US3): 12 tasks
- Phase 6 (US4): 9 tasks
- Phase 7 (US5): 4 tasks
- Phase 8 (Polish): 14 tasks

**Parallel Opportunities**: 52 tasks marked [P] can run in parallel (67% of tasks)

**Independent Test Criteria**: Each user story phase includes specific test criteria confirming the story works standalone

**Format Validation**: ✅ All tasks follow checklist format with ID, [P] marker (if applicable), [Story] label (for US phases), and file paths

**Next Steps**:
1. Start with Phase 1 (Setup) - install dependencies
2. Complete Phase 2 (Foundation) - core infrastructure
3. Implement user stories incrementally (US1 → US2 → US3 → US4 → US5)
4. Run tests after each phase to verify independent functionality
5. Finish with Phase 8 (Polish) for production-ready quality
