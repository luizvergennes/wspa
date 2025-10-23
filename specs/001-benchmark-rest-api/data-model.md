# Data Model: Benchmark REST API

**Feature**: 001-benchmark-rest-api
**Phase**: 1 - Data Model Design
**Date**: 2025-10-23

## Overview

This document defines all entities, their attributes, relationships, and validation rules for the Benchmark REST API feature. The data model uses MongoDB via Prisma ORM, leveraging both embedded documents (for atomicity) and references (for reusability).

## Entity Relationship Diagram

```
┌─────────────────────┐         ┌─────────────────────┐
│  BenchmarkConfig    │         │   ServerConfig      │
├─────────────────────┤         ├─────────────────────┤
│ id: ObjectId        │         │ id: ObjectId        │
│ name: String        │         │ name: String        │
│ description: String │         │ containerImage: Str │
│ loadProfile: {...}  │         │ route: String       │
│ createdAt: DateTime │         │ createdAt: DateTime │
│ updatedAt: DateTime │         │ updatedAt: DateTime │
└──────────┬──────────┘         └──────────┬──────────┘
           │                               │
           │         ┌─────────────────────┴─────────┐
           │         │                               │
           └─────────┼───► TestRun ◄─────────────────┘
                     │
                     ├─────────────────────┤
                     │ id: ObjectId        │
                     │ benchmarkId: ObjId  │
                     │ serverId: ObjectId  │
                     │ status: Enum        │
                     │ startTime: DateTime │
                     │ endTime: DateTime?  │
                     │ metrics: {...}      │
                     │ errorMessage: Str?  │
                     │ createdAt: DateTime │
                     └─────────────────────┘
```

## Entities

### 1. BenchmarkConfig

**Purpose**: Stores reusable benchmark test configurations

**Attributes**:

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| id | ObjectId | Yes | Auto-generated | Unique identifier |
| name | String | Yes | 1-100 chars | Human-readable benchmark name |
| description | String | Yes | 1-500 chars | Purpose and context of benchmark |
| loadProfile | LoadProfile | Yes | Object validation | Embedded load test configuration |
| createdAt | DateTime | Yes | Auto-generated | Creation timestamp |
| updatedAt | DateTime | Yes | Auto-updated | Last modification timestamp |

**LoadProfile Embedded Object**:

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| duration | Int | Yes | 1 ≤ n ≤ 86400 (24h) | Test duration in seconds |
| testType | Enum | Yes | "SIMPLE" \| "CUSTOM" | Type of load test |
| concurrency | Int | Yes | 1 ≤ n ≤ 10000 | Concurrent requests/users |
| scriptPath | String? | Conditional | Required if CUSTOM | Path to Playwright script |

**Validation Rules**:
- `name` must be unique per user (future: add userId field for multi-tenant)
- `duration` must be positive integer ≤ 86400 (24 hours max)
- `concurrency` must be positive integer ≤ 10000
- `scriptPath` required and non-empty when `testType === "CUSTOM"`
- `scriptPath` must not be set when `testType === "SIMPLE"`

**Indexes**:
- Primary: `id`
- Secondary: `name` (unique)
- Secondary: `createdAt` (for listing/sorting)

**Example**:
```json
{
  "id": "507f1f77bcf86cd799439011",
  "name": "Homepage Load Test",
  "description": "Stress test for homepage under load",
  "loadProfile": {
    "duration": 60,
    "testType": "SIMPLE",
    "concurrency": 100
  },
  "createdAt": "2025-10-23T10:00:00Z",
  "updatedAt": "2025-10-23T10:00:00Z"
}
```

---

### 2. ServerConfig

**Purpose**: Stores registered web server container configurations

**Attributes**:

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| id | ObjectId | Yes | Auto-generated | Unique identifier |
| name | String | Yes | 1-100 chars | Human-readable server name |
| containerImage | String | Yes | Valid Docker image ref | Docker image name/tag |
| route | String | Yes | Starts with '/' | Target route to benchmark |
| containerOptions | JSON? | No | Valid JSON object | Docker container options |
| createdAt | DateTime | Yes | Auto-generated | Creation timestamp |
| updatedAt | DateTime | Yes | Auto-updated | Last modification timestamp |

**Validation Rules**:
- `name` must be unique
- `containerImage` must be valid Docker image reference (regex: `^[a-z0-9._/-]+(:[\w.-]+)?$`)
- `route` must start with `/` (e.g., `/app`, `/index.html`, `/`)
- `containerOptions` if provided must be valid JSON (CPU limits, memory, env vars)

**Indexes**:
- Primary: `id`
- Secondary: `name` (unique)
- Secondary: `containerImage` (for querying by image)

