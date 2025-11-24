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
	formatErrorResponse,
} from "../types/errors";

const badRequestErrorCode = 400;
const notFoundErrorCode = 404;
const internalErrorCode = 500;
const createdSuccessfullyCode = 201;
const noContentCode = 204;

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
				badRequestErrorCode,
			);
		}
	}),
	async (c) => {
		try {
			const data = c.req.valid("json");
			const server = await serverService.create(data);

			return c.json({ data: server }, createdSuccessfullyCode);
		} catch (error: unknown) {
		// biome-ignore lint: Error logging is fine here.
			console.error("Error creating server:", error);

			if (error instanceof Error && error.message.includes("already exists")) {
				return c.json(
					{
						error: "VALIDATION_ERROR",
						message: error.message,
					},
					badRequestErrorCode,
				);
			}

			return c.json(formatErrorResponse(error), internalErrorCode);
		}
	},
);

// GET /servers - List all servers
serverRouter.get("/", async (c) => {
	try {
		const servers = await serverService.findAll();
		return c.json({ data: servers });
	} catch (error: unknown) {
	// biome-ignore lint: Error logging is fine here.
		console.error("Error listing servers:", error);
		return c.json(formatErrorResponse(error), internalErrorCode);
	}
});

// GET /servers/:id - Get server by ID
serverRouter.get("/:id", async (c) => {
	try {
		const id = c.req.param("id");
		const server = await serverService.findById(id);

		return c.json({ data: server });
	} catch (error: unknown) {
	// biome-ignore lint: Error logging is fine here.
		console.error("Error getting server:", error);

		if (error instanceof NotFoundError) {
			return c.json(formatErrorResponse(error), notFoundErrorCode);
		}

		return c.json(formatErrorResponse(error), internalErrorCode);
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
				badRequestErrorCode,
			);
		}
	}),
	async (c) => {
		try {
			const id = c.req.param("id");
			const data = c.req.valid("json");

			const server = await serverService.update(id, data);

			return c.json({ data: server });
		} catch (error: unknown) {
		// biome-ignore lint: Error logging is fine here.
			console.error("Error updating server:", error);

			if (error instanceof NotFoundError) {
				return c.json(formatErrorResponse(error), notFoundErrorCode);
			}

			if (error instanceof Error && error.message.includes("already exists")) {
				return c.json(
					{
						error: "VALIDATION_ERROR",
						message: error.message,
					},
					badRequestErrorCode,
				);
			}

			return c.json(formatErrorResponse(error), internalErrorCode);
		}
	},
);

// DELETE /servers/:id - Delete server
serverRouter.delete("/:id", async (c) => {
	try {
		const id = c.req.param("id");
		await serverService.delete(id);

		return c.body(null, noContentCode);
	} catch (error: unknown) {
	// biome-ignore lint: Error logging is fine here.
		console.error("Error deleting server:", error);

		if (error instanceof NotFoundError) {
			return c.json(formatErrorResponse(error), notFoundErrorCode);
		}

		// Handle constraint violation (server has test runs)
		if (error instanceof Error && error.message.includes("Cannot delete server")) {
			return c.json(
				{
					error: "CONSTRAINT_VIOLATION",
					message: error.message,
				},
				badRequestErrorCode
			);
		}

		return c.json(formatErrorResponse(error), internalErrorCode);
	}
});

export default serverRouter;
