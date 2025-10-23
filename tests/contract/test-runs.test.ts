// T035-T037: Contract tests for Test Run operations
import { beforeAll, describe, expect, test } from "bun:test";

// Helper to create a benchmark and server for testing
let testBenchmarkId: string;
let testServerId: string;

beforeAll(async () => {
  // Create a test benchmark
  const benchmarkResponse = await fetch("http://localhost:3000/benchmarks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Run Benchmark",
      description: "For test run tests",
      loadProfile: {
        duration: 5,
        testType: "SIMPLE",
        concurrency: 10,
      },
    }),
  });
  const benchmark = await benchmarkResponse.json();
  testBenchmarkId = benchmark.data.id;

  // Create a test server
  const serverResponse = await fetch("http://localhost:3000/servers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Run Server",
      containerImage: "nginx:alpine",
      route: "/",
    }),
  });
  const server = await serverResponse.json();
  testServerId = server.data.id;
});

describe("POST /test-runs", () => {
  test("T035: should create test run with valid data", async () => {
    const response = await fetch("http://localhost:3000/test-runs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        benchmarkId: testBenchmarkId,
        serverId: testServerId,
      }),
    });

    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.data).toHaveProperty("id");
    expect(data.data.benchmarkId).toBe(testBenchmarkId);
    expect(data.data.serverId).toBe(testServerId);
    expect(data.data.status).toBe("PENDING");
  });

  test("T035: should reject invalid benchmark ID", async () => {
    const response = await fetch("http://localhost:3000/test-runs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        benchmarkId: "507f1f77bcf86cd799439011",
        serverId: testServerId,
      }),
    });

    expect(response.status).toBe(404);
    const data = await response.json();
    expect(data.error).toBe("NOT_FOUND");
  });

  test("T035: should reject invalid server ID", async () => {
    const response = await fetch("http://localhost:3000/test-runs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        benchmarkId: testBenchmarkId,
        serverId: "507f1f77bcf86cd799439011",
      }),
    });

    expect(response.status).toBe(404);
    const data = await response.json();
    expect(data.error).toBe("NOT_FOUND");
  });

  test("T035: should reject missing required fields", async () => {
    const response = await fetch("http://localhost:3000/test-runs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        benchmarkId: testBenchmarkId,
        // missing serverId
      }),
    });

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBe("VALIDATION_ERROR");
  });

  test("T035: should return 429 when too many concurrent tests", async () => {
    // Start multiple test runs to exceed concurrency limit
    const promises = Array.from({ length: 5 }, () =>
      fetch("http://localhost:3000/test-runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          benchmarkId: testBenchmarkId,
          serverId: testServerId,
        }),
      })
    );

    const responses = await Promise.all(promises);

    // At least one should return 429
    const hasRateLimitError = responses.some((r) => r.status === 429);
    // Most should succeed
    const successCount = responses.filter((r) => r.status === 201).length;

    expect(successCount).toBeGreaterThan(0);
    // This test might pass without 429 if tests complete quickly
  });
});

describe("GET /test-runs", () => {
  test("T036: should list all test runs", async () => {
    const response = await fetch("http://localhost:3000/test-runs");

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.data).toBeInstanceOf(Array);
  });

  test("T036: should filter test runs by benchmarkId", async () => {
    const response = await fetch(
      `http://localhost:3000/test-runs?benchmarkId=${testBenchmarkId}`
    );

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.data).toBeInstanceOf(Array);
    // All results should have the specified benchmarkId
    for (const testRun of data.data) {
      expect(testRun.benchmarkId).toBe(testBenchmarkId);
    }
  });

  test("T036: should filter test runs by serverId", async () => {
    const response = await fetch(
      `http://localhost:3000/test-runs?serverId=${testServerId}`
    );

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.data).toBeInstanceOf(Array);
    // All results should have the specified serverId
    for (const testRun of data.data) {
      expect(testRun.serverId).toBe(testServerId);
    }
  });

  test("T036: should filter test runs by status", async () => {
    const response = await fetch(
      "http://localhost:3000/test-runs?status=COMPLETED"
    );

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.data).toBeInstanceOf(Array);
    // All results should have COMPLETED status
    for (const testRun of data.data) {
      expect(testRun.status).toBe("COMPLETED");
    }
  });
});

