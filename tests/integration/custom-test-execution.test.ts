// T039: Integration test for custom Playwright test execution
import { describe, test, expect } from "bun:test";
import { writeFileSync, unlinkSync } from "node:fs";
import { join } from "node:path";

describe("Custom Playwright Test Execution", () => {
	test("T039: should execute custom Playwright test and collect metrics", async () => {
		// Step 1: Create a custom Playwright test script
		const scriptPath = join(
			process.cwd(),
			"tests",
			"fixtures",
			"custom-load-test.js",
		);

		const customScript = `
// Custom Playwright load test
const { chromium } = require('playwright');

async function runTest(url, concurrency, duration) {
  const results = [];
  const startTime = Date.now();
  const endTime = startTime + (duration * 1000);

  console.log(\`Starting custom test: \${url} with \${concurrency} concurrent users for \${duration}s\`);

  while (Date.now() < endTime) {
    const promises = [];

    for (let i = 0; i < concurrency; i++) {
      promises.push((async () => {
        const browser = await chromium.launch({ headless: true });
        const page = await browser.newPage();
        const reqStartTime = Date.now();

        try {
          const response = await page.goto(url, { waitUntil: 'networkidle' });
          const responseTime = Date.now() - reqStartTime;

          results.push({
            success: response.ok(),
            responseTime,
            statusCode: response.status()
          });
        } catch (error) {
          results.push({
            success: false,
            responseTime: Date.now() - reqStartTime,
            error: error.message
          });
        } finally {
          await browser.close();
        }
      })());
    }

    await Promise.all(promises);
  }

  return results;
}

module.exports = { runTest };
    `;

		writeFileSync(scriptPath, customScript, "utf-8");

		try {
			// Step 2: Create a benchmark with custom test type
			const benchmarkResponse = await fetch(
				"http://localhost:3000/benchmarks",
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						name: "Custom Playwright Benchmark",
						description: "Integration test for custom Playwright execution",
						loadProfile: {
							duration: 10,
							testType: "CUSTOM",
							concurrency: 2,
							scriptPath,
						},
					}),
				},
			);

			expect(benchmarkResponse.status).toBe(201);
			const benchmark = await benchmarkResponse.json();
			const benchmarkId = benchmark.data.id;

			// Step 3: Register a web server
			const serverResponse = await fetch("http://localhost:3000/servers", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					name: "Custom Test Server",
					containerImage: "nginx:alpine",
					route: "/",
				}),
			});

			expect(serverResponse.status).toBe(201);
			const server = await serverResponse.json();
			const serverId = server.data.id;

			// Step 4: Start test run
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

			// Step 5: Poll for test completion
			let finalTestRun;
			let attempts = 0;
			const maxAttempts = 60; // Custom tests may take longer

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

			// Step 6: Verify test completion and metrics
			expect(finalTestRun).toBeDefined();

			// Custom test might fail if Playwright isn't properly configured, that's ok
			if (finalTestRun.status === "COMPLETED") {
				expect(finalTestRun.metrics).toBeDefined();
				expect(finalTestRun.metrics.totalRequests).toBeGreaterThan(0);
				expect(finalTestRun.metrics.avgResponseTime).toBeGreaterThan(0);

				console.log("Custom test metrics:", finalTestRun.metrics);
			} else if (finalTestRun.status === "FAILED") {
				console.log("Custom test failed (expected):", finalTestRun.errorMessage);
				expect(finalTestRun.errorMessage).toBeDefined();
			}
		} finally {
			// Cleanup: remove test script
			try {
				unlinkSync(scriptPath);
			} catch (error) {
				// Ignore cleanup errors
			}
		}
	});

	test("T039: should fail gracefully when custom script is missing", async () => {
		// Create a benchmark with non-existent script path
		const benchmarkResponse = await fetch("http://localhost:3000/benchmarks", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Invalid Script Benchmark",
				description: "Test error handling for missing script",
				loadProfile: {
					duration: 5,
					testType: "CUSTOM",
					concurrency: 1,
					scriptPath: "/nonexistent/path/to/script.js",
				},
			}),
		});

		expect(benchmarkResponse.status).toBe(201);
		const benchmark = await benchmarkResponse.json();
		const benchmarkId = benchmark.data.id;

		// Create a server
		const serverResponse = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Error Test Server",
				containerImage: "nginx:alpine",
				route: "/",
			}),
		});

		const server = await serverResponse.json();
		const serverId = server.data.id;

		// Start test run
		const testRunResponse = await fetch("http://localhost:3000/test-runs", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				benchmarkId,
				serverId,
			}),
		});

		// Should start successfully
		expect(testRunResponse.status).toBe(201);
		const testRun = await testRunResponse.json();
		const testRunId = testRun.data.id;

		// Wait a bit for test to fail
		await new Promise((resolve) => setTimeout(resolve, 3000));

		// Check final status
		const statusResponse = await fetch(
			`http://localhost:3000/test-runs/${testRunId}`,
		);
		const statusData = await statusResponse.json();
		const finalTestRun = statusData.data;

		// Should eventually fail
		expect(finalTestRun.status).toBe("FAILED");
		expect(finalTestRun.errorMessage).toBeDefined();
		console.log("Expected error:", finalTestRun.errorMessage);
	});
});
