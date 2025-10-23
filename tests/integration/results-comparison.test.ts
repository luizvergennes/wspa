// T058: Integration test for results comparison workflow
import { describe, test, expect } from "bun:test";

describe("Results Comparison Workflow", () => {
	test(
		"T058: should compare benchmark results across different servers",
		async () => {
		// Step 1: Create a benchmark
		const benchmarkResponse = await fetch("http://localhost:3000/benchmarks", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Comparison Benchmark",
				description: "Test comparison across servers",
				loadProfile: {
					duration: 10,
					testType: "SIMPLE",
					concurrency: 5,
				},
			}),
		});

		expect(benchmarkResponse.status).toBe(201);
		const benchmark = await benchmarkResponse.json();
		const benchmarkId = benchmark.data.id;

		// Step 2: Register 2 different servers
		const server1Response = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Nginx Server",
				containerImage: "nginx:alpine",
				route: "/",
			}),
		});

		expect(server1Response.status).toBe(201);
		const server1 = await server1Response.json();
		const server1Id = server1.data.id;

		const server2Response = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Apache Server",
				containerImage: "httpd:alpine",
				route: "/",
			}),
		});

		expect(server2Response.status).toBe(201);
		const server2 = await server2Response.json();
		const server2Id = server2.data.id;

		// Step 3: Run the same benchmark against both servers
		const testRunIds = [];

		// Run against server 1
		const testRun1Response = await fetch("http://localhost:3000/test-runs", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				benchmarkId,
				serverId: server1Id,
			}),
		});

		if (testRun1Response.status === 201) {
			const testRun1 = await testRun1Response.json();
			testRunIds.push(testRun1.data.id);
		}

		// Wait a bit before starting second test
		await new Promise((resolve) => setTimeout(resolve, 2000));

		// Run against server 2
		const testRun2Response = await fetch("http://localhost:3000/test-runs", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				benchmarkId,
				serverId: server2Id,
			}),
		});

		if (testRun2Response.status === 201) {
			const testRun2 = await testRun2Response.json();
			testRunIds.push(testRun2.data.id);
		}

		expect(testRunIds.length).toBe(2);
		console.log(`Started test runs: ${testRunIds.join(", ")}`);

		// Step 4: Wait for both tests to complete
		let completedCount = 0;
		let attempts = 0;
		const maxAttempts = 60; // 60 seconds

		while (completedCount < 2 && attempts < maxAttempts) {
			completedCount = 0;

			for (const testRunId of testRunIds) {
				const statusResponse = await fetch(
					`http://localhost:3000/test-runs/${testRunId}`,
				);
				const statusData = await statusResponse.json();

				if (
					statusData.data.status === "COMPLETED" ||
					statusData.data.status === "FAILED"
				) {
					completedCount++;
				}
			}

			if (completedCount < 2) {
				await new Promise((resolve) => setTimeout(resolve, 1000));
				attempts++;
			}
		}

		console.log(`${completedCount} tests completed`);

		// Step 5: Compare results
		const compareResponse = await fetch(
			`http://localhost:3000/test-runs/compare?testRunIds=${testRunIds.join(",")}`,
		);

		expect(compareResponse.status).toBe(200);
		const compareData = await compareResponse.json();

		expect(compareData.data).toBeInstanceOf(Array);
		expect(compareData.data.length).toBe(2);

		// Verify comparison results include all necessary data
		for (const result of compareData.data) {
			expect(result).toHaveProperty("id");
			expect(result).toHaveProperty("benchmarkName");
			expect(result.benchmarkName).toBe("Comparison Benchmark");
			expect(result).toHaveProperty("serverName");
			expect(result).toHaveProperty("status");
			expect(result).toHaveProperty("startTime");

			// If completed, should have metrics
			if (result.status === "COMPLETED") {
				expect(result).toHaveProperty("metrics");
				expect(result.metrics).toHaveProperty("totalRequests");
				expect(result.metrics).toHaveProperty("avgResponseTime");
				expect(result.metrics).toHaveProperty("requestsPerSecond");
			}
		}

		// Verify we got results from both different servers
		const serverNames = compareData.data.map((r: any) => r.serverName);
		expect(serverNames).toContain("Nginx Server");
		expect(serverNames).toContain("Apache Server");

		console.log("Comparison results:", compareData.data);

		// Log performance differences
		const completedResults = compareData.data.filter(
			(r: any) => r.status === "COMPLETED",
		);
		if (completedResults.length === 2) {
			const nginx = completedResults.find((r: any) =>
				r.serverName.includes("Nginx"),
			);
			const apache = completedResults.find((r: any) =>
				r.serverName.includes("Apache"),
			);

			if (nginx && apache) {
				console.log("Performance comparison:");
				console.log(
					`Nginx: ${nginx.metrics.avgResponseTime}ms avg, ${nginx.metrics.requestsPerSecond} req/s`,
				);
				console.log(
					`Apache: ${apache.metrics.avgResponseTime}ms avg, ${apache.metrics.requestsPerSecond} req/s`,
				);
			}
		}
		},
		{ timeout: 120000 },
	);
});
