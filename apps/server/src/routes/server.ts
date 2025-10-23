// T031: Server routes with Zod validation
import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import {
	CreateServerSchema,
	UpdateServerSchema,
} from "../schemas/server.schema";
import { serverService } from "../services/server.service";
import {
	NotFoundError,
	ValidationError,
	formatErrorResponse,
} from "../types/errors";
import { z } from "zod";

const serverRouter = new Hono();

// POST /servers - Create new server
serverRouter.post(
	"/",
	zValidator("json", CreateServerSchema, (result, c) => {
		if (!result.success) {
			return c.json(
				{
					error: "VALIDATION_ERROR",
					message: "Invalid request parameters",
					details: { issues: result.error.issues },
				},
				400,
			);
		}
	}),
	async (c) => {
		try {
			const data = c.req.valid("json");
			const server = await serverService.create(data);

			return c.json({ data: server }, 201);
		} catch (error: any) {
			console.error("Error creating server:", error);

			if (error.message.includes("already exists")) {
				return c.json(
					{
						error: "VALIDATION_ERROR",
						message: error.message,
					},
					400,
				);
			}

			return c.json(formatErrorResponse(error), 500);
		}
	},
);

// GET /servers - List all servers
serverRouter.get("/", async (c) => {
	try {
		const servers = await serverService.findAll();
		return c.json({ data: servers });
	} catch (error: any) {
		console.error("Error listing servers:", error);
		return c.json(formatErrorResponse(error), 500);
	}
});

// GET /servers/:id - Get server by ID
serverRouter.get("/:id", async (c) => {
	try {
		const id = c.req.param("id");
		const server = await serverService.findById(id);

		return c.json({ data: server });
	} catch (error: any) {
		console.error("Error getting server:", error);

		if (error instanceof NotFoundError) {
			return c.json(formatErrorResponse(error), 404);
		}

		return c.json(formatErrorResponse(error), 500);
	}
});

// PUT /servers/:id - Update server
serverRouter.put(
	"/:id",
	zValidator("json", UpdateServerSchema, (result, c) => {
		if (!result.success) {
			return c.json(
				{
					error: "VALIDATION_ERROR",
					message: "Invalid request parameters",
					details: { issues: result.error.issues },
				},
				400,
			);
		}
	}),
	async (c) => {
		try {
			const id = c.req.param("id");
			const data = c.req.valid("json");

			const server = await serverService.update(id, data);

			return c.json({ data: server });
		} catch (error: any) {
			console.error("Error updating server:", error);

			if (error instanceof NotFoundError) {
				return c.json(formatErrorResponse(error), 404);
			}

			if (error.message.includes("already exists")) {
				return c.json(
					{
						error: "VALIDATION_ERROR",
						message: error.message,
					},
					400,
				);
			}

			return c.json(formatErrorResponse(error), 500);
		}
	},
);

// DELETE /servers/:id - Delete server
serverRouter.delete("/:id", async (c) => {
	try {
		const id = c.req.param("id");
		await serverService.delete(id);

		return c.body(null, 204);
	} catch (error: any) {
		console.error("Error deleting server:", error);

		if (error instanceof NotFoundError) {
			return c.json(formatErrorResponse(error), 404);
		}

		return c.json(formatErrorResponse(error), 500);
	}
});

export default serverRouter;
