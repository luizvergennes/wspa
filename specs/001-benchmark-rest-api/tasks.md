# Tasks: Benchmark REST API

**Input**: Design documents from `/specs/001-benchmark-rest-api/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Test tasks are included based on constitution requirements (contract tests, integration tests)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Monorepo structure**: Turborepo with `apps/server/`, `packages/db/`
- **API Server**: `apps/server/src/`
- **Database**: `packages/db/prisma/schema.prisma`
- **Tests**: `tests/` at repository root

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Install Dockerode dependency in apps/server/package.json
- [x] T002 [P] Install Playwright dependency in apps/server/package.json
- [x] T003 [P] Create directories: apps/server/src/routes, apps/server/src/services, apps/server/src/schemas
- [x] T004 [P] Create test directories: tests/contract, tests/integration

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 Add Prisma models to packages/db/prisma/schema.prisma (BenchmarkConfig, ServerConfig, TestRun with all types and enums)
- [x] T006 Generate Prisma client by running bun db:generate in packages/db
- [x] T007 Push Prisma schema to MongoDB by running bun db:push in packages/db
- [x] T008 [P] Create Zod validation schemas in apps/server/src/schemas/benchmark.schema.ts (LoadProfileSchema, CreateBenchmarkSchema, UpdateBenchmarkSchema)
- [x] T009 [P] Create Zod validation schemas in apps/server/src/schemas/server.schema.ts (CreateServerSchema, UpdateServerSchema)
- [x] T010 [P] Create Zod validation schemas in apps/server/src/schemas/test-run.schema.ts (StartTestRunSchema)
- [x] T011 [P] Create error response types in apps/server/src/types/errors.ts (ValidationError, NotFoundError, TooManyRequestsError)
- [x] T012 Create Dockerode service wrapper in apps/server/src/services/docker.service.ts (initialize client, container lifecycle methods, health checks)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Create and Configure Benchmark (Priority: P1) 🎯 MVP

**Goal**: Enable developers to create, retrieve, update, and delete reusable benchmark configurations

**Independent Test**: Create a benchmark via POST /benchmarks, retrieve it via GET, update via PUT, delete via DELETE - all operations work independently without other features

### Tests for User Story 1 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T013 [P] [US1] Contract test for POST /benchmarks in tests/contract/benchmarks.test.ts (validate request/response schemas match OpenAPI spec)
- [x] T014 [P] [US1] Contract test for GET /benchmarks in tests/contract/benchmarks.test.ts
- [x] T015 [P] [US1] Contract test for GET /benchmarks/{id} in tests/contract/benchmarks.test.ts
- [x] T016 [P] [US1] Contract test for PUT /benchmarks/{id} in tests/contract/benchmarks.test.ts
- [x] T017 [P] [US1] Contract test for DELETE /benchmarks/{id} in tests/contract/benchmarks.test.ts
- [x] T018 [P] [US1] Integration test for complete CRUD workflow in tests/integration/benchmark-lifecycle.test.ts

### Implementation for User Story 1

- [x] T019 [P] [US1] Create BenchmarkService in apps/server/src/services/benchmark.service.ts (create, findById, findAll, update, delete methods using Prisma)
- [x] T020 [US1] Create benchmark routes in apps/server/src/routes/benchmark.ts (POST, GET, PUT, DELETE endpoints with Zod validation)
- [x] T021 [US1] Register benchmark routes in apps/server/src/index.ts (import and mount /benchmarks router)
- [x] T022 [US1] Add validation error handling middleware in benchmark routes (catch Zod errors, return 400 with details)
- [x] T023 [US1] Add not-found error handling in benchmark routes (catch Prisma NotFound, return 404)

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Register Web Server Containers (Priority: P2)

**Goal**: Enable DevOps engineers to register, retrieve, update, and delete web server container configurations

**Independent Test**: Register a server via POST /servers, retrieve it via GET, update route/image via PUT, delete via DELETE - works independently of benchmarks or test runs

### Tests for User Story 2 ⚠️

- [x] T024 [P] [US2] Contract test for POST /servers in tests/contract/servers.test.ts
- [x] T025 [P] [US2] Contract test for GET /servers in tests/contract/servers.test.ts
- [x] T026 [P] [US2] Contract test for GET /servers/{id} in tests/contract/servers.test.ts
- [x] T027 [P] [US2] Contract test for PUT /servers/{id} in tests/contract/servers.test.ts
- [x] T028 [P] [US2] Contract test for DELETE /servers/{id} in tests/contract/servers.test.ts
- [x] T029 [P] [US2] Integration test for server registration workflow in tests/integration/server-lifecycle.test.ts

### Implementation for User Story 2

- [x] T030 [P] [US2] Create ServerService in apps/server/src/services/server.service.ts (create, findById, findAll, update, delete methods using Prisma)
- [x] T031 [US2] Create server routes in apps/server/src/routes/server.ts (POST, GET, PUT, DELETE endpoints with Zod validation)
- [x] T032 [US2] Register server routes in apps/server/src/index.ts (import and mount /servers router)
- [x] T033 [US2] Add container image format validation in server routes (validate Docker image reference regex pattern)
- [x] T034 [US2] Add route path validation in server routes (ensure route starts with '/')

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Execute Benchmark Tests (Priority: P3)

**Goal**: Enable developers to initiate and execute benchmark tests against registered servers, collecting performance metrics

**Independent Test**: Create benchmark, register server, start test run via POST /test-runs, verify test executes and stores results - core benchmarking functionality works

### Tests for User Story 3 ⚠️

- [x] T035 [P] [US3] Contract test for POST /test-runs in tests/contract/test-runs.test.ts
- [x] T036 [P] [US3] Contract test for GET /test-runs in tests/contract/test-runs.test.ts
- [x] T037 [P] [US3] Contract test for GET /test-runs/{id} in tests/contract/test-runs.test.ts
- [x] T038 [US3] Integration test for simple load test execution in tests/integration/simple-test-execution.test.ts (full benchmark run with metrics collection)
- [x] T039 [US3] Integration test for custom Playwright test execution in tests/integration/custom-test-execution.test.ts

### Implementation for User Story 3

- [x] T040 [P] [US3] Create MetricsService in apps/server/src/services/metrics.service.ts (histogram calculation, percentile estimation, metrics aggregation)
- [x] T041 [P] [US3] Create TestExecutorService for Simple tests in apps/server/src/services/test-executor.service.ts (Bun fetch loop, concurrent requests, response time tracking)
- [x] T042 [US3] Add Custom test execution to TestExecutorService (Playwright script loading, execution, error handling)
- [x] T043 [US3] Create TestRunService in apps/server/src/services/test-run.service.ts (create test run, update status, store metrics, findById, findAll with filters)
- [x] T044 [US3] Create test orchestration logic in TestRunService (validate container accessibility, start container via Dockerode, execute test, collect metrics, cleanup container)
- [x] T045 [US3] Add in-memory job queue in TestRunService (Map of active runs, limit concurrent tests to 3, queue additional requests)
- [x] T046 [US3] Create test-run routes in apps/server/src/routes/test-run.ts (POST /test-runs to start test, GET /test-runs with query filters, GET /test-runs/{id})
- [x] T047 [US3] Register test-run routes in apps/server/src/index.ts
- [x] T048 [US3] Add error handling for container failures in test-run routes (Docker errors, return 400 with error message)
- [x] T049 [US3] Add error handling for resource exhaustion in test-run routes (concurrent test limit, return 429 with retry guidance)

**Checkpoint**: All core benchmarking functionality complete - tests can be created, servers registered, and benchmarks executed with metrics

---

## Phase 6: User Story 4 - Real-Time Test Monitoring (Priority: P4)

**Goal**: Enable developers to monitor active test runs and see live performance metrics

**Independent Test**: Start a test run, poll GET /test-runs/{id}/metrics every 2 seconds, verify metrics update throughout test duration

### Tests for User Story 4 ⚠️

- [x] T050 [P] [US4] Contract test for GET /test-runs/{id}/metrics in tests/contract/test-runs.test.ts
- [x] T051 [US4] Integration test for real-time metrics polling in tests/integration/realtime-monitoring.test.ts (start test, poll metrics, verify updates)

### Implementation for User Story 4

- [x] T052 [P] [US4] Add in-memory metrics storage in TestRunService (Map<testRunId, currentMetrics>, update during test execution)
- [x] T053 [US4] Create metrics endpoint in apps/server/src/routes/test-run.ts (GET /test-runs/{id}/metrics, return current or final metrics based on status)
- [x] T054 [US4] Add elapsed time calculation in metrics endpoint (Date.now() - startTime)
- [x] T055 [US4] Add estimated completion calculation in metrics endpoint (elapsedTime + remainingDuration based on test config)
- [x] T056 [US4] Add polling guidance to API response headers (Retry-After: 2 for RUNNING tests)

**Checkpoint**: Real-time monitoring fully functional - users can track test progress

---

## Phase 7: User Story 5 - View and Compare Results (Priority: P5)

**Goal**: Enable developers to retrieve detailed test results and compare performance across servers or runs

**Independent Test**: Run same benchmark against 2 different servers, retrieve results via GET /test-runs/{id}, compare via GET /test-runs/compare - side-by-side comparison works

### Tests for User Story 5 ⚠️

- [x] T057 [P] [US5] Contract test for GET /test-runs/compare in tests/contract/test-runs.test.ts
- [x] T058 [US5] Integration test for comparison workflow in tests/integration/results-comparison.test.ts (run tests against multiple servers, compare results)

### Implementation for User Story 5

- [x] T059 [P] [US5] Create comparison endpoint in apps/server/src/routes/test-run.ts (GET /test-runs/compare with testRunIds query param)
- [x] T060 [US5] Implement comparison logic in TestRunService (fetch multiple test runs, extract key metrics, include server names)
- [x] T061 [US5] Add query parameter validation for comparison endpoint (validate comma-separated IDs, check all exist)
- [x] T062 [US5] Add filtering support to list endpoint (GET /test-runs?benchmarkId=X&serverId=Y&status=Z)
- [x] T063 [US5] Add sorting support to list endpoint (orderBy createdAt DESC for historical results)

**Checkpoint**: All user stories should now be independently functional

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T064 [P] Add cancellation endpoint in apps/server/src/routes/test-run.ts (POST /test-runs/{id}/cancel, update status to CANCELLED, cleanup container)
- [ ] T065 [P] Add request logging middleware in apps/server/src/middleware/logging.ts (log all requests with timestamp, method, path, status)
- [x] T066 [P] Add error logging in all services (catch blocks log error details before re-throwing)
- [x] T067 [P] Add graceful shutdown handler in apps/server/src/index.ts (cleanup active containers on SIGTERM/SIGINT)
- [x] T068 Add container cleanup on test completion in TestRunService (always call container.remove() in finally block)
- [ ] T069 Add timeout enforcement in TestExecutorService (force stop test at 2x configured duration, mark as FAILED)
- [ ] T070 [P] Add API documentation endpoint in apps/server/src/index.ts (serve OpenAPI spec at /api/docs)
- [ ] T071 Run quickstart.md validation (execute all curl commands from quickstart guide, verify responses)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-7)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3 → P4 → P5)
- **Polish (Phase 8)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 3 (P3)**: Depends on Foundational (Phase 2) - Requires BenchmarkConfig and ServerConfig models from US1/US2 but can be tested with fixtures
- **User Story 4 (P4)**: Depends on User Story 3 completion (needs test execution to monitor)
- **User Story 5 (P5)**: Depends on User Story 3 completion (needs completed test runs to compare)

**Dependency Graph**:
```
Setup (T001-T004)
    ↓
