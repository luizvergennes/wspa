// T029: Integration test for complete Server CRUD workflow
import { describe, test, expect } from "bun:test";

describe("Server Lifecycle Integration", () => {
	test("T029: complete CRUD workflow", async () => {
		// Step 1: Create a server
		const createResponse = await fetch("http://localhost:3000/servers", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: "Integration Test Server",
				containerImage: "nginx:latest",
				route: "/app",
				containerOptions: {
					HostConfig: {
						PortBindings: {
							"80/tcp": [{ HostPort: "0" }],
						},
					},
				},
			}),
		});

		expect(createResponse.status).toBe(201);
		const created = await createResponse.json();
		const serverId = created.data.id;

		expect(created.data).toHaveProperty("id");
		expect(created.data).toHaveProperty("createdAt");
		expect(created.data).toHaveProperty("updatedAt");
		expect(created.data.name).toBe("Integration Test Server");
		expect(created.data.containerImage).toBe("nginx:latest");
		expect(created.data.route).toBe("/app");

		// Step 2: Retrieve the created server
		const getResponse = await fetch(
			`http://localhost:3000/servers/${serverId}`,
		);
		expect(getResponse.status).toBe(200);

		const retrieved = await getResponse.json();
		expect(retrieved.data.id).toBe(serverId);
		expect(retrieved.data.name).toBe("Integration Test Server");

		// Step 3: List all servers (should include our server)
		const listResponse = await fetch("http://localhost:3000/servers");
		expect(listResponse.status).toBe(200);

		const list = await listResponse.json();
		expect(list.data).toBeInstanceOf(Array);
		const found = list.data.find((s: any) => s.id === serverId);
		expect(found).toBeDefined();

		// Step 4: Update the server
		const updateResponse = await fetch(
			`http://localhost:3000/servers/${serverId}`,
			{
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					containerImage: "nginx:alpine",
					route: "/updated-app",
					containerOptions: {
						HostConfig: {
							PortBindings: {
								"80/tcp": [{ HostPort: "8080" }],
							},
						},
					},
				}),
			},
		);

		expect(updateResponse.status).toBe(200);
		const updated = await updateResponse.json();
		expect(updated.data.containerImage).toBe("nginx:alpine");
		expect(updated.data.route).toBe("/updated-app");

		// Verify update persisted
		const getAfterUpdate = await fetch(
			`http://localhost:3000/servers/${serverId}`,
		);
		const afterUpdate = await getAfterUpdate.json();
		expect(afterUpdate.data.containerImage).toBe("nginx:alpine");
		expect(afterUpdate.data.route).toBe("/updated-app");

		// Step 5: Delete the server
		const deleteResponse = await fetch(
			`http://localhost:3000/servers/${serverId}`,
			{
				method: "DELETE",
			},
		);

		expect(deleteResponse.status).toBe(204);

		// Step 6: Verify deletion
		const getAfterDelete = await fetch(
			`http://localhost:3000/servers/${serverId}`,
		);
		expect(getAfterDelete.status).toBe(404);

		// Verify it's not in the list
		const listAfterDelete = await fetch("http://localhost:3000/servers");
		const listData = await listAfterDelete.json();
		const foundAfterDelete = listData.data.find((s: any) => s.id === serverId);
		expect(foundAfterDelete).toBeUndefined();
	});

	test("T029: should handle concurrent server creation", async () => {
		// Create multiple servers concurrently
		const promises = Array.from({ length: 5 }, (_, i) =>
			fetch("http://localhost:3000/servers", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					name: `Concurrent Server ${i}`,
					containerImage: "nginx:alpine",
					route: `/server-${i}`,
				}),
			}),
		);

		const responses = await Promise.all(promises);

		// All should succeed
		for (const response of responses) {
			expect(response.status).toBe(201);
		}

		// Verify all are created
		const listResponse = await fetch("http://localhost:3000/servers");
		const list = await listResponse.json();

		const concurrentServers = list.data.filter((s: any) =>
			s.name.startsWith("Concurrent Server"),
		);
		expect(concurrentServers.length).toBeGreaterThanOrEqual(5);
	});
});
