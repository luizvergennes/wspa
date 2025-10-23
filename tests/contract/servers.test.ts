// T024-T028: Contract tests for Server CRUD operations
import { describe, test, expect } from "bun:test";

describe("POST /servers", () => {
	test("T024: should create server with valid data", async () => {
		const response = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Test Nginx Server",
				containerImage: "nginx:latest",
				route: "/",
				containerOptions: {
					HostConfig: {
						PortBindings: {
							"80/tcp": [{ HostPort: "0" }],
						},
					},
				},
			}),
		});

		expect(response.status).toBe(201);
		const data = await response.json();
		expect(data.data).toHaveProperty("id");
		expect(data.data.name).toBe("Test Nginx Server");
		expect(data.data.containerImage).toBe("nginx:latest");
		expect(data.data.route).toBe("/");
	});

	test("T024: should reject invalid server (missing required fields)", async () => {
		const response = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Incomplete Server",
				// missing containerImage and route
			}),
		});

		expect(response.status).toBe(400);
		const data = await response.json();
		expect(data.error).toBe("VALIDATION_ERROR");
	});

	test("T024: should reject invalid Docker image format", async () => {
		const response = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Invalid Image Server",
				containerImage: "INVALID IMAGE NAME!",
				route: "/",
			}),
		});

		expect(response.status).toBe(400);
		const data = await response.json();
		expect(data.error).toBe("VALIDATION_ERROR");
		expect(data.details).toBeDefined();
	});

	test("T024: should reject invalid route format", async () => {
		const response = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Invalid Route Server",
				containerImage: "nginx:latest",
				route: "no-leading-slash",
			}),
		});

		expect(response.status).toBe(400);
		const data = await response.json();
		expect(data.error).toBe("VALIDATION_ERROR");
	});

	test("T024: should reject duplicate server name", async () => {
		// First, create a server
		const firstResponse = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Unique Server Name",
				containerImage: "nginx:latest",
				route: "/",
			}),
		});

		expect(firstResponse.status).toBe(201);

		// Try to create another with the same name
		const duplicateResponse = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Unique Server Name",
				containerImage: "httpd:latest",
				route: "/app",
			}),
		});

		expect(duplicateResponse.status).toBe(400);
		const data = await duplicateResponse.json();
		expect(data.error).toBe("VALIDATION_ERROR");
		expect(data.message).toContain("already exists");
	});
});

describe("GET /servers", () => {
	test("T025: should list all servers", async () => {
		const response = await fetch("http://localhost:3000/servers");

		expect(response.status).toBe(200);
		const data = await response.json();
		expect(data.data).toBeInstanceOf(Array);
	});
});

describe("GET /servers/:id", () => {
	test("T026: should get server by ID", async () => {
		// First create a server
		const createResponse = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Get Test Server",
				containerImage: "nginx:alpine",
				route: "/api",
			}),
		});

		const created = await createResponse.json();
		const serverId = created.data.id;

		// Now get it
		const response = await fetch(`http://localhost:3000/servers/${serverId}`);

		expect(response.status).toBe(200);
		const data = await response.json();
		expect(data.data.id).toBe(serverId);
		expect(data.data.name).toBe("Get Test Server");
	});

	test("T026: should return 404 for non-existent server", async () => {
		const response = await fetch(
			"http://localhost:3000/servers/507f1f77bcf86cd799439011",
		);

		expect(response.status).toBe(404);
		const data = await response.json();
		expect(data.error).toBe("NOT_FOUND");
	});
});

describe("PUT /servers/:id", () => {
	test("T027: should update server", async () => {
		// Create server first
		const createResponse = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Update Test Server",
				containerImage: "nginx:latest",
				route: "/original",
			}),
		});

		const created = await createResponse.json();
		const serverId = created.data.id;

		// Update it
		const response = await fetch(`http://localhost:3000/servers/${serverId}`, {
			method: "PUT",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				containerImage: "nginx:alpine",
				route: "/updated",
			}),
		});

		expect(response.status).toBe(200);
		const data = await response.json();
		expect(data.data.containerImage).toBe("nginx:alpine");
		expect(data.data.route).toBe("/updated");
		expect(data.data.name).toBe("Update Test Server"); // name unchanged
	});

	test("T027: should return 404 when updating non-existent server", async () => {
		const response = await fetch(
			"http://localhost:3000/servers/507f1f77bcf86cd799439011",
			{
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					route: "/new-route",
				}),
			},
		);

		expect(response.status).toBe(404);
	});

	test("T027: should reject invalid update data", async () => {
		// Create server first
		const createResponse = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Valid Server for Update",
				containerImage: "nginx:latest",
				route: "/",
			}),
		});

		const created = await createResponse.json();
		const serverId = created.data.id;

		// Try to update with invalid route
		const response = await fetch(`http://localhost:3000/servers/${serverId}`, {
			method: "PUT",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				route: "invalid-route",
			}),
		});

		expect(response.status).toBe(400);
		const data = await response.json();
		expect(data.error).toBe("VALIDATION_ERROR");
	});
});

describe("DELETE /servers/:id", () => {
	test("T028: should delete server", async () => {
		// Create server first
		const createResponse = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Delete Test Server",
				containerImage: "nginx:latest",
				route: "/",
			}),
		});

		const created = await createResponse.json();
		const serverId = created.data.id;

		// Delete it
		const response = await fetch(`http://localhost:3000/servers/${serverId}`, {
			method: "DELETE",
		});

		expect(response.status).toBe(204);

		// Verify it's deleted
		const getResponse = await fetch(
			`http://localhost:3000/servers/${serverId}`,
		);
		expect(getResponse.status).toBe(404);
	});

	test("T028: should return 404 when deleting non-existent server", async () => {
		const response = await fetch(
			"http://localhost:3000/servers/507f1f77bcf86cd799439011",
			{
				method: "DELETE",
			},
		);

		expect(response.status).toBe(404);
	});
});
