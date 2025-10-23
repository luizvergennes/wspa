import { z } from "zod";

// T008: Zod validation schemas for Benchmark

export const LoadProfileSchema = z
	.object({
		duration: z.number().int().min(1).max(86400),
		testType: z.enum(["SIMPLE", "CUSTOM"]),
		concurrency: z.number().int().min(1).max(10000),
		scriptPath: z.string().optional(),
	})
	.refine((data) => data.testType !== "CUSTOM" || data.scriptPath, {
		message: "scriptPath is required when testType is CUSTOM",
		path: ["scriptPath"],
	})
	.refine((data) => data.testType === "CUSTOM" || !data.scriptPath, {
		message: "scriptPath should not be set when testType is SIMPLE",
		path: ["scriptPath"],
	});

export const CreateBenchmarkSchema = z.object({
	name: z.string().min(1).max(100),
	description: z.string().min(1).max(500),
	loadProfile: LoadProfileSchema,
});

export const UpdateBenchmarkSchema = z.object({
	name: z.string().min(1).max(100).optional(),
	description: z.string().min(1).max(500).optional(),
	loadProfile: LoadProfileSchema.optional(),
});

export type CreateBenchmarkInput = z.infer<typeof CreateBenchmarkSchema>;
export type UpdateBenchmarkInput = z.infer<typeof UpdateBenchmarkSchema>;
export type LoadProfile = z.infer<typeof LoadProfileSchema>;
