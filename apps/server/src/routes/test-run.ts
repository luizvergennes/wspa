// T046: Test run routes with validation and error handling

import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { PerformanceMetrics } from "@/services/metrics.service";
import { benchmarkService } from "../services/benchmark.service";
import { testRunService } from "../services/test-run.service";
import { formatErrorResponse, NotFoundError } from "../types/errors";

const testRunRouter = new Hono();

// Schema for creating a test run
const CreateTestRunSchema = z.object({
  benchmarkId: z.string().min(1),
  serverId: z.string().min(1),
});

const badRequestErrorCode = 400;
const notFoundErrorCode = 404;
const internalErrorCode = 500;
const createdSuccessfullyCode = 201;
const tooManyRequestsErrorCode = 429;

// POST /test-runs - Create and start a new test run
testRunRouter.post(
  "/",
  zValidator("json", CreateTestRunSchema, (result, c) => {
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

      // T049: Check if we can accept new test runs
      if (!testRunService.canAcceptNewRun()) {
        return c.json(
          {
            error: "RESOURCE_EXHAUSTED",
            message:
              "Maximum concurrent tests reached. Please try again in a few moments.",
            details: {
              activeRuns: testRunService.getActiveRunsCount(),
              maxConcurrent: 3,
            },
          },
          tooManyRequestsErrorCode
        );
      }

      const testRun = await testRunService.create(data);

      return c.json({ data: testRun }, createdSuccessfullyCode);
    } catch (error: unknown) {
      // biome-ignore lint: Error logging is fine here.
      console.error("Error creating test run:", error);

      // T048: Handle container failures and validation errors
      if (error instanceof NotFoundError) {
        return c.json(formatErrorResponse(error), notFoundErrorCode);
      }

      if (
        error instanceof Error &&
        error.message.includes("Maximum concurrent tests")
      ) {
        return c.json(
          {
            error: "RESOURCE_EXHAUSTED",
            message: error.message,
          },
          tooManyRequestsErrorCode
        );
      }

      if (error instanceof Error && error.message.includes("Docker")) {
        return c.json(
          {
            error: "CONTAINER_ERROR",
            message: "Failed to start container",
            details: { error: error.message },
          },
          badRequestErrorCode
        );
      }

      return c.json(formatErrorResponse(error), internalErrorCode);
    }
  }
);

// T059: GET /test-runs/compare - Compare multiple test runs
testRunRouter.get("/compare", async (c) => {
  try {
    const query = c.req.query();

    // T061: Validate query parameters
    if (!query.testRunIds) {
      return c.json(
        {
          error: "VALIDATION_ERROR",
          message: "testRunIds query parameter is required",
        },
        badRequestErrorCode
      );
    }

    // Parse comma-separated IDs
    const testRunIds = query.testRunIds.split(",").map((id) => id.trim());

    if (testRunIds.length === 0) {
      return c.json(
        {
          error: "VALIDATION_ERROR",
          message: "At least one test run ID is required",
        },
        badRequestErrorCode
      );
    }

    // T060: Compare test runs
    const comparison = await testRunService.compare(testRunIds);

    return c.json({ data: comparison });
  } catch (error: unknown) {
    // biome-ignore lint: Error logging is fine here.
    console.error("Error comparing test runs:", error);

    if (error instanceof NotFoundError) {
      return c.json(formatErrorResponse(error), notFoundErrorCode);
    }

    return c.json(formatErrorResponse(error), internalErrorCode);
  }
});

// T062-T063: GET /test-runs - List all test runs with optional filters and sorting
testRunRouter.get("/", async (c) => {
  try {
    const query = c.req.query();

    // Validate and parse query parameters
    const filters: Record<string, string> = {};
    if (query.benchmarkId) {
      filters.benchmarkId = query.benchmarkId;
    }
    if (query.serverId) {
      filters.serverId = query.serverId;
    }
    if (query.status) {
      filters.status = query.status;
    }

    const testRuns = await testRunService.findAll(filters);
    return c.json({ data: testRuns });
  } catch (error: unknown) {
    // biome-ignore lint: Error logging is fine here.
    console.error("Error listing test runs:", error);
    return c.json(formatErrorResponse(error), internalErrorCode);
  }
});

// GET /test-runs/:id - Get test run by ID
testRunRouter.get("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const testRun = await testRunService.findById(id);

    return c.json({ data: testRun });
  } catch (error: unknown) {
    // biome-ignore lint: Error logging is fine here.
    console.error("Error getting test run:", error);

    if (error instanceof NotFoundError) {
      return c.json(formatErrorResponse(error), notFoundErrorCode);
    }

    return c.json(formatErrorResponse(error), internalErrorCode);
  }
});

// T064: POST /test-runs/:id/cancel - Cancel a running test
testRunRouter.post("/:id/cancel", async (c) => {
  try {
    const id = c.req.param("id");
    await testRunService.cancel(id);

    return c.json({ data: { message: "Test run cancelled successfully" } });
  } catch (error: unknown) {
    // biome-ignore lint: Error logging is fine here.
    console.error("Error cancelling test run:", error);

    if (error instanceof NotFoundError) {
      return c.json(formatErrorResponse(error), notFoundErrorCode);
    }

    if (error instanceof Error && error.message.includes("Cannot cancel")) {
      return c.json(
        {
          error: "INVALID_STATE",
          message: error.message,
        },
        badRequestErrorCode
      );
    }

    return c.json(formatErrorResponse(error), internalErrorCode);
  }
});

// T053: GET /test-runs/:id/metrics - Get current or final metrics
testRunRouter.get("/:id/metrics", async (c) => {
  try {
    const id = c.req.param("id");
    const testRun = await testRunService.findById(id);

    // T054: Calculate elapsed time
    const elapsedTime = testRun.endTime
      ? new Date(testRun.endTime).getTime() -
        new Date(testRun.startTime).getTime()
      : Date.now() - new Date(testRun.startTime).getTime();

    const response: Record<
      string,
      string | number | Date | PerformanceMetrics
    > = {
      status: testRun.status,
      elapsedTime,
    };

    // T055: Add estimated completion for running tests
    if (testRun.status === "RUNNING" || testRun.status === "PENDING") {
      // Get benchmark to know test duration
      try {
        const benchmark = await benchmarkService.findById(testRun.benchmarkId);
        const testDuration = benchmark.loadProfile.duration;
        const ms = 1000;

        const estimatedCompletion =
          new Date(testRun.startTime).getTime() + testDuration * ms;
        response.estimatedCompletion = new Date(estimatedCompletion);
      } catch {
        // If can't get benchmark, don't include estimated completion
      }

      // T056: Add Retry-After header for polling guidance
      c.header("Retry-After", "2");
    }

    // Include current or final metrics
    if (testRun.status === "COMPLETED" || testRun.status === "FAILED") {
      response.metrics = testRun.metrics;
    } else {
      // Try to get current metrics for running test
      const currentMetrics = testRunService.getCurrentMetrics(id);
      if (currentMetrics) {
        response.currentMetrics = currentMetrics;
      }
    }

    return c.json({ data: response });
  } catch (error: unknown) {
    // biome-ignore lint: Error logging is fine here.
    console.error("Error getting test run metrics:", error);

    if (error instanceof NotFoundError) {
      return c.json(formatErrorResponse(error), notFoundErrorCode);
    }

    return c.json(formatErrorResponse(error), internalErrorCode);
  }
});

export default testRunRouter;
