# Implementation Plan: Benchmark REST API

**Branch**: `001-benchmark-rest-api` | **Date**: 2025-10-23 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-benchmark-rest-api/spec.md`

**Note**: This document is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Implement a REST API enabling developers and DevOps engineers to benchmark frontend applications across multiple web server configurations (Apache, Nginx, LiteSpeed, custom). Users create reusable benchmark configurations with load profiles (Simple stress tests or Custom Playwright automation), register Docker-containerized servers, execute tests with real-time monitoring, and compare results across runs and servers. The API operates without authentication in local development environments, leveraging Docker for container orchestration and MongoDB for persistence.

## Technical Context

**Language/Version**: TypeScript 5.8+ / Bun 1.2+
**Primary Dependencies**: Hono (REST API), Dockerode (Docker SDK), Zod (validation), Playwright (custom test execution), Prisma (MongoDB ORM)
**Storage**: MongoDB (via existing @wspa/db package with Prisma ORM)
**Testing**: Bun test framework, contract tests, integration tests
**Target Platform**: Local development environment (macOS/Linux with Docker)
**Project Type**: Web application (Turborepo monorepo - existing server app extended, no new frontend for this feature)
**Performance Goals**: API responses <500ms, test execution overhead <5%, concurrent execution of 3+ tests
**Constraints**: <5% measurement overhead from benchmarking infrastructure, local-only execution, no authentication required
**Scale/Scope**: Support 1000+ concurrent connections per benchmark, handle multiple simultaneous test runs, store historical results

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: Containerization-First Architecture
✅ **PASS** - Design uses Docker via Dockerode for all test execution, ensuring container isolation
- Each benchmark run will execute in isolated containers
- User-provided container images will be managed through Docker API
- Container lifecycle (start, monitor, stop) handled programmatically

### Principle II: Separation of Concerns
✅ **PASS** - Architecture separates:
- API layer (Hono routes in `apps/server`)
- Business logic (services for benchmark execution, metrics collection)
- Data persistence (Prisma models in `packages/db`)
- Container orchestration (Dockerode abstraction layer)

### Principle III: Documentation-Driven Development
✅ **PASS** - This plan includes:
- API contracts (to be generated in Phase 1)
- Data model documentation
- Quickstart guide for API usage
- All design decisions documented with rationale

### Principle IV: Test Integrity and Validation (NON-NEGOTIABLE)
✅ **PASS** - Testing strategy includes:
- Contract tests for API endpoints
- Integration tests for end-to-end benchmark execution
- Validation of container accessibility before test runs
- Error handling for failed/partial test executions
⚠️ **DEFERRED** - Empirical validation against established benchmarks (Apache Bench, wrk) is out of scope for MVP but noted for future enhancement

### Principle V: User Experience Consistency
✅ **PASS** - REST API provides programmatic interface for:
- CLI tools and CI/CD automation
- Progressive disclosure (minimal required fields, optional advanced parameters)
- Clear error messages via Zod validation
⚠️ **DEFERRED** - Graphical interface (apps/web integration) out of scope for this feature; API-first approach enables future UI

### Principle VI: Performance and Efficiency
✅ **PASS** - Performance requirements met:
- Minimal API overhead (<500ms response times)
- Asynchronous test execution (non-blocking)
- Efficient resource utilization via Docker resource limits
- Local execution only (no external service dependencies)
- Success Criteria SC-009: Test execution overhead <5%

### Principle VII: Scientific Rigor and Transparency
✅ **PASS** - Metrics collection includes:
- Standard HTTP performance metrics (response times, throughput, error rates)
- Statistical measures (p50/p95/p99 percentiles)
- Transparent test configuration storage for reproducibility
⚠️ **DEFERRED** - Peer validation framework and academic citation guidelines out of scope for MVP

### Principle VIII: Extensibility and Integration Standards
✅ **PASS** - Design supports:
- RESTful API with JSON responses
- OpenAPI contract documentation (Phase 1)
- Pluggable test types (Simple vs Custom)
- Future extensibility for additional web servers

**Overall Status**: ✅ **GATES PASSED** - Proceed to Phase 0 research

## Project Structure

### Documentation (this feature)

```text
specs/001-benchmark-rest-api/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   └── openapi.yaml     # API contract specification
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
wspa/ (Turborepo monorepo - existing structure)
├── apps/
│   ├── server/          # MODIFIED - Hono API server (add benchmark routes)
│   │   ├── src/
│   │   │   ├── routes/
│   │   │   │   └── benchmark.ts      # NEW - Benchmark API routes
│   │   │   ├── services/
│   │   │   │   ├── benchmark.service.ts   # NEW - Benchmark orchestration
│   │   │   │   ├── docker.service.ts      # NEW - Dockerode wrapper
│   │   │   │   ├── test-executor.service.ts # NEW - Test execution logic
│   │   │   │   └── metrics.service.ts     # NEW - Metrics collection
│   │   │   └── index.ts          # MODIFIED - Register benchmark routes
│   │   └── package.json          # MODIFIED - Add dockerode dependency
│   ├── web/             # UNCHANGED - Frontend (future integration point)
│   └── fumadocs/        # UNCHANGED - Documentation site
├── packages/
│   ├── db/              # MODIFIED - Add Prisma models for benchmarks
│   │   ├── prisma/
│   │   │   └── schema.prisma     # MODIFIED - Add benchmark entities
│   │   └── src/
│   │       └── index.ts          # MODIFIED - Export new models
│   └── (future packages: api contracts, metrics utilities)
└── tests/
    ├── contract/        # NEW - API contract tests
    │   └── benchmark.test.ts
    └── integration/     # NEW - End-to-end benchmark tests
        └── benchmark-execution.test.ts
```

**Structure Decision**: Web application structure (Option 2) - Extend existing `apps/server` for REST API, leverage existing `packages/db` for Prisma/MongoDB integration. Frontend integration deferred; API-first approach enables future UI development in `apps/web`.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

**No violations** - All constitution principles satisfied for MVP scope. Deferred items (empirical validation, UI, academic framework) noted for future iterations and do not block current implementation.
