// T013-T017: Contract tests for Benchmark CRUD operations
import { describe, test, expect } from "bun:test";

describe("POST /benchmarks", () => {
	test("T013: should create benchmark with valid data", async () => {
		const response = await fetch("http://localhost:3000/benchmarks", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Test Benchmark",
				description: "Testing API",
				loadProfile: {
					duration: 60,
					testType: "SIMPLE",
					concurrency: 50,
				},
			}),
		});

		expect(response.status).toBe(201);
		const data = await response.json();
		expect(data.data).toHaveProperty("id");
		expect(data.data.name).toBe("Test Benchmark");
		expect(data.data.loadProfile.testType).toBe("SIMPLE");
	});

	test("T013: should reject invalid benchmark (missing required fields)", async () => {
		const response = await fetch("http://localhost:3000/benchmarks", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Test",
				// missing description and loadProfile
			}),
		});

		expect(response.status).toBe(400);
		const data = await response.json();
		expect(data.error).toBe("VALIDATION_ERROR");
	});

	test("T013: should reject CUSTOM type without scriptPath", async () => {
		const response = await fetch("http://localhost:3000/benchmarks", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Custom Test",
				description: "Testing custom without script",
				loadProfile: {
					duration: 60,
					testType: "CUSTOM",
					concurrency: 10,
				},
			}),
		});

		expect(response.status).toBe(400);
		const data = await response.json();
		expect(data.error).toBe("VALIDATION_ERROR");
		expect(data.details).toBeDefined();
	});
});

describe("GET /benchmarks", () => {
	test("T014: should list all benchmarks", async () => {
		const response = await fetch("http://localhost:3000/benchmarks");

		expect(response.status).toBe(200);
		const data = await response.json();
		expect(data.data).toBeInstanceOf(Array);
	});
});

describe("GET /benchmarks/:id", () => {
	test("T015: should get benchmark by ID", async () => {
		// First create a benchmark
		const createResponse = await fetch("http://localhost:3000/benchmarks", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Get Test Benchmark",
				description: "For GET test",
				loadProfile: {
					duration: 30,
					testType: "SIMPLE",
					concurrency: 25,
				},
			}),
		});

		const created = await createResponse.json();
		const benchmarkId = created.data.id;

		// Now get it
		const response = await fetch(
			`http://localhost:3000/benchmarks/${benchmarkId}`,
		);

		expect(response.status).toBe(200);
		const data = await response.json();
		expect(data.data.id).toBe(benchmarkId);
		expect(data.data.name).toBe("Get Test Benchmark");
	});

	test("T015: should return 404 for non-existent benchmark", async () => {
		const response = await fetch(
			"http://localhost:3000/benchmarks/507f1f77bcf86cd799439011",
		);

		expect(response.status).toBe(404);
		const data = await response.json();
		expect(data.error).toBe("NOT_FOUND");
	});
});

describe("PUT /benchmarks/:id", () => {
	test("T016: should update benchmark", async () => {
		// Create benchmark first
		const createResponse = await fetch("http://localhost:3000/benchmarks", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Update Test Benchmark",
				description: "Original description",
				loadProfile: {
					duration: 60,
					testType: "SIMPLE",
					concurrency: 50,
				},
			}),
		});

		const created = await createResponse.json();
		const benchmarkId = created.data.id;

		// Update it
		const response = await fetch(
			`http://localhost:3000/benchmarks/${benchmarkId}`,
			{
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					description: "Updated description",
					loadProfile: {
						duration: 120,
						testType: "SIMPLE",
						concurrency: 100,
					},
				}),
			},
		);

		expect(response.status).toBe(200);
		const data = await response.json();
		expect(data.data.description).toBe("Updated description");
		expect(data.data.loadProfile.duration).toBe(120);
		expect(data.data.loadProfile.concurrency).toBe(100);
	});

	test("T016: should return 404 when updating non-existent benchmark", async () => {
		const response = await fetch(
			"http://localhost:3000/benchmarks/507f1f77bcf86cd799439011",
			{
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					description: "New description",
				}),
			},
		);

		expect(response.status).toBe(404);
	});
});

describe("DELETE /benchmarks/:id", () => {
	test("T017: should delete benchmark", async () => {
		// Create benchmark first
		const createResponse = await fetch("http://localhost:3000/benchmarks", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Delete Test Benchmark",
				description: "To be deleted",
				loadProfile: {
					duration: 60,
					testType: "SIMPLE",
					concurrency: 50,
				},
			}),
		});

		const created = await createResponse.json();
		const benchmarkId = created.data.id;

		// Delete it
		const response = await fetch(
			`http://localhost:3000/benchmarks/${benchmarkId}`,
			{
				method: "DELETE",
			},
		);

		expect(response.status).toBe(204);

		// Verify it's deleted
		const getResponse = await fetch(
			`http://localhost:3000/benchmarks/${benchmarkId}`,
		);
		expect(getResponse.status).toBe(404);
	});

	test("T017: should return 404 when deleting non-existent benchmark", async () => {
		const response = await fetch(
			"http://localhost:3000/benchmarks/507f1f77bcf86cd799439011",
			{
				method: "DELETE",
			},
		);

		expect(response.status).toBe(404);
	});
});
