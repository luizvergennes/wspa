/**
 * Validation Schemas using Zod
 *
 * Provides form validation schemas for:
 * - Benchmark configuration
 * - Server configuration
 * - Test run execution
 */

import { z } from 'zod';

/**
 * Docker image name regex
 * Matches valid Docker image names like:
 * - nginx:alpine
 * - registry.example.com/my-image:v1.0
 */
const DOCKER_IMAGE_REGEX = /^[a-z0-9._/-]+(:[/w.-]+)?$/;

/**
 * Benchmark Form Validation Schema
 */
export const benchmarkSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be 100 characters or less')
    .trim(),

  description: z
    .string()
    .min(1, 'Description is required')
    .max(500, 'Description must be 500 characters or less')
    .trim(),

  loadProfile: z.object({
    duration: z
      .number({
        required_error: 'Duration is required',
        invalid_type_error: 'Duration must be a number',
      })
      .int('Duration must be a whole number')
      .min(1, 'Duration must be at least 1 second')
      .max(3600, 'Duration must be at most 3600 seconds (1 hour)'),

    testType: z.enum(['SIMPLE', 'CUSTOM'], {
      required_error: 'Test type is required',
      invalid_type_error: 'Test type must be either SIMPLE or CUSTOM',
    }),

    concurrency: z
      .number({
        required_error: 'Concurrency is required',
        invalid_type_error: 'Concurrency must be a number',
      })
      .int('Concurrency must be a whole number')
      .min(1, 'Concurrency must be at least 1')
      .max(10000, 'Concurrency must be at most 10000'),

    scriptPath: z.string().optional(),
  }),
}).refine(
  (data) => {
    // If testType is CUSTOM, scriptPath is required
    if (data.loadProfile.testType === 'CUSTOM') {
      return !!data.loadProfile.scriptPath && data.loadProfile.scriptPath.length > 0;
    }
    return true;
  },
  {
    message: 'Script path is required when test type is CUSTOM',
    path: ['loadProfile', 'scriptPath'],
  }
);

/**
 * Inferred type from benchmark schema
 */
export type BenchmarkFormData = z.infer<typeof benchmarkSchema>;

/**
 * Server Form Validation Schema
 */
export const serverSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be 100 characters or less')
    .trim(),

  containerImage: z
    .string()
    .min(1, 'Container image is required')
    .regex(
      DOCKER_IMAGE_REGEX,
      'Invalid Docker image format. Example: nginx:alpine'
    )
    .trim(),

  route: z
    .string()
    .min(1, 'Route is required')
    .regex(/^\//, 'Route must start with /')
    .trim(),

  containerOptions: z
    .string()
    .optional()
    .refine(
      (value) => {
        if (!value || value.trim() === '') {
          return true;
        }
        try {
          JSON.parse(value);
          return true;
        } catch {
          return false;
        }
      },
      {
        message: 'Container options must be valid JSON',
      }
    ),
});

/**
 * Inferred type from server schema
 */
export type ServerFormData = z.infer<typeof serverSchema>;

/**
 * Test Run Form Validation Schema
 */
export const testRunSchema = z.object({
  benchmarkId: z
    .string()
    .min(1, 'Benchmark selection is required'),

  serverId: z
    .string()
    .min(1, 'Server selection is required'),
});

/**
 * Inferred type from test run schema
 */
export type TestRunFormData = z.infer<typeof testRunSchema>;

/**
 * Helper function to validate JSON string
 */
export function isValidJSON(value: string): boolean {
  if (!value || value.trim() === '') {
    return true;
  }

  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Helper function to validate Docker image name
 */
export function isValidDockerImage(value: string): boolean {
  return DOCKER_IMAGE_REGEX.test(value);
}

/**
 * Helper function to validate route path
 */
export function isValidRoute(value: string): boolean {
  return value.startsWith('/');
}

/**
 * Common error messages for form validation
 */
export const errorMessages = {
  required: 'This field is required',
  invalidEmail: 'Please enter a valid email address',
  invalidUrl: 'Please enter a valid URL',
  invalidJSON: 'Please enter valid JSON',
  invalidDockerImage: 'Please enter a valid Docker image name (e.g., nginx:alpine)',
  invalidRoute: 'Route must start with /',
  minLength: (min: number) => `Must be at least ${min} characters`,
  maxLength: (max: number) => `Must be at most ${max} characters`,
  minValue: (min: number) => `Must be at least ${min}`,
  maxValue: (max: number) => `Must be at most ${max}`,
} as const;
