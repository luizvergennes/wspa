import { z } from "zod";

// T010: Zod validation schemas for Test Run

export const StartTestRunSchema = z.object({
  benchmarkId: z.string().min(1, "benchmarkId is required"),
  serverId: z.string().min(1, "serverId is required"),
});

export type StartTestRunInput = z.infer<typeof StartTestRunSchema>;
