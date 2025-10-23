// T038: Integration test for simple load test execution
import { describe, test, expect } from "bun:test";

describe("Simple Load Test Execution", () => {
	test(
		"T038: should execute simple load test and collect metrics",
		async () => {
		// Step 1: Create a benchmark configuration
		const benchmarkResponse = await fetch("http://localhost:3000/benchmarks", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Simple Load Test Benchmark",
				description: "Integration test for simple load testing",
				loadProfile: {
					duration: 10, // 10 second test
					testType: "SIMPLE",
					concurrency: 5,
				},
			}),
		});

		expect(benchmarkResponse.status).toBe(201);
		const benchmark = await benchmarkResponse.json();
		const benchmarkId = benchmark.data.id;

		// Step 2: Register a web server
		const serverResponse = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Simple Test Server",
				containerImage: "nginx:alpine",
				route: "/",
			}),
		});

		expect(serverResponse.status).toBe(201);
		const server = await serverResponse.json();
		const serverId = server.data.id;

		// Step 3: Start test run
		const testRunResponse = await fetch("http://localhost:3000/test-runs", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				benchmarkId,
				serverId,
			}),
		});

		expect(testRunResponse.status).toBe(201);
		const testRun = await testRunResponse.json();
		const testRunId = testRun.data.id;

		expect(testRun.data.status).toBe("PENDING");
		expect(testRun.data).toHaveProperty("startTime");

		// Step 4: Poll for test completion
		let finalTestRun;
		let attempts = 0;
		const maxAttempts = 40; // 40 seconds max wait

		while (attempts < maxAttempts) {
			const statusResponse = await fetch(
				`http://localhost:3000/test-runs/${testRunId}`,
			);
			const statusData = await statusResponse.json();
			finalTestRun = statusData.data;

			if (
				finalTestRun.status === "COMPLETED" ||
				finalTestRun.status === "FAILED"
			) {
				break;
			}

			await new Promise((resolve) => setTimeout(resolve, 1000));
			attempts++;
		}

		// Step 5: Verify test completion and metrics
		expect(finalTestRun).toBeDefined();
		expect(finalTestRun.status).toBe("COMPLETED");
		expect(finalTestRun).toHaveProperty("endTime");
		expect(finalTestRun.endTime).not.toBeNull();

		// Verify metrics are collected
		expect(finalTestRun.metrics).toBeDefined();
		expect(finalTestRun.metrics.totalRequests).toBeGreaterThan(0);
		expect(finalTestRun.metrics.successfulRequests).toBeGreaterThan(0);
		expect(finalTestRun.metrics.failedRequests).toBeGreaterThanOrEqual(0);
		expect(finalTestRun.metrics.avgResponseTime).toBeGreaterThan(0);
		expect(finalTestRun.metrics.minResponseTime).toBeGreaterThan(0);
		expect(finalTestRun.metrics.maxResponseTime).toBeGreaterThan(0);

		// Verify percentiles exist
		expect(finalTestRun.metrics.p50ResponseTime).toBeGreaterThan(0);
		expect(finalTestRun.metrics.p95ResponseTime).toBeGreaterThan(0);
		expect(finalTestRun.metrics.p99ResponseTime).toBeGreaterThan(0);

		// Verify request rate
		expect(finalTestRun.metrics.requestsPerSecond).toBeGreaterThan(0);

		// Verify success rate is reasonable
		const successRate =
			(finalTestRun.metrics.successfulRequests /
				finalTestRun.metrics.totalRequests) *
			100;
		expect(successRate).toBeGreaterThan(80); // At least 80% success rate

		console.log("Test run metrics:", finalTestRun.metrics);
		},
		{ timeout: 60000 },
	);

	test("T038: should handle concurrent load tests", async () => {
		// Create a benchmark
		const benchmarkResponse = await fetch("http://localhost:3000/benchmarks", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Concurrent Load Test Benchmark",
				description: "For concurrent test execution",
				loadProfile: {
					duration: 5,
					testType: "SIMPLE",
					concurrency: 3,
				},
			}),
		});

		const benchmark = await benchmarkResponse.json();
		const benchmarkId = benchmark.data.id;

		// Create a server
		const serverResponse = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Concurrent Test Server",
				containerImage: "nginx:alpine",
				route: "/",
			}),
		});

		const server = await serverResponse.json();
		const serverId = server.data.id;

		// Start 3 concurrent test runs
		const promises = Array.from({ length: 3 }, () =>
			fetch("http://localhost:3000/test-runs", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					benchmarkId,
					serverId,
				}),
			}),
		);

		const responses = await Promise.all(promises);

		// At least some should succeed
		const successfulRuns = responses.filter((r) => r.status === 201);
		expect(successfulRuns.length).toBeGreaterThan(0);

		// Some might be rate limited (429)
		const rateLimitedRuns = responses.filter((r) => r.status === 429);
		console.log(
			`${successfulRuns.length} runs started, ${rateLimitedRuns.length} rate limited`,
		);
	});
});
