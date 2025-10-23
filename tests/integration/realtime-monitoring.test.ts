// T051: Integration test for real-time metrics polling
import { describe, test, expect } from "bun:test";

describe("Real-Time Test Monitoring", () => {
	test(
		"T051: should poll metrics and track progress during test execution",
		async () => {
		// Step 1: Create a benchmark with longer duration
		const benchmarkResponse = await fetch("http://localhost:3000/benchmarks", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Real-Time Monitoring Benchmark",
				description: "Longer test for monitoring",
				loadProfile: {
					duration: 15, // 15 second test for monitoring
					testType: "SIMPLE",
					concurrency: 5,
				},
			}),
		});

		expect(benchmarkResponse.status).toBe(201);
		const benchmark = await benchmarkResponse.json();
		const benchmarkId = benchmark.data.id;

		// Step 2: Register a server
		const serverResponse = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Monitoring Test Server",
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

		console.log(`Test run ${testRunId} started, monitoring progress...`);

		// Step 4: Poll metrics every 2 seconds
		const pollingInterval = 2000; // 2 seconds
		const maxPolls = 20; // 40 seconds max
		let pollCount = 0;
		const metricsSnapshots = [];

		while (pollCount < maxPolls) {
			const metricsResponse = await fetch(
				`http://localhost:3000/test-runs/${testRunId}/metrics`,
			);

			expect(metricsResponse.status).toBe(200);
			const metricsData = await metricsResponse.json();

			metricsSnapshots.push({
				timestamp: Date.now(),
				...metricsData.data,
			});

			console.log(
				`Poll ${pollCount + 1}: Status=${metricsData.data.status}, Elapsed=${metricsData.data.elapsedTime}ms`,
			);

			// Verify response structure
			expect(metricsData.data).toHaveProperty("status");
			expect(metricsData.data).toHaveProperty("elapsedTime");

			// Check for Retry-After header on running tests
			if (metricsData.data.status === "RUNNING") {
				expect(metricsResponse.headers.get("Retry-After")).toBe("2");
				expect(metricsData.data).toHaveProperty("estimatedCompletion");
			}

			// If test completed, break
			if (
				metricsData.data.status === "COMPLETED" ||
				metricsData.data.status === "FAILED"
			) {
				console.log(`Test completed with status: ${metricsData.data.status}`);
				break;
			}

			await new Promise((resolve) => setTimeout(resolve, pollingInterval));
			pollCount++;
		}

		// Step 5: Verify we got multiple snapshots
		expect(metricsSnapshots.length).toBeGreaterThan(1);

		// Verify elapsed time increased over polls
		if (metricsSnapshots.length > 2) {
			const firstSnapshot = metricsSnapshots[0];
			const lastSnapshot = metricsSnapshots[metricsSnapshots.length - 1];

			expect(lastSnapshot.elapsedTime).toBeGreaterThan(
				firstSnapshot.elapsedTime,
			);
		}

		// Step 6: Verify final state
		const finalSnapshot = metricsSnapshots[metricsSnapshots.length - 1];

		if (finalSnapshot.status === "COMPLETED") {
			expect(finalSnapshot.metrics).toBeDefined();
			expect(finalSnapshot.metrics.totalRequests).toBeGreaterThan(0);
			expect(finalSnapshot.metrics.avgResponseTime).toBeGreaterThan(0);

			console.log("Final metrics:", finalSnapshot.metrics);
		}
		},
		{ timeout: 60000 },
	);

	test("T051: should handle polling of multiple concurrent tests", async () => {
		// Create a benchmark
		const benchmarkResponse = await fetch("http://localhost:3000/benchmarks", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Concurrent Monitoring Benchmark",
				description: "Test concurrent monitoring",
				loadProfile: {
					duration: 10,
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
				name: "Concurrent Monitoring Server",
				containerImage: "nginx:alpine",
				route: "/",
			}),
		});

		const server = await serverResponse.json();
		const serverId = server.data.id;

		// Start 2 test runs
		const testRunIds = [];
		for (let i = 0; i < 2; i++) {
			const response = await fetch("http://localhost:3000/test-runs", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					benchmarkId,
					serverId,
				}),
			});

			if (response.status === 201) {
				const testRun = await response.json();
				testRunIds.push(testRun.data.id);
			}

			// Small delay between starts
			await new Promise((resolve) => setTimeout(resolve, 500));
		}

		expect(testRunIds.length).toBeGreaterThan(0);

		// Poll metrics for all running tests
		await new Promise((resolve) => setTimeout(resolve, 3000));

		for (const testRunId of testRunIds) {
			const metricsResponse = await fetch(
				`http://localhost:3000/test-runs/${testRunId}/metrics`,
			);

			expect(metricsResponse.status).toBe(200);
			const metricsData = await metricsResponse.json();

			console.log(`Test ${testRunId}: Status=${metricsData.data.status}`);
			expect(metricsData.data).toHaveProperty("status");
			expect(metricsData.data).toHaveProperty("elapsedTime");
		}
	});
});
