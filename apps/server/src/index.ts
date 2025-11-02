import "dotenv/config";
import Bun from "bun";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { requestLogger } from "./middleware/logging";
import benchmarkRouter from "./routes/benchmark";
import serverRouter from "./routes/server";
import testRunRouter from "./routes/test-run";

const app = new Hono();

// T065: Request logging middleware
app.use("*", requestLogger);
app.use(
  "/*",
  cors({
    origin: process.env.CORS_ORIGIN || "",
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  })
);

app.get("/", (c) => c.text("OK"));

// Health check endpoint for dashboard connection monitoring
app.get("/health", (c) =>
  c.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  })
);

// T070: API documentation endpoint
app.get("/api/docs", async (c) => {
  try {
    // Navigate from apps/server to repo root, then to specs
    const openapiPath =
      "../../specs/001-benchmark-rest-api/contracts/openapi.yaml";
    const openapiSpec = await Bun.file(openapiPath).text();

    return c.text(openapiSpec, 200, {
      "Content-Type": "application/x-yaml",
    });
  } catch (error) {
    return c.json(
      {
        error: "Failed to load API documentation",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});

// T021: Register benchmark routes
app.route("/benchmarks", benchmarkRouter);

// T032: Register server routes
app.route("/servers", serverRouter);

// T047: Register test-run routes
app.route("/test-runs", testRunRouter);

// T067: Graceful shutdown handler
process.on("SIGTERM", () => {
  // biome-ignore lint: Logging is fine here.
  console.log("SIGTERM signal received: closing HTTP server");
  // Additional cleanup logic would go here
  // For now, just log the signal
  process.exit(0);
});

process.on("SIGINT", () => {
  // biome-ignore lint: Logging is fine here.
  console.log("SIGINT signal received: closing HTTP server");
  // Additional cleanup logic would go here
  // For now, just log the signal
  process.exit(0);
});

export default app;
