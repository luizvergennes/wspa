# Quickstart Guide: WSPA Web Dashboard

**Version**: 1.0.0
**Last Updated**: 2025-10-23
**For**: End users setting up and using the Web Dashboard

## Overview

The WSPA Web Dashboard provides an intuitive interface for managing benchmark configurations, registering web servers, executing performance tests, and analyzing results. This guide will walk you through setup, your first test, and advanced features.

---

## Prerequisites

Before using the Web Dashboard, ensure you have:

1. **WSPA Benchmark REST API** running and accessible
   - Default endpoint: `http://localhost:3000`
   - Verify by visiting `http://localhost:3000/api/docs` in your browser

2. **Docker** installed and running
   - Test with: `docker ps` (should not error)
   - Required for container-based server testing

3. **Modern Web Browser**
   - Chrome, Firefox, Safari, or Edge (last 2 major versions)
   - JavaScript enabled
   - LocalStorage enabled (for saving preferences)

---

## Installation & Configuration

### Step 1: Environment Setup

Create a `.env` file in the `apps/web` directory:

```bash
# apps/web/.env
VITE_API_URL=http://localhost:3000
```

**Note**: If your API runs on a different host/port, update `VITE_API_URL` accordingly.

### Step 2: Install Dependencies

```bash
# From repository root
bun install

# Or if using npm
npm install
```

### Step 3: Start Development Server

```bash
# Start the dashboard
cd apps/web
bun dev

# Or from root with Turborepo
turbo dev --filter=web
```

