# Research: Benchmark REST API

**Feature**: 001-benchmark-rest-api
**Phase**: 0 - Technology Research and Decision Rationale
**Date**: 2025-10-23

## Overview

This document consolidates research decisions for implementing the Benchmark REST API feature. All technology choices leverage the existing Better-T-Stack boilerplate while minimizing external dependencies.

## Technology Decisions

### 1. Docker Orchestration: Dockerode

**Decision**: Use Dockerode library for Docker container management

**Rationale**:
- Official Docker SDK for Node.js with TypeScript support
- Direct integration with Docker Engine API via Unix socket (`/var/run/docker.sock`)
- Programmatic control over container lifecycle (create, start, stop, remove, logs, stats)
- Event streaming for real-time container monitoring
- Well-maintained (active development, 10M+ weekly downloads)
- Minimal footprint compared to alternatives (Docker CLI wrapper overhead)

**Alternatives Considered**:
- **dockerode** (CHOSEN): Direct API access, TypeScript types, event-driven monitoring
- **docker-cli-js**: Wrapper around Docker CLI - adds unnecessary process spawning overhead
- **child_process exec('docker ...')**: Manual command execution - error-prone, no type safety

**Implementation Approach**:
- Initialize Dockerode client pointing to `/var/run/docker.sock`
- Abstract Docker operations in `docker.service.ts` for testability
- Use container events API for real-time metrics collection
- Implement resource limits (CPU, memory) for fair benchmarking

### 2. Load Testing: Built-in HTTP Client + Playwright

**Decision**: Use Bun's native `fetch` for simple load tests, Playwright for custom automation

**Rationale**:
- **Simple Tests**: Bun's `fetch` is extremely performant (native implementation in Zig)
  - No external dependencies needed
  - Asynchronous concurrency via Promise.all()
  - Built-in timing APIs (Performance API)
- **Custom Tests**: Playwright for browser automation
  - Already mentioned in user requirements for custom test type
  - Full browser automation for realistic load simulation
  - Headless mode for performance

**Alternatives Considered**:
- **k6**: Mentioned in spec but requires separate Go binary, adds deployment complexity
- **autocannon**: Node.js HTTP benchmarking tool - redundant with Bun fetch performance
- **Apache Bench (ab)**: External binary dependency, less flexibility
- **wrk**: C-based tool, external dependency, limited scripting

**Implementation Approach**:
- Simple tests: Concurrent fetch requests tracking response times, status codes
- Custom tests: Execute user-provided Playwright scripts with timeout and error handling
- Metrics collection: Aggregate statistics (min/max/avg/percentiles) using streaming calculations

### 3. Metrics Collection and Percentile Calculation

**Decision**: Streaming percentile algorithm (t-digest or simple histogram)

**Rationale**:
- Must calculate p50/p95/p99 without storing all response times in memory
- Long-running tests (hours) or high concurrency (1000+) would exhaust memory
- Real-time metrics require incremental updates

**Alternatives Considered**:
- **t-digest library** (tdigest npm package): Accurate percentile estimation, memory-efficient
- **Simple histogram bins**: Fixed bins (0-10ms, 10-50ms, 50-100ms, etc.) - less accurate but lightweight
- **Full array storage + sort**: Memory-intensive, not feasible for large datasets

**Implementation Approach**:
- Use lightweight histogram approach for MVP (good enough for <5% overhead requirement)
- Track min/max/sum/count for average calculation
- Bin response times into predefined ranges
- Calculate approximate percentiles from histogram distribution
- Future: Upgrade to t-digest if precision requirements increase

### 4. Real-Time Metrics Streaming

**Decision**: Polling-based approach (client polls `/benchmarks/{id}/metrics`)

**Rationale**:
- RESTful pattern consistent with API design
- No WebSocket/SSE infrastructure needed (simpler implementation)
- Metrics update every 2 seconds (per SC-003) - polling acceptable for this frequency
- Stateless API design (no connection management)

**Alternatives Considered**:
- **Server-Sent Events (SSE)**: Requires persistent connections, adds complexity
- **WebSockets**: Overkill for one-way metric updates, stateful connections
- **Long polling**: More complex than simple polling, minimal latency benefit for 2s updates
- **HTTP/2 Server Push**: Browser-specific, limited client control

**Implementation Approach**:
- Store current metrics in-memory during test execution
- Persist to MongoDB only on test completion
- API endpoint returns current state from memory or database depending on test status
- Client polls at desired interval (recommended 2s)

### 5. Data Validation: Zod

**Decision**: Use Zod for runtime validation (already in project catalog)

**Rationale**:
- Type-safe schema validation with TypeScript inference
- Already included in workspace catalog dependencies
- Excellent Hono integration via `@hono/zod-validator`
- Clear error messages for API consumers

**Implementation Approach**:
- Define schemas for each entity (BenchmarkConfig, ServerConfig, TestRun)
- Use Hono middleware for automatic request validation
- Export types from schemas for type safety across codebase

