// T020: Benchmark routes with Zod validation

import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import {
  CreateBenchmarkSchema,
  UpdateBenchmarkSchema,
} from "../schemas/benchmark.schema";
import { benchmarkService } from "../services/benchmark.service";
import { formatErrorResponse, NotFoundError } from "../types/errors";

const benchmarkRouter = new Hono();

const badRequestErrorCode = 400;
const notFoundErrorCode = 404;
const internalErrorCode = 500;
const createdSuccessfullyCode = 201;
const noContentCode = 204;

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
        badRequestErrorCode
      );
    }
  }),
  async (c) => {
    try {
      const data = c.req.valid("json");
      const benchmark = await benchmarkService.create(data);

      return c.json({ data: benchmark }, createdSuccessfullyCode);
    } catch (error: unknown) {
      // biome-ignore lint: Error logging is fine here.
      console.error("Error creating benchmark:", error);

      if (error instanceof Error && error.message.includes("already exists")) {
        return c.json(
          {
            error: "VALIDATION_ERROR",
            message: error.message,
          },
          badRequestErrorCode
        );
      }

      return c.json(formatErrorResponse(error), internalErrorCode);
    }
  }
);

// GET /benchmarks - List all benchmarks
benchmarkRouter.get("/", async (c) => {
  try {
    const benchmarks = await benchmarkService.findAll();
    return c.json({ data: benchmarks });
  } catch (error: unknown) {
    // biome-ignore lint: Error logging is fine here.
    console.error("Error listing benchmarks:", error);
    return c.json(formatErrorResponse(error), internalErrorCode);
  }
});

// GET /benchmarks/:id - Get benchmark by ID
benchmarkRouter.get("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const benchmark = await benchmarkService.findById(id);

    return c.json({ data: benchmark });
  } catch (error: unknown) {
    // biome-ignore lint: Error logging is fine here.
    console.error("Error getting benchmark:", error);

    if (error instanceof NotFoundError) {
      return c.json(formatErrorResponse(error), notFoundErrorCode);
    }

    return c.json(formatErrorResponse(error), internalErrorCode);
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
        badRequestErrorCode
      );
    }
  }),
  async (c) => {
    try {
      const id = c.req.param("id");
      const data = c.req.valid("json");

      const benchmark = await benchmarkService.update(id, data);

      return c.json({ data: benchmark });
    } catch (error: unknown) {
      // biome-ignore lint: Error logging is fine here.
      console.error("Error updating benchmark:", error);

      if (error instanceof NotFoundError) {
        return c.json(formatErrorResponse(error), notFoundErrorCode);
      }

      if (error instanceof Error && error.message.includes("already exists")) {
        return c.json(
          {
            error: "VALIDATION_ERROR",
            message: error.message,
          },
          badRequestErrorCode
        );
      }

      return c.json(formatErrorResponse(error), internalErrorCode);
    }
  }
);

// DELETE /benchmarks/:id - Delete benchmark
benchmarkRouter.delete("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await benchmarkService.delete(id);

    return c.body(null, noContentCode);
  } catch (error: unknown) {
    // biome-ignore lint: Error logging is fine here.
    console.error("Error deleting benchmark:", error);

    if (error instanceof NotFoundError) {
      return c.json(formatErrorResponse(error), notFoundErrorCode);
    }

    // Handle constraint violation (benchmark has test runs)
    if (error instanceof Error && error.message.includes("Cannot delete benchmark")) {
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

export default benchmarkRouter;
