// T020: Benchmark routes with Zod validation
import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import {
	CreateBenchmarkSchema,
	UpdateBenchmarkSchema,
} from "../schemas/benchmark.schema";
import { benchmarkService } from "../services/benchmark.service";
import {
	NotFoundError,
	ValidationError,
	formatErrorResponse,
} from "../types/errors";
import { z } from "zod";

const benchmarkRouter = new Hono();

// POST /benchmarks - Create new benchmark
benchmarkRouter.post(
	"/",
	zValidator("json", CreateBenchmarkSchema, (result, c) => {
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
			const benchmark = await benchmarkService.create(data);

			return c.json({ data: benchmark }, 201);
		} catch (error: any) {
			console.error("Error creating benchmark:", error);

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

// GET /benchmarks - List all benchmarks
benchmarkRouter.get("/", async (c) => {
	try {
		const benchmarks = await benchmarkService.findAll();
		return c.json({ data: benchmarks });
	} catch (error: any) {
		console.error("Error listing benchmarks:", error);
		return c.json(formatErrorResponse(error), 500);
	}
});

// GET /benchmarks/:id - Get benchmark by ID
benchmarkRouter.get("/:id", async (c) => {
	try {
		const id = c.req.param("id");
		const benchmark = await benchmarkService.findById(id);

		return c.json({ data: benchmark });
	} catch (error: any) {
		console.error("Error getting benchmark:", error);

		if (error instanceof NotFoundError) {
			return c.json(formatErrorResponse(error), 404);
		}

		return c.json(formatErrorResponse(error), 500);
	}
});

// PUT /benchmarks/:id - Update benchmark
benchmarkRouter.put(
	"/:id",
	zValidator("json", UpdateBenchmarkSchema, (result, c) => {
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

			const benchmark = await benchmarkService.update(id, data);

			return c.json({ data: benchmark });
		} catch (error: any) {
			console.error("Error updating benchmark:", error);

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

// DELETE /benchmarks/:id - Delete benchmark
benchmarkRouter.delete("/:id", async (c) => {
	try {
		const id = c.req.param("id");
		await benchmarkService.delete(id);

		return c.body(null, 204);
	} catch (error: any) {
		console.error("Error deleting benchmark:", error);

		if (error instanceof NotFoundError) {
			return c.json(formatErrorResponse(error), 404);
		}

		return c.json(formatErrorResponse(error), 500);
	}
});

export default benchmarkRouter;
