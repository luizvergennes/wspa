import type { Context, Next } from "hono";

/**
 * Request logging middleware
 * Logs all incoming requests with timestamp, method, path, and response status
 */
export async function requestLogger(c: Context, next: Next) {
	const start = Date.now();
	const timestamp = new Date().toISOString();
	const method = c.req.method;
	const path = c.req.path;

	await next();

	const duration = Date.now() - start;
	const status = c.res.status;

	// Log format: [timestamp] method path -> status (duration ms)
	console.log(
		`[${timestamp}] ${method} ${path} -> ${status} (${duration}ms)`,
	);
}