### 6. MongoDB Schema Design

**Decision**: Use Prisma schema with MongoDB provider (existing setup)

**Rationale**:
- Project already uses Prisma with MongoDB (@wspa/db package)
- Type-safe database access with generated client
- Schema migrations via Prisma CLI
- Relationship management built-in

**Key Design Considerations**:
- **Embedded vs Referenced Documents**:
  - BenchmarkConfig: Root document (frequently accessed independently)
  - ServerConfig: Root document (reusable across benchmarks)
  - TestRun: Root document with embedded metrics (atomic writes, read performance)
  - LoadProfile: Embedded in BenchmarkConfig (always accessed together)
  - PerformanceMetrics: Embedded in TestRun (large but accessed atomically)

**Implementation Approach**:
- Add models to existing `packages/db/prisma/schema.prisma`
- Use MongoDB ObjectId for primary keys
- Store results as embedded documents for atomic operations
- Index on benchmark/server IDs for comparison queries

### 7. Concurrent Test Execution

**Decision**: In-memory job queue with Worker pool pattern

**Rationale**:
- No external queue dependency (Redis, BullMQ) for MVP
- Bun's lightweight threads for concurrent execution
- Sufficient for local development use case
- Can upgrade to persistent queue if needed for multi-instance deployment

**Implementation Approach**:
- Maintain Map<testRunId, TestExecution> in memory
- Limit concurrent executions (configurable, default 3)
- Queue additional requests until slots available
- Store status in MongoDB for persistence across restarts
- Resume interrupted tests on startup (future enhancement)

### 8. Error Handling and Recovery

**Decision**: Graceful degradation with detailed error logging

**Patterns**:
- Container failures: Mark test as failed, capture Docker logs
- Script errors (Playwright): Catch exceptions, record error details, partial metrics if available
- Resource exhaustion: Return 429 Too Many Requests with retry guidance
- Invalid container references: Validate accessibility before starting test
- Test timeouts: Enforce max duration (2x configured duration), force cleanup

**Implementation Approach**:
- Try-catch all async operations
- Store error messages and stack traces in TestRun entity
- Return appropriate HTTP status codes (400 validation, 404 not found, 500 server error)
- Cleanup containers on errors (always call container.remove())

## Performance Optimization Strategies

### Minimize Benchmarking Overhead (<5% requirement)

1. **Use native Bun fetch**: Avoid HTTP client libraries (axios, got, etc.)
2. **Streaming metrics calculation**: No full array storage
3. **Efficient container monitoring**: Poll Docker stats API at 1s intervals (balance accuracy vs overhead)
4. **Async/await patterns**: Non-blocking I/O for all operations
5. **Database batch writes**: Buffer metrics, write every 10s during test execution

### Ensure Fair Comparisons

1. **Identical resource limits**: Apply same CPU/memory constraints to all containers
2. **Network isolation**: Each container in own Docker network
3. **Clean state**: Remove and recreate containers between runs (no state leakage)
4. **Randomize test order**: When comparing servers, randomize execution order to eliminate temporal bias

## Development Workflow

### Prisma Migrations

```bash
# Add new models to packages/db/prisma/schema.prisma
bun db:generate  # Generate Prisma Client
bun db:push      # Push schema to MongoDB (development)
```

### Dependency Installation

```bash
# In apps/server
bun add dockerode
bun add -d @types/dockerode

# Playwright (for custom tests)
bun add playwright
```

### Testing Strategy

1. **Unit Tests**: Mock Dockerode for service layer tests
2. **Contract Tests**: Validate API responses against OpenAPI schema
3. **Integration Tests**: Real Docker containers with test fixtures
4. **Performance Tests**: Verify <5% overhead requirement

## Open Questions and Future Enhancements

### MVP Limitations (Explicitly Out of Scope)

- **Multi-instance deployment**: Current design assumes single API server
- **Persistent job queue**: In-memory queue sufficient for local use
- **Advanced metrics**: CPU/memory profiling, network I/O breakdown
- **Historical trends UI**: API-only for MVP, web visualization future
- **Authentication**: Local-only deployment assumption

### Future Considerations

1. **Distributed execution**: Redis-backed queue for multi-worker support
2. **Result retention policy**: Auto-cleanup old test runs after X days
3. **Export formats**: CSV/PDF report generation
4. **Benchmark templates**: Pre-configured profiles for common scenarios
5. **Container health checks**: Verify server responds before starting test
6. **Rate limiting**: Protect against accidental resource exhaustion

## References

- [Dockerode Documentation](https://github.com/apocas/dockerode)
- [Bun Performance Benchmarks](https://bun.sh/docs/runtime/bunfetch)
- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Prisma MongoDB Guide](https://www.prisma.io/docs/orm/overview/databases/mongodb)
- [HTTP Load Testing Best Practices](https://blog.bearer.com/http-load-testing-best-practices/)
