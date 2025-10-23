import "dotenv/config";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import benchmarkRouter from "./routes/benchmark";
import serverRouter from "./routes/server";
import testRunRouter from "./routes/test-run";

const app = new Hono();

app.use(logger());
app.use(
  "/*",
  cors({
    origin: process.env.CORS_ORIGIN || "",
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  })
);

app.get("/", (c) => c.text("OK"));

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
