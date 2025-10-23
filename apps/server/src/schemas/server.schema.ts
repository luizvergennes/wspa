import { z } from "zod";

// T009: Zod validation schemas for Server

const containerImagePattern = /^[a-z0-9._/-]+(:[\\w.-]+)?$/;
const routePattern = /^\/.*$/;

export const CreateServerSchema = z.object({
	name: z.string().min(1).max(100),
	containerImage: z
		.string()
		.regex(
			containerImagePattern,
			"Invalid Docker image format. Expected format: name:tag",
		),
	route: z
		.string()
		.regex(routePattern, "Route must start with '/' (e.g., /app, /index.html)"),
	containerOptions: z.record(z.unknown()).optional(),
});

export const UpdateServerSchema = z.object({
	name: z.string().min(1).max(100).optional(),
	containerImage: z
		.string()
		.regex(
			containerImagePattern,
			"Invalid Docker image format. Expected format: name:tag",
		)
		.optional(),
	route: z
		.string()
		.regex(routePattern, "Route must start with '/' (e.g., /app, /index.html)")
		.optional(),
	containerOptions: z.record(z.unknown()).optional(),
});

export type CreateServerInput = z.infer<typeof CreateServerSchema>;
export type UpdateServerInput = z.infer<typeof UpdateServerSchema>;