Foundational (T005-T012) ← BLOCKING
    ↓
    ├─→ US1 (T013-T023) ← MVP
    ├─→ US2 (T024-T034) ← MVP
    └─→ US3 (T035-T049) ← Depends on models from US1/US2
            ↓
            ├─→ US4 (T050-T056)
            └─→ US5 (T057-T063)
                    ↓
                Polish (T064-T071)
```

### Within Each User Story

- Tests (if included) MUST be written and FAIL before implementation
- Schemas before services
- Services before routes
- Routes before registration in index.ts
- Error handling after core implementation
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, US1 and US2 can start in parallel
- All tests for a user story marked [P] can run in parallel
- Schemas within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members (US1 + US2 together)

---

## Parallel Example: User Story 1

```bash
# Launch all tests for User Story 1 together:
Task: "Contract test for POST /benchmarks in tests/contract/benchmarks.test.ts"
Task: "Contract test for GET /benchmarks in tests/contract/benchmarks.test.ts"
Task: "Contract test for GET /benchmarks/{id} in tests/contract/benchmarks.test.ts"
Task: "Contract test for PUT /benchmarks/{id} in tests/contract/benchmarks.test.ts"
Task: "Contract test for DELETE /benchmarks/{id} in tests/contract/benchmarks.test.ts"
Task: "Integration test for complete CRUD workflow in tests/integration/benchmark-lifecycle.test.ts"

