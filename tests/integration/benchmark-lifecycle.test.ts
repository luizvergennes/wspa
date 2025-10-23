// T018: Integration test for complete Benchmark CRUD workflow
import { describe, test, expect } from "bun:test";

describe("Benchmark Lifecycle Integration", () => {
	test("T018: complete CRUD workflow", async () => {
		// Step 1: Create a benchmark
		const createResponse = await fetch("http://localhost:3000/benchmarks", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Integration Test Benchmark",
				description: "Full lifecycle test",
				loadProfile: {
					duration: 60,
					testType: "SIMPLE",
					concurrency: 50,
				},
			}),
		});

		expect(createResponse.status).toBe(201);
		const created = await createResponse.json();
		const benchmarkId = created.data.id;

		expect(created.data).toHaveProperty("id");
		expect(created.data).toHaveProperty("createdAt");
		expect(created.data).toHaveProperty("updatedAt");
		expect(created.data.name).toBe("Integration Test Benchmark");

		// Step 2: Retrieve the created benchmark
		const getResponse = await fetch(
			`http://localhost:3000/benchmarks/${benchmarkId}`,
		);
		expect(getResponse.status).toBe(200);

		const retrieved = await getResponse.json();
		expect(retrieved.data.id).toBe(benchmarkId);
		expect(retrieved.data.name).toBe("Integration Test Benchmark");

		// Step 3: List all benchmarks (should include our benchmark)
		const listResponse = await fetch("http://localhost:3000/benchmarks");
		expect(listResponse.status).toBe(200);

		const list = await listResponse.json();
		expect(list.data).toBeInstanceOf(Array);
		const found = list.data.find((b: any) => b.id === benchmarkId);
		expect(found).toBeDefined();

		// Step 4: Update the benchmark
		const updateResponse = await fetch(
			`http://localhost:3000/benchmarks/${benchmarkId}`,
			{
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					description: "Updated lifecycle test",
					loadProfile: {
						duration: 120,
						testType: "SIMPLE",
						concurrency: 100,
					},
				}),
			},
		);

		expect(updateResponse.status).toBe(200);
		const updated = await updateResponse.json();
		expect(updated.data.description).toBe("Updated lifecycle test");
		expect(updated.data.loadProfile.duration).toBe(120);
		expect(updated.data.loadProfile.concurrency).toBe(100);

		// Verify update persisted
		const getAfterUpdate = await fetch(
			`http://localhost:3000/benchmarks/${benchmarkId}`,
		);
		const afterUpdate = await getAfterUpdate.json();
		expect(afterUpdate.data.description).toBe("Updated lifecycle test");

		// Step 5: Delete the benchmark
		const deleteResponse = await fetch(
			`http://localhost:3000/benchmarks/${benchmarkId}`,
			{
				method: "DELETE",
			},
		);

		expect(deleteResponse.status).toBe(204);

		// Step 6: Verify deletion
		const getAfterDelete = await fetch(
			`http://localhost:3000/benchmarks/${benchmarkId}`,
		);
		expect(getAfterDelete.status).toBe(404);

		// Verify it's not in the list
		const listAfterDelete = await fetch("http://localhost:3000/benchmarks");
		const listData = await listAfterDelete.json();
		const foundAfterDelete = listData.data.find((b: any) => b.id === benchmarkId);
		expect(foundAfterDelete).toBeUndefined();
	});

	test("T018: should handle concurrent benchmark creation", async () => {
		// Create multiple benchmarks concurrently
		const promises = Array.from({ length: 5 }, (_, i) =>
			fetch("http://localhost:3000/benchmarks", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					name: `Concurrent Benchmark ${i}`,
					description: `Test ${i}`,
					loadProfile: {
						duration: 30,
						testType: "SIMPLE",
						concurrency: 25,
					},
				}),
			}),
		);

		const responses = await Promise.all(promises);

		// All should succeed
		for (const response of responses) {
			expect(response.status).toBe(201);
		}

		// Verify all are created
		const listResponse = await fetch("http://localhost:3000/benchmarks");
		const list = await listResponse.json();

		const concurrentBenchmarks = list.data.filter((b: any) =>
			b.name.startsWith("Concurrent Benchmark"),
		);
		expect(concurrentBenchmarks.length).toBeGreaterThanOrEqual(5);
	});
});
