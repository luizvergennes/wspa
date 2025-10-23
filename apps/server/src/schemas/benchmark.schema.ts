import { z } from "zod";

// T008: Zod validation schemas for Benchmark

const maxDuration = 86_400;
const maxConcurrent = 10_000;
const maxNameSize = 100;
const maxDescriptionSize = 500;

export const LoadProfileSchema = z
  .object({
    duration: z.number().int().min(1).max(maxDuration),
    testType: z.enum(["SIMPLE", "CUSTOM"]),
    concurrency: z.number().int().min(1).max(maxConcurrent),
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
  name: z.string().min(1).max(maxNameSize),
  description: z.string().min(1).max(maxDescriptionSize),
  loadProfile: LoadProfileSchema,
});

export const UpdateBenchmarkSchema = z.object({
  name: z.string().min(1).max(maxNameSize).optional(),
  description: z.string().min(1).max(maxDescriptionSize).optional(),
  loadProfile: LoadProfileSchema.optional(),
});

export type CreateBenchmarkInput = z.infer<typeof CreateBenchmarkSchema>;
export type UpdateBenchmarkInput = z.infer<typeof UpdateBenchmarkSchema>;
export type LoadProfile = z.infer<typeof LoadProfileSchema>;