# After tests written and failing, launch parallel implementation:
Task: "Create BenchmarkService in apps/server/src/services/benchmark.service.ts"
(can be parallel if service doesn't need routes yet)
```

---

## Parallel Example: User Story 3

```bash
# Launch all parallel preparations together:
Task: "Create MetricsService in apps/server/src/services/metrics.service.ts"
Task: "Create TestExecutorService for Simple tests in apps/server/src/services/test-executor.service.ts"

# Then sequential orchestration (depends on above):
Task: "Add Custom test execution to TestExecutorService"
Task: "Create TestRunService in apps/server/src/services/test-run.service.ts"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 + 3)

1. Complete Phase 1: Setup (T001-T004)
2. Complete Phase 2: Foundational (T005-T012) - CRITICAL
3. Complete Phase 3: User Story 1 (T013-T023)
4. Complete Phase 4: User Story 2 (T024-T034)
5. Complete Phase 5: User Story 3 (T035-T049)
6. **STOP and VALIDATE**: Test end-to-end workflow (create benchmark, register server, run test, verify metrics)
7. Deploy/demo if ready

**MVP Deliverable**: Users can create benchmarks, register servers, execute tests, and view results - core value delivered

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (Configuration Management)
3. Add User Story 2 → Test independently → Deploy/Demo (Server Registration)
4. Add User Story 3 → Test independently → Deploy/Demo (MVP: Full Benchmarking!)
5. Add User Story 4 → Test independently → Deploy/Demo (Real-time Monitoring)
6. Add User Story 5 → Test independently → Deploy/Demo (Comparison & Analysis)
7. Add Polish → Final release

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (Benchmarks)
   - Developer B: User Story 2 (Servers)
