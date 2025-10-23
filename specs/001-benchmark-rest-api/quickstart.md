# Quickstart Guide: Benchmark REST API

**Feature**: 001-benchmark-rest-api
**Version**: 1.0.0
**Last Updated**: 2025-10-23

## Overview

This guide demonstrates how to use the Benchmark REST API to test frontend applications across multiple web server configurations and analyze performance results.

## Prerequisites

- **Docker**: Installed and running locally (`docker info` should work)
- **Web Server Containers**: Docker images with your application (e.g., `nginx:alpine`, `httpd:alpine`, custom images)
- **API Server**: WSPA API server running at `http://localhost:3000`

## Quick Start (5 minutes)

### 1. Create a Benchmark Configuration

Define how you want to test your application:

```bash
curl -X POST http://localhost:3000/benchmarks \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Homepage Performance Test",
    "description": "Testing homepage under moderate load",
    "loadProfile": {
      "duration": 60,
      "testType": "SIMPLE",
      "concurrency": 50
    }
  }'
```

**Response**:
```json
{
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Homepage Performance Test",
    "description": "Testing homepage under moderate load",
    "loadProfile": {
      "duration": 60,
      "testType": "SIMPLE",
      "concurrency": 50
    },
    "createdAt": "2025-10-23T10:00:00Z",
    "updatedAt": "2025-10-23T10:00:00Z"
  }
}
```

Save the `id` for later use: `BENCHMARK_ID=507f1f77bcf86cd799439011`

### 2. Register Your Web Servers

Register each server configuration you want to compare:

**Nginx Server**:
```bash
curl -X POST http://localhost:3000/servers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nginx Alpine",
    "containerImage": "nginx:alpine",
    "route": "/index.html"
  }'
```

**Response**: `NGINX_SERVER_ID=507f1f77bcf86cd799439012`

**Apache Server**:
```bash
curl -X POST http://localhost:3000/servers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Apache Latest",
    "containerImage": "httpd:latest",
    "route": "/index.html"
  }'
```

**Response**: `APACHE_SERVER_ID=507f1f77bcf86cd799439013`

### 3. Run Benchmark Tests

Execute the benchmark against each server:

**Test Nginx**:
```bash
curl -X POST http://localhost:3000/test-runs \
  -H "Content-Type: application/json" \
  -d '{
    "benchmarkId": "507f1f77bcf86cd799439011",
    "serverId": "507f1f77bcf86cd799439012"
  }'
```

**Response**:
```json
{
  "data": {
    "id": "507f1f77bcf86cd799439014",
    "benchmarkId": "507f1f77bcf86cd799439011",
    "serverId": "507f1f77bcf86cd799439012",
    "status": "PENDING",
    "startTime": "2025-10-23T10:05:00Z",
    "createdAt": "2025-10-23T10:04:55Z"
  }
}
```

Save the test run ID: `NGINX_TEST_ID=507f1f77bcf86cd799439014`

**Test Apache** (same benchmark, different server):
```bash
curl -X POST http://localhost:3000/test-runs \
  -H "Content-Type: application/json" \
  -d '{
    "benchmarkId": "507f1f77bcf86cd799439011",
    "serverId": "507f1f77bcf86cd799439013"
  }'
```

Save the test run ID: `APACHE_TEST_ID=507f1f77bcf86cd799439015`

### 4. Monitor Test Progress (Real-Time)

Poll for current metrics while test is running:

```bash
# Check Nginx test progress
curl http://localhost:3000/test-runs/$NGINX_TEST_ID/metrics
```

**Response** (while RUNNING):
```json
{
  "data": {
    "testRunId": "507f1f77bcf86cd799439014",
    "status": "RUNNING",
    "elapsedTime": 30,
    "estimatedCompletion": "2025-10-23T10:05:30Z",
    "metrics": {
      "totalRequests": 1500,
      "successfulRequests": 1495,
      "failedRequests": 5,
      "avgResponseTime": 42.3,
      "minResponseTime": 10.2,
      "maxResponseTime": 156.8,
      "p50ResponseTime": 38.5,
      "p95ResponseTime": 78.2,
      "p99ResponseTime": 125.4,
      "throughput": 50.0,
      "errorRate": 0.33
    }
  }
}
```

**Tip**: Poll every 2 seconds with `watch -n 2 curl ...` or write a script.

### 5. View Final Results

Once test status is `COMPLETED`, retrieve full results:

```bash
curl http://localhost:3000/test-runs/$NGINX_TEST_ID
```