The dashboard will be available at `http://localhost:5173` (Vite's default port).

### Step 4: Verify Connection

1. Open `http://localhost:5173` in your browser
2. Look for the connection status indicator in the top-right corner
3. It should show a green dot with "Connected" text
4. If you see "Disconnected", verify the API is running

---

## Your First Benchmark

### Step 1: Create a Benchmark Configuration

1. Click "Benchmarks" in the navigation menu
2. Click the "+ Create Benchmark" button
3. Fill in the form:
   - **Name**: "My First Load Test"
   - **Description**: "Testing Nginx performance with 10 concurrent users"
   - **Test Type**: Select "Simple" (HTTP stress testing)
   - **Duration**: 30 (seconds)
   - **Concurrency**: 10 (concurrent connections)
4. Click "Create Benchmark"

You should see a success notification: "Benchmark created successfully"

**What is a benchmark?**
A benchmark defines *how* to run a test: how long (duration), how many concurrent users (concurrency), and what type of test (simple HTTP or custom Playwright script).

---

## Register a Web Server

### Step 2: Register Your First Server

1. Click "Servers" in the navigation menu
2. Click "+ Register Server"
3. Fill in the form:
   - **Name**: "Nginx Alpine"
   - **Container Image**: `nginx:alpine`
   - **Route**: `/` (the path to test)
4. Leave "Container Options" empty (uses default resources)
5. Click "Register Server"

**Supported Server Images**:
- `nginx:alpine` - Nginx web server
- `httpd:alpine` - Apache HTTP Server
- `litespeedtech/openlitespeed:latest` - OpenLiteSpeed

**Tip**: You can register multiple servers to compare their performance.

---

## Running Your First Test

### Step 3: Execute a Test Run

1. Click "Active Tests" in the navigation
2. Click "+ Start Test"
3. Select from the dropdowns:
   - **Benchmark**: "My First Load Test"
   - **Server**: "Nginx Alpine"
4. Review the test preview (shows duration, concurrency, target server)
5. Click "Start Test"

**What happens next?**
1. Dashboard creates a Docker container running `nginx:alpine`
2. Executes the load test (30 seconds, 10 concurrent users)
3. Collects performance metrics (response times, throughput, errors)
4. Displays real-time progress

---

## Monitoring Test Progress

### Real-Time Updates

While your test runs, you'll see:

1. **Status Badge**: Changes from "Pending" → "Running" → "Completed"
2. **Progress Bar**: Shows elapsed time vs. total duration
3. **Live Metrics** (updates every 2 seconds):
   - Requests completed
   - Success rate
   - Average response time
   - Throughput (requests/second)

**Tip**: You can navigate away from the page - the test continues running on the server. Return to "Active Tests" to see current progress.

### Test Completion

When the test completes (after 30 seconds), you'll see:

1. **Final Metrics**:
   - Total Requests: ~300 (depends on server speed)
   - Success Rate: 100% (ideally)
   - Average Response Time: ~Xms
   - Throughput: ~10 req/s

2. **Performance Charts**:
   - **Response Time Distribution**: Bar chart showing how many requests fell into each latency range
   - **Percentiles Over Time**: Line chart showing P50 (median), P95, and P99 response times

**What do the percentiles mean?**
- **P50 (Median)**: 50% of requests were faster than this
- **P95**: 95% of requests were faster than this (outliers excluded)
- **P99**: 99% of requests were faster than this (worst-case scenarios)

---

## Comparing Server Performance

### Step 4: Run the Same Test on Apache

1. Register a second server:
   - Name: "Apache Alpine"
   - Container Image: `httpd:alpine`
   - Route: `/`

2. Start a new test:
   - Benchmark: "My First Load Test" (same as before)
   - Server: "Apache Alpine" (different server)

3. Wait for completion

### Step 5: View Comparison

1. Click "History" in the navigation
2. You'll see both completed tests listed
3. Select both test runs (checkboxes)
4. Click "Compare Tests" button

**Comparison View**:
- Side-by-side metrics for each server
- Percentage differences highlighted:
  - Green: Faster/better
  - Red: Slower/worse
- Summary: "Nginx was X% faster than Apache"

**Interpreting Results**:
- **Lower response times** = better (faster server)
- **Higher throughput** = better (more requests/second)
- **Lower error rate** = better (more reliable)

**Warning**: Only compare tests with the *same* benchmark configuration. Comparing different durations or concurrency levels is not meaningful.

---

## Advanced Features

### Custom Test Scripts (Playwright)

For more realistic browser-based testing:

1. Create a benchmark with testType = "Custom"
2. Provide a script path: `/path/to/your/custom-test.js`
3. The script uses Playwright to simulate real user interactions

**Example Custom Script**:
```javascript
// custom-load-test.js
const { chromium } = require('playwright');

async function runTest(url, concurrency, duration) {
  const results = [];
  const browsers = [];

  // Launch concurrent browsers
  for (let i = 0; i < concurrency; i++) {
    const browser = await chromium.launch({ headless: true });
    browsers.push(browser);

    const page = await browser.newPage();
    const start = Date.now();
    await page.goto(url);
    const responseTime = Date.now() - start;

    results.push({ success: true, responseTime });
  }

  // Clean up
  for (const browser of browsers) {
    await browser.close();
  }

  return results;
}

module.exports = { runTest };
```

### Filtering Test History

In the "History" view, use filters to find specific tests:

1. **By Benchmark**: Show only tests using a specific benchmark
2. **By Server**: Show only tests against a specific server
3. **By Status**: Show only Completed, Failed, or Cancelled tests
4. **By Date Range**: Show tests from last 7 days, 30 days, or custom range

### Canceling Running Tests

If a test is taking too long or showing errors:

1. Go to "Active Tests"
2. Find the running test
3. Click "Cancel" button
4. Confirm cancellation

**Note**: Cancellation is immediate. The Docker container is stopped and removed. Partial metrics (if any) are saved.

### User Preferences

The dashboard remembers your preferences:

- **Default Filters**: Your last-used history filters
- **Pagination Size**: Results per page (10, 20, 50, or 100)
- **Theme**: Light or dark mode (coming soon)

**Preferences are stored in your browser** (LocalStorage) and sync across multiple tabs.

---

## Troubleshooting

### Connection Issues

**Symptom**: Connection status shows "Disconnected" or "Reconnecting"

**Solutions**:
1. Verify API is running: `curl http://localhost:3000/health`
2. Check `VITE_API_URL` in `.env` matches your API endpoint
3. Check browser console for CORS errors
4. Restart the dashboard: `bun dev`

**Auto-Recovery**: Dashboard automatically retries connection every 5 seconds. Once the API is reachable, it will reconnect automatically.

### Test Failures

**Symptom**: Test run shows status "Failed" with error message

**Common Causes**:
1. **Docker not running**: Start Docker Desktop
2. **Invalid container image**: Check image name spelling
3. **Port already in use**: Another container using the port
4. **Out of memory**: Increase Docker's memory limit

**View Error Details**: Click on the failed test run to see the full error message.

### Browser Compatibility

**Symptom**: Dashboard not loading or missing features

**Solutions**:
1. Update browser to latest version
2. Clear browser cache and reload
3. Disable browser extensions that might interfere
4. Try a different browser

**Supported Browsers**:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

### Performance Issues

**Symptom**: Dashboard is slow or unresponsive

**Causes & Solutions**:
1. **Too many active tests**: Limit to 3 concurrent tests
2. **Large test history**: Use filters to reduce displayed results
3. **Browser resource constraints**: Close unused tabs

---

## Best Practices

### 1. Benchmark Naming

Use descriptive names that include:
- Purpose: "Homepage Load Test"
- Configuration: "30s-100users"
- Environment: "Staging" or "Production"

**Example**: "Homepage-30s-100users-Staging"

### 2. Baseline Tests

Before comparing servers:
1. Run a baseline test with low concurrency (e.g., 5 users)
2. Verify 100% success rate
3. Incrementally increase concurrency
4. Find the point where errors start occurring

### 3. Test Isolation

For fair comparisons:
1. Use identical benchmark configurations
2. Run tests sequentially (not concurrently)
3. Restart Docker between tests (if possible)
4. Test at similar times of day (avoid peak hours)

### 4. Result Interpretation

When analyzing results:
- **Look at percentiles, not just averages**: P95 and P99 reveal worst-case user experience
- **Check error rates**: Even 1% errors can be significant
- **Compare multiple runs**: Run each test 3-5 times and average results
- **Consider context**: Server optimizations, database load, network conditions

---

## Next Steps

Now that you've completed your first test, explore:

1. **Multiple Server Comparison**: Register 3-4 different servers and compare them all
2. **Load Testing**: Increase concurrency to find server limits
3. **Custom Scripts**: Write Playwright scripts for specific user journeys
4. **Historical Analysis**: Track performance trends over time

---

## Getting Help

**Documentation**:
- API Specification: `http://localhost:3000/api/docs`
- Component Contracts: `specs/002-web-dashboard/contracts/component-contracts.md`
- Data Model: `specs/002-web-dashboard/data-model.md`

**Reporting Issues**:
- Check GitHub issues: `https://github.com/your-org/wspa/issues`
- Provide error messages, browser version, and steps to reproduce

**Community**:
- Join Discord: (link)
- Stack Overflow tag: `wspa`

---

**Congratulations! You're now ready to benchmark web servers like a pro.** 🎉