**Example**:
```json
{
  "id": "507f1f77bcf86cd799439012",
  "name": "Nginx Production Config",
  "containerImage": "nginx:1.25-alpine",
  "route": "/app",
  "containerOptions": {
    "HostConfig": {
      "Memory": 536870912,
      "NanoCpus": 1000000000
    }
  },
  "createdAt": "2025-10-23T10:00:00Z",
  "updatedAt": "2025-10-23T10:00:00Z"
}
```

---

### 3. TestRun

**Purpose**: Represents a single execution of a benchmark against a server

**Attributes**:

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| id | ObjectId | Yes | Auto-generated | Unique test run identifier |
| benchmarkId | ObjectId | Yes | Valid BenchmarkConfig ID | Reference to benchmark config |
| serverId | ObjectId | Yes | Valid ServerConfig ID | Reference to server config |
| status | Enum | Yes | See status enum | Current execution state |
| containerId | String? | No | Docker container ID | Active container ID |
| startTime | DateTime | Yes | Auto-generated on start | Test execution start time |
| endTime | DateTime? | No | Set on completion | Test execution end time |
| metrics | PerformanceMetrics? | No | Embedded object | Collected performance data |
| errorMessage | String? | No | Max 1000 chars | Error details if failed |
| createdAt | DateTime | Yes | Auto-generated | Record creation timestamp |

**Status Enum**:
- `PENDING`: Test queued but not started
- `RUNNING`: Test currently executing
- `COMPLETED`: Test finished successfully
- `FAILED`: Test encountered error
- `CANCELLED`: Test manually cancelled

**PerformanceMetrics Embedded Object**:

| Field | Type | Description |
|-------|------|-------------|
| totalRequests | Int | Total HTTP requests executed |
| successfulRequests | Int | Requests with 2xx/3xx status |
| failedRequests | Int | Requests with 4xx/5xx or timeout |
| avgResponseTime | Float | Average response time (ms) |
| minResponseTime | Float | Minimum response time (ms) |
| maxResponseTime | Float | Maximum response time (ms) |
| p50ResponseTime | Float | 50th percentile (median) |
| p95ResponseTime | Float | 95th percentile |
| p99ResponseTime | Float | 99th percentile |
| throughput | Float | Requests per second |
| errorRate | Float | Percentage of failed requests |
| responseTimeHistogram | JSON | Binned response time distribution |
| statusCodeCounts | JSON | Count by status code |

**Validation Rules**:
- `benchmarkId` must reference existing BenchmarkConfig
- `serverId` must reference existing ServerConfig
- Status transitions must be valid:
  - `PENDING` → `RUNNING` → `COMPLETED`/`FAILED`/`CANCELLED`
  - Cannot transition from terminal states (`COMPLETED`/`FAILED`/`CANCELLED`)
- `endTime` must be ≥ `startTime`
- `metrics` only present when status is `COMPLETED`
- `errorMessage` only present when status is `FAILED`

**Indexes**:
- Primary: `id`
- Compound: `(benchmarkId, serverId, createdAt)` - for comparison queries
- Secondary: `status` - for active test monitoring
- Secondary: `createdAt` - for historical listing

**State Transitions**:
```
PENDING ──start()──► RUNNING ──complete()──► COMPLETED
           │            │
           │            └──fail()──► FAILED
           │
           └──cancel()──► CANCELLED
```

**Example**:
```json
{
  "id": "507f1f77bcf86cd799439013",
  "benchmarkId": "507f1f77bcf86cd799439011",
  "serverId": "507f1f77bcf86cd799439012",
  "status": "COMPLETED",
  "containerId": "abc123def456",
  "startTime": "2025-10-23T10:05:00Z",
  "endTime": "2025-10-23T10:06:00Z",
  "metrics": {
    "totalRequests": 6000,
    "successfulRequests": 5940,
    "failedRequests": 60,
    "avgResponseTime": 45.3,
    "minResponseTime": 12.1,
    "maxResponseTime": 234.5,
    "p50ResponseTime": 42.0,
    "p95ResponseTime": 89.2,
    "p99ResponseTime": 156.7,
    "throughput": 100.0,
    "errorRate": 1.0,
    "responseTimeHistogram": {
      "0-10": 120,
      "10-50": 4800,
      "50-100": 900,
      "100-200": 120,
      "200+": 60
    },
    "statusCodeCounts": {
      "200": 5940,
      "500": 60
    }
  },
  "createdAt": "2025-10-23T10:04:55Z"
}
```

---

## Prisma Schema Definition