**Response**:
```json
{
  "data": {
    "id": "507f1f77bcf86cd799439014",
    "benchmarkId": "507f1f77bcf86cd799439011",
    "serverId": "507f1f77bcf86cd799439012",
    "status": "COMPLETED",
    "startTime": "2025-10-23T10:05:00Z",
    "endTime": "2025-10-23T10:06:00Z",
    "metrics": {
      "totalRequests": 3000,
      "successfulRequests": 2985,
      "failedRequests": 15,
      "avgResponseTime": 41.8,
      "minResponseTime": 9.5,
      "maxResponseTime": 234.2,
      "p50ResponseTime": 38.2,
      "p95ResponseTime": 82.5,
      "p99ResponseTime": 145.6,
      "throughput": 50.0,
      "errorRate": 0.5,
      "responseTimeHistogram": {
        "0-10": 45,
        "10-50": 2700,
        "50-100": 200,
        "100-200": 40,
        "200+": 15
      },
      "statusCodeCounts": {
        "200": 2985,
        "500": 10,
        "503": 5
      }
    },
    "createdAt": "2025-10-23T10:04:55Z"
  }
}
```

### 6. Compare Results

Compare Nginx vs Apache performance:

```bash
curl "http://localhost:3000/test-runs/compare?testRunIds=$NGINX_TEST_ID,$APACHE_TEST_ID"
```

**Response**:
```json
{
  "data": [
    {
      "testRunId": "507f1f77bcf86cd799439014",
      "serverName": "Nginx Alpine",
      "metrics": {
        "avgResponseTime": 41.8,
        "p95ResponseTime": 82.5,
        "throughput": 50.0,
        "errorRate": 0.5
      }
    },
    {
      "testRunId": "507f1f77bcf86cd799439015",
      "serverName": "Apache Latest",
      "metrics": {
        "avgResponseTime": 55.3,
        "p95ResponseTime": 125.8,
        "throughput": 48.2,
        "errorRate": 1.2
      }
    }
  ]
}
```

**Result**: Nginx shows ~24% lower average response time and ~2.4x lower error rate! 🎯

## Advanced Usage

### Custom Load Test with Playwright

Create a custom automation script:

**1. Write Playwright test** (`/path/to/custom-test.spec.ts`):
```typescript
import { test } from '@playwright/test'

test('user journey', async ({ page }) => {
  // Navigate to homepage
  await page.goto('/')

  // Click navigation
  await page.click('nav a:has-text("Products")')

  // Search
  await page.fill('input[type="search"]', 'laptop')
  await page.press('input[type="search"]', 'Enter')

  // Wait for results
  await page.waitForSelector('.product-card')
})
```

**2. Create benchmark with CUSTOM type**:
```bash
curl -X POST http://localhost:3000/benchmarks \
  -H "Content-Type: application/json" \
  -d '{
    "name": "User Journey Test",
    "description": "Simulating real user navigation flow",
    "loadProfile": {
      "duration": 120,
      "testType": "CUSTOM",
      "concurrency": 10,
      "scriptPath": "/path/to/custom-test.spec.ts"
    }
  }'
```

**3. Run test** (same process as before):
```bash
curl -X POST http://localhost:3000/test-runs \
  -H "Content-Type: application/json" \
  -d '{"benchmarkId": "<ID>", "serverId": "<SERVER_ID>"}'
```

### Advanced Server Configuration

Register server with resource limits:

```bash
curl -X POST http://localhost:3000/servers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nginx Limited Resources",
    "containerImage": "nginx:alpine",
    "route": "/app",
    "containerOptions": {
      "HostConfig": {
        "Memory": 134217728,
        "NanoCpus": 500000000,
        "CpuShares": 512
      }
    }
  }'
```

**Resource Limits**:
- `Memory`: 128MB (in bytes)
- `NanoCpus`: 0.5 CPU cores (500000000 nanocores)
- `CpuShares`: Relative CPU weight

### List and Filter Test Runs

**Get all test runs for a specific benchmark**:
```bash
curl "http://localhost:3000/test-runs?benchmarkId=$BENCHMARK_ID"
```

**Get only completed tests**:
```bash
curl "http://localhost:3000/test-runs?status=COMPLETED"
```

**Get tests for specific benchmark AND server**:
```bash
curl "http://localhost:3000/test-runs?benchmarkId=$BENCHMARK_ID&serverId=$SERVER_ID"
```

### Update Benchmark Configuration

Modify existing benchmark (e.g., increase concurrency):