3. Both integrate (models exist for US3)
   - Developer A: User Story 3 (Test Execution)
   - Developer B: User Story 4 (Monitoring)
4. Final integration:
   - Developer C: User Story 5 (Comparison)
   - All: Polish phase

---

## Task Summary

**Total Tasks**: 71

**Tasks by Phase**:
- Setup: 4 tasks
- Foundational: 8 tasks (BLOCKING)
- User Story 1 (P1): 11 tasks (6 tests + 5 implementation)
- User Story 2 (P2): 11 tasks (6 tests + 5 implementation)
- User Story 3 (P3): 15 tasks (5 tests + 10 implementation)
- User Story 4 (P4): 7 tasks (2 tests + 5 implementation)
- User Story 5 (P5): 7 tasks (2 tests + 5 implementation)
- Polish: 8 tasks

**Parallel Tasks**: 35 tasks marked [P] (can execute concurrently)

**Sequential Tasks**: 36 tasks (require completion of dependencies)

**Independent Test Criteria**:
- US1: CRUD operations on benchmarks work without servers or test runs
- US2: CRUD operations on servers work without benchmarks or test runs
- US3: Can execute a test with mock/fixture benchmark and server
- US4: Can monitor a running test independent of comparison features
- US5: Can compare results independent of test execution (uses completed runs)

**Suggested MVP Scope**: Phases 1-5 (Setup + Foundational + US1 + US2 + US3) = 38 tasks

**Full Feature Scope**: All phases (71 tasks)

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence

---

## Validation Checklist

✅ All tasks follow checkbox format: `- [ ] [ID] [P?] [Story?] Description with path`
✅ Tasks organized by user story with clear phases
✅ Each user story has independent test criteria
✅ Dependencies clearly documented
✅ Parallel opportunities identified
✅ File paths included in all implementation tasks
✅ Tests written before implementation within each story
✅ MVP scope clearly defined (US1 + US2 + US3)
✅ Foundational phase blocks all user stories
✅ User stories can be developed in parallel after foundation
