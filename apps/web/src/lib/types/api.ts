/**
 * TypeScript Type Definitions for API Entities
 *
 * Based on data-model.md from specs/002-web-dashboard
 * These types mirror the backend API structure
 */

/**
 * Test Run Status Enum
 */
export type TestRunStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';

/**
 * Test Type Enum
 */
export type TestType = 'SIMPLE' | 'CUSTOM';

/**
 * Load Profile Configuration
 */
export interface LoadProfile {
  duration: number;              // Test duration in seconds (1-3600)
  testType: TestType;            // Test execution mode
  concurrency: number;           // Concurrent connections (1-10000)
  scriptPath?: string;           // Required if testType === 'CUSTOM'
}

/**
 * Benchmark Configuration
 *
 * Represents a reusable load testing profile
 */
export interface BenchmarkConfig {
  id: string;                    // Unique identifier (CUID from API)
  name: string;                  // Unique name (1-100 chars)
  description: string;           // Description (1-500 chars)
  loadProfile: LoadProfile;      // Test configuration
  createdAt: string;             // ISO 8601 timestamp
  updatedAt: string;             // ISO 8601 timestamp
}

/**
 * Benchmark Input (for create/update operations)
 */
export interface BenchmarkInput {
  name: string;
  description: string;
  loadProfile: LoadProfile;
}

/**
 * Container Options
 */
export interface ContainerOptions {
  memory?: string;               // e.g., "512m", "1g"
  cpus?: number;                 // e.g., 0.5, 1, 2
  [key: string]: unknown;        // Additional Docker options
}

/**
 * Server Configuration
 *
 * Represents a web server container configuration for testing
 */
export interface ServerConfig {
  id: string;                    // Unique identifier (CUID from API)
  name: string;                  // Unique name (1-100 chars)
  containerImage: string;        // Docker image (e.g., "nginx:alpine")
  route: string;                 // Test route path (must start with '/')
  containerOptions?: ContainerOptions; // Optional resource constraints
  createdAt: string;             // ISO 8601 timestamp
  updatedAt: string;             // ISO 8601 timestamp
}

/**
 * Server Input (for create/update operations)
 */
export interface ServerInput {
  name: string;
  containerImage: string;
  route: string;
  containerOptions?: ContainerOptions;
}

/**
 * Performance Metrics
 *
 * Performance data collected during test execution
 */
export interface PerformanceMetrics {
  totalRequests: number;         // Total requests sent
  successfulRequests: number;    // HTTP 2xx responses
  failedRequests: number;        // HTTP 4xx/5xx or network errors
  avgResponseTime: number;       // Average latency (ms)
  minResponseTime: number;       // Minimum latency (ms)
  maxResponseTime: number;       // Maximum latency (ms)
  p50ResponseTime: number;       // Median latency (ms)
  p95ResponseTime: number;       // 95th percentile (ms)
  p99ResponseTime: number;       // 99th percentile (ms)
  requestsPerSecond: number;     // Throughput
}

/**
 * Test Run
 *
 * Represents a single execution of a benchmark against a server
 */
export interface TestRun {
  id: string;                    // Unique identifier (CUID from API)
  benchmarkId: string;           // Reference to BenchmarkConfig
  serverId: string;              // Reference to ServerConfig
  status: TestRunStatus;         // Execution state
  containerId?: string;          // Docker container ID (when running)
  startTime: string;             // ISO 8601 timestamp
  endTime?: string;              // ISO 8601 timestamp (when completed)
  metrics?: PerformanceMetrics;  // Results (when completed)
  errorMessage?: string;         // Error details (when failed)
  createdAt: string;             // ISO 8601 timestamp
}

/**
 * Test Run Input (for create operations)
 */
export interface TestRunInput {
  benchmarkId: string;
  serverId: string;
}

/**
 * Computed Metrics (Client-Side Only)
 *
 * Additional metrics calculated on the client
 */
export interface ComputedMetrics extends PerformanceMetrics {
  successRate: number;           // (successfulRequests / totalRequests) * 100
  errorRate: number;             // (failedRequests / totalRequests) * 100
  responseTimeRange: number;     // maxResponseTime - minResponseTime
}

/**
 * Test Run with Computed Properties (Client-Side)
 */
export interface TestRunWithComputed extends TestRun {
  elapsedTime?: number;          // milliseconds since startTime
  estimatedCompletion?: string;  // ISO 8601 (for running tests)
  isActive: boolean;             // status === 'RUNNING' || 'PENDING'
  isComplete: boolean;           // status === 'COMPLETED' || 'FAILED' || 'CANCELLED'
}

/**
 * Histogram Bucket (for Bar Chart)
 */
export interface HistogramBucket {
  bucket: string;                // e.g., "0-50ms", "50-100ms"
  count: number;                 // Number of requests in range
}

/**
 * Percentile Data Point (for Line Chart)
 */
export interface PercentileDataPoint {
  time: number;                  // Seconds since test start
  p50: number;                   // Median at this time
  p95: number;                   // 95th percentile at this time
  p99: number;                   // 99th percentile at this time
}

/**
 * API Error Response
 */
export interface APIError {
  error: string;                 // Error code (e.g., "NOT_FOUND", "VALIDATION_ERROR")
  message: string;               // Human-readable message
  details?: unknown;             // Additional context
}