```prisma
// Add to packages/db/prisma/schema.prisma

model BenchmarkConfig {
  id          String   @id @default(auto()) @map("_id") @db.ObjectId
  name        String   @unique
  description String
  loadProfile LoadProfile
  testRuns    TestRun[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("benchmark_configs")
}

type LoadProfile {
  duration    Int
  testType    TestType
  concurrency Int
  scriptPath  String?
}

enum TestType {
  SIMPLE
  CUSTOM
}

model ServerConfig {
  id               String   @id @default(auto()) @map("_id") @db.ObjectId
  name             String   @unique
  containerImage   String
  route            String
  containerOptions Json?
  testRuns         TestRun[]
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  @@map("server_configs")
}

model TestRun {
  id          String               @id @default(auto()) @map("_id") @db.ObjectId
  benchmarkId String               @db.ObjectId
  serverId    String               @db.ObjectId
  status      TestRunStatus
  containerId String?
  startTime   DateTime
  endTime     DateTime?
  metrics     PerformanceMetrics?
  errorMessage String?
  createdAt   DateTime             @default(now())

  benchmark   BenchmarkConfig @relation(fields: [benchmarkId], references: [id])
  server      ServerConfig    @relation(fields: [serverId], references: [id])

  @@index([benchmarkId, serverId, createdAt])
  @@index([status])
  @@map("test_runs")
}

enum TestRunStatus {
  PENDING
  RUNNING
  COMPLETED
  FAILED
  CANCELLED
}

type PerformanceMetrics {
  totalRequests        Int
  successfulRequests   Int
  failedRequests       Int
  avgResponseTime      Float
  minResponseTime      Float
  maxResponseTime      Float
  p50ResponseTime      Float
  p95ResponseTime      Float
  p99ResponseTime      Float
  throughput           Float
  errorRate            Float
  responseTimeHistogram Json
  statusCodeCounts     Json
}
```

## Relationships

1. **BenchmarkConfig → TestRun**: One-to-Many
   - One benchmark configuration can have many test runs
   - Cascade delete: When benchmark deleted, optionally keep test runs (soft delete) or cascade

2. **ServerConfig → TestRun**: One-to-Many
   - One server configuration can have many test runs
   - Cascade delete: When server deleted, optionally keep test runs or cascade

3. **TestRun → BenchmarkConfig & ServerConfig**: Many-to-One
   - Each test run references exactly one benchmark and one server

## Query Patterns

### Common Queries

1. **List all benchmarks**:
   ```typescript
   await prisma.benchmarkConfig.findMany({
     orderBy: { createdAt: 'desc' }
   })
   ```

2. **Get benchmark with recent test runs**:
   ```typescript
   await prisma.benchmarkConfig.findUnique({
     where: { id },
     include: {
       testRuns: {
         take: 10,
         orderBy: { createdAt: 'desc' }
       }
     }
   })
   ```

3. **Compare servers for same benchmark**:
   ```typescript
   await prisma.testRun.findMany({
     where: {
       benchmarkId,
       status: 'COMPLETED'
     },
     include: {
       server: true
     },
     orderBy: { createdAt: 'desc' }
   })
   ```

4. **Get active test runs**:
   ```typescript
   await prisma.testRun.findMany({
     where: { status: 'RUNNING' },
     include: {
       benchmark: true,
       server: true
     }
   })
   ```

5. **Historical results for trend analysis**:
   ```typescript
   await prisma.testRun.findMany({
     where: {
       benchmarkId,
       serverId,
       status: 'COMPLETED'
     },
     select: {
       id: true,
       createdAt: true,
       metrics: true
     },
     orderBy: { createdAt: 'asc' }
   })
   ```

## Migration Workflow

```bash
# 1. Add models to packages/db/prisma/schema.prisma
# 2. Generate Prisma Client
cd packages/db
bun db:generate

# 3. Push schema to MongoDB (development)
bun db:push

# 4. Verify in MongoDB
bun db:studio
```

## Data Validation (Zod Schemas)

Zod schemas will mirror Prisma models for runtime validation. Example:

```typescript
// apps/server/src/schemas/benchmark.schema.ts
import { z } from 'zod'

export const LoadProfileSchema = z.object({
  duration: z.number().int().min(1).max(86400),
  testType: z.enum(['SIMPLE', 'CUSTOM']),
  concurrency: z.number().int().min(1).max(10000),
  scriptPath: z.string().optional()
}).refine(
  data => data.testType !== 'CUSTOM' || data.scriptPath,
  { message: 'scriptPath required for CUSTOM test type' }
)

export const CreateBenchmarkSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  loadProfile: LoadProfileSchema
})
```

## Notes

- All timestamps in UTC
- ObjectIds are MongoDB's native 12-byte identifiers
- Embedded documents (LoadProfile, PerformanceMetrics) stored directly in parent document
- JSON fields for flexible container options and histogram data
- Status enum enforces valid state transitions
- Indexes optimized for common query patterns (comparison, historical trends)