```bash
curl -X PUT http://localhost:3000/benchmarks/$BENCHMARK_ID \
  -H "Content-Type: application/json" \
  -d '{
    "loadProfile": {
      "duration": 60,
      "testType": "SIMPLE",
      "concurrency": 100
    }
  }'
```

### Cancel Running Test

Stop a test in progress:

```bash
curl -X POST http://localhost:3000/test-runs/$TEST_RUN_ID/cancel
```

## Best Practices

### Fair Comparisons

1. **Identical Resource Limits**: Set same `containerOptions` for all servers
2. **Clean Environment**: Delete previous containers before new tests
3. **Randomize Test Order**: Run Server A, then B, then A again to eliminate temporal bias
4. **Multiple Runs**: Execute each test 3-5 times and average results
5. **Warm-Up**: Run short warmup test before actual benchmark

### Performance Tips

1. **Don't Overload**: Limit concurrent tests to 3 (or host CPU cores)
2. **Monitor Host**: Keep host CPU < 80% to avoid measurement skew
3. **Network Isolation**: Use Docker networks (handled automatically)
4. **Storage**: Use tmpfs volumes for temporary data (faster I/O)

### Error Handling

**Check Test Status Before Reading Metrics**:
```bash
# Get test run
TEST=$(curl -s http://localhost:3000/test-runs/$TEST_ID)
STATUS=$(echo $TEST | jq -r '.data.status')

if [ "$STATUS" = "FAILED" ]; then
  echo "Test failed: $(echo $TEST | jq -r '.data.errorMessage')"
elif [ "$STATUS" = "COMPLETED" ]; then
  echo "Test completed successfully"
fi
```

## Common Workflows

### Workflow 1: Initial Server Selection

Goal: Choose the best server for your application

1. Create one benchmark with typical load
2. Register 3+ server configurations
3. Run benchmark against all servers
4. Compare results
5. Select server with best p95 latency and lowest error rate

### Workflow 2: Load Testing

Goal: Find maximum capacity of chosen server

1. Create multiple benchmarks with increasing concurrency (50, 100, 200, 500)
2. Register your chosen server configuration
3. Run each benchmark sequentially
4. Plot throughput vs concurrency
5. Identify saturation point (throughput plateaus, error rate increases)

### Workflow 3: Regression Testing

Goal: Ensure new code doesn't degrade performance

1. Create benchmark representing typical user load
2. Register server with your application
3. Run test (baseline)
4. Deploy new code version
5. Run same benchmark
6. Compare: p95 latency should not increase >10%, error rate should not increase

## Troubleshooting

### Test Stuck in PENDING

**Symptom**: Test status remains PENDING for >30 seconds

**Solution**:
- Check how many tests are RUNNING: `curl "http://localhost:3000/test-runs?status=RUNNING"`
- If ≥3 tests running, wait for one to complete
- If 0 tests running, check server logs for errors

### Test FAILED Immediately

**Symptom**: Test transitions to FAILED within seconds

**Solution**:
```bash
# Check error message
curl http://localhost:3000/test-runs/$TEST_ID | jq '.data.errorMessage'
```

Common errors:
- `Container not accessible`: Docker image not found or container failed to start
- `Invalid script path`: Playwright script file not found (CUSTOM tests)
- `Docker daemon not running`: Start Docker

### High Error Rates (>5%)

**Symptom**: `metrics.errorRate > 5%`

**Possible Causes**:
1. **Server overloaded**: Reduce concurrency or increase container resources
2. **Network issues**: Check Docker network configuration
3. **Application errors**: Review server logs
4. **Timeout too aggressive**: Increase test duration

## API Reference

Full API documentation: [OpenAPI Specification](./contracts/openapi.yaml)

**Base URL**: `http://localhost:3000`

**Core Endpoints**:
- `POST /benchmarks` - Create benchmark
- `GET /benchmarks` - List benchmarks
- `POST /servers` - Register server
- `GET /servers` - List servers
- `POST /test-runs` - Start test
- `GET /test-runs/{id}/metrics` - Get metrics (real-time or final)
- `GET /test-runs/compare` - Compare results

## Next Steps

- **Web UI**: Future versions will include graphical dashboard in `apps/web`
- **Export Results**: CSV/PDF export for reporting (future)
- **Historical Trends**: Visualize performance over time (future)
- **CI/CD Integration**: Automated regression testing in pipelines

## Support

- **Documentation**: See `/specs/001-benchmark-rest-api/` folder
- **OpenAPI Spec**: Import `contracts/openapi.yaml` into Postman/Insomnia
- **Examples**: Check integration tests in `tests/integration/`