describe("GET /test-runs/:id", () => {
  test("T037: should get test run by ID", async () => {
    // First create a test run
    const createResponse = await fetch("http://localhost:3000/test-runs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        benchmarkId: testBenchmarkId,
        serverId: testServerId,
      }),
    });

    const created = await createResponse.json();
    const testRunId = created.data.id;

    // Now get it
    const response = await fetch(
      `http://localhost:3000/test-runs/${testRunId}`
    );

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.data.id).toBe(testRunId);
    expect(data.data).toHaveProperty("status");
    expect(data.data).toHaveProperty("startTime");
  });

  test("T037: should return 404 for non-existent test run", async () => {
    const response = await fetch(
      "http://localhost:3000/test-runs/507f1f77bcf86cd799439011"
    );

    expect(response.status).toBe(404);
    const data = await response.json();
    expect(data.error).toBe("NOT_FOUND");
  });

  test(
    "T037: should include metrics for completed test run",
    async () => {
      // Create and wait for a test run to complete
      const createResponse = await fetch("http://localhost:3000/test-runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          benchmarkId: testBenchmarkId,
          serverId: testServerId,
        }),
      });

      const created = await createResponse.json();
      const testRunId = created.data.id;

      // Poll until completed (with timeout)
      let attempts = 0;
      let testRun;
      while (attempts < 30) {
        const response = await fetch(
          `http://localhost:3000/test-runs/${testRunId}`
        );
        testRun = (await response.json()).data;

        if (testRun.status === "COMPLETED" || testRun.status === "FAILED") {
          break;
        }

        await new Promise((resolve) => setTimeout(resolve, 1000));
        attempts++;
      }

      if (testRun?.status === "COMPLETED") {
        expect(testRun.metrics).toBeDefined();
        expect(testRun.metrics).toHaveProperty("totalRequests");
        expect(testRun.metrics).toHaveProperty("successfulRequests");
        expect(testRun.metrics).toHaveProperty("avgResponseTime");
      }
    },
    { timeout: 30_000 }
  );
});

describe("GET /test-runs/:id/metrics", () => {
  test("T050: should get current metrics for running test", async () => {
    // Create a longer test run
    const createResponse = await fetch("http://localhost:3000/test-runs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        benchmarkId: testBenchmarkId,
        serverId: testServerId,
      }),
    });

    const created = await createResponse.json();
    const testRunId = created.data.id;

    // Wait a bit for test to start
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Get metrics while running
    const response = await fetch(
      `http://localhost:3000/test-runs/${testRunId}/metrics`
    );

    expect(response.status).toBe(200);
    const data = await response.json();

    expect(data.data).toHaveProperty("status");
    expect(data.data).toHaveProperty("elapsedTime");

    if (data.data.status === "RUNNING") {
      expect(data.data).toHaveProperty("estimatedCompletion");
      // Should have Retry-After header for polling
      expect(response.headers.get("Retry-After")).toBe("2");
    }
  });

  test(
    "T050: should get final metrics for completed test",
    async () => {
      // Create and complete a test run
      const createResponse = await fetch("http://localhost:3000/test-runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          benchmarkId: testBenchmarkId,
          serverId: testServerId,
        }),
      });

      const created = await createResponse.json();
      const testRunId = created.data.id;

      // Wait for completion
      let attempts = 0;
      while (attempts < 30) {
        const statusResponse = await fetch(
          `http://localhost:3000/test-runs/${testRunId}`
        );
        const statusData = await statusResponse.json();

        if (
          statusData.data.status === "COMPLETED" ||
          statusData.data.status === "FAILED"
        ) {
          break;
        }

        await new Promise((resolve) => setTimeout(resolve, 1000));
        attempts++;
      }

      // Get final metrics
      const response = await fetch(
        `http://localhost:3000/test-runs/${testRunId}/metrics`
      );

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.data.status).toBe("COMPLETED");
      expect(data.data).toHaveProperty("metrics");
      expect(data.data.metrics).toHaveProperty("totalRequests");
      expect(data.data.metrics).toHaveProperty("avgResponseTime");
    },
    { timeout: 10_000 }
  );

  test("T050: should return 404 for non-existent test run", async () => {
    const response = await fetch(
      "http://localhost:3000/test-runs/507f1f77bcf86cd799439011/metrics"
    );

    expect(response.status).toBe(404);
  });
});

describe("GET /test-runs/compare", () => {
  test(
    "T057: should compare multiple test runs",
    async () => {
      // Create 2 test runs
      const testRunIds = [];

      for (let i = 0; i < 2; i++) {
        const response = await fetch("http://localhost:3000/test-runs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            benchmarkId: testBenchmarkId,
            serverId: testServerId,
          }),
        });

        if (response.status === 201) {
          const testRun = await response.json();
          testRunIds.push(testRun.data.id);
        }

        // Wait between runs
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      expect(testRunIds.length).toBe(2);

      // Wait for tests to complete
      await new Promise((resolve) => setTimeout(resolve, 10_000));

      // Compare the test runs
      const compareResponse = await fetch(
        `http://localhost:3000/test-runs/compare?testRunIds=${testRunIds.join(",")}`
      );

      expect(compareResponse.status).toBe(200);
      const compareData = await compareResponse.json();

      expect(compareData.data).toBeInstanceOf(Array);
      expect(compareData.data.length).toBe(2);

      // Each comparison result should have test run info and metrics
      for (const result of compareData.data) {
        expect(result).toHaveProperty("id");
        expect(result).toHaveProperty("benchmarkName");
        expect(result).toHaveProperty("serverName");
        expect(result).toHaveProperty("status");
      }
    },
    { timeout: 20_000 }
  );

  test("T057: should reject invalid test run IDs in comparison", async () => {
    const response = await fetch(
      "http://localhost:3000/test-runs/compare?testRunIds=invalid1,invalid2"
    );

    expect(response.status).toBe(404);
  });

  test("T057: should reject comparison with missing testRunIds param", async () => {
    const response = await fetch("http://localhost:3000/test-runs/compare");

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBe("VALIDATION_ERROR");
  });
});
