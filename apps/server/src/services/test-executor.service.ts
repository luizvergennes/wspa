// T041-T042: TestExecutorService - Execute Simple and Custom load tests

import { existsSync } from "node:fs";
import type { TestResult } from "./metrics.service";

export type TestConfig = {
  url: string;
  duration: number; // seconds
  concurrency: number;
  testType: "SIMPLE" | "CUSTOM";
  scriptPath?: string;
};

export class TestExecutorService {
  /**
   * Execute a load test based on configuration
   * T069: Enforces timeout at 2x configured duration
   */
  async executeTest(config: TestConfig): Promise<TestResult[]> {
    const maxDuration = config.duration * 2 * 1000; // 2x duration in milliseconds

    // Create timeout promise that rejects after maxDuration
    const timeoutPromise = new Promise<TestResult[]>((_, reject) => {
      setTimeout(() => {
        reject(
          new Error(
            `Test execution timed out after ${maxDuration / 1000}s (2x configured duration)`
          )
        );
      }, maxDuration);
    });

    // Race between test execution and timeout
    const testPromise =
      config.testType === "SIMPLE"
        ? this.executeSimpleTest(config)
        : config.testType === "CUSTOM"
          ? this.executeCustomTest(config)
          : Promise.reject(new Error(`Unknown test type: ${config.testType}`));

    if (config.testType === "CUSTOM" && !config.scriptPath) {
      throw new Error("scriptPath is required for CUSTOM test type");
    }

    return Promise.race([testPromise, timeoutPromise]);
  }

  /**
   * T041: Execute simple load test using Bun fetch
   */
  private async executeSimpleTest(config: TestConfig): Promise<TestResult[]> {
    const results: TestResult[] = [];
    const startTime = Date.now();
    const ms = 1000;
    const endTime = startTime + config.duration * ms;

    // biome-ignore lint: Logging is fine here.
    console.log(
      `Starting simple load test: ${config.url} with ${config.concurrency} concurrent requests for ${config.duration}s`
    );

    while (Date.now() < endTime) {
      const promises: Promise<TestResult>[] = [];

      // Execute concurrent requests
      for (let i = 0; i < config.concurrency; i++) {
        promises.push(this.executeSimpleRequest(config.url));
      }

      const batchResults = await Promise.all(promises);
      results.push(...batchResults);

      // Small delay between batches to avoid overwhelming the server
      await new Promise((resolve) => setTimeout(resolve, ms));
    }

    // biome-ignore lint: Logging is fine here.
    console.log(
      `Simple load test completed: ${results.length} requests in ${config.duration}s`
    );
    return results;
  }

  /**
   * Execute a single HTTP request and measure response time
   */
  private async executeSimpleRequest(url: string): Promise<TestResult> {
    const startTime = performance.now();
    const timeout = 10_000; // 10 second timeout

    try {
      const response = await fetch(url, {
        method: "GET",
        signal: AbortSignal.timeout(timeout),
      });

      const responseTime = performance.now() - startTime;

      return {
        success: response.ok,
        responseTime,
        statusCode: response.status,
      };
    } catch (error: unknown) {
      const responseTime = performance.now() - startTime;

      return {
        success: false,
        responseTime,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /**
   * T042: Execute custom Playwright test
   */
  private async executeCustomTest(config: TestConfig): Promise<TestResult[]> {
    if (!config.scriptPath) {
      throw new Error("scriptPath is required for custom test");
    }

    // Verify script exists
    if (!existsSync(config.scriptPath)) {
      throw new Error(`Custom test script not found: ${config.scriptPath}`);
    }

    // biome-ignore lint: Logging is fine here.
    console.log(
      `Starting custom Playwright test: ${config.scriptPath} against ${config.url}`
    );

    try {
      // Dynamically import the custom script
      const scriptModule = await import(config.scriptPath);

      // Expect the script to export a runTest function
      if (typeof scriptModule.runTest !== "function") {
        throw new Error('Custom test script must export a "runTest" function');
      }

      // Execute the custom test
      const results = await scriptModule.runTest(
        config.url,
        config.concurrency,
        config.duration
      );

      // Validate results format
      if (!Array.isArray(results)) {
        throw new Error("Custom test must return an array of results");
      }

      // Ensure each result has the expected structure
      const validatedResults: TestResult[] = results.map(
        (r: {
          success: boolean;
          responseTime: number;
          statusCode: number;
          error?: string;
        }) => ({
          success: Boolean(r.success),
          responseTime: Number(r.responseTime) || 0,
          statusCode: r.statusCode,
          error: r.error,
        })
      );

      // biome-ignore lint: Logging is fine here.
      console.log(
        `Custom test completed: ${validatedResults.length} results collected`
      );
      return validatedResults;
    } catch (error: unknown) {
      // biome-ignore lint: Error logging is fine here.
      console.error("Error executing custom test:", error);
      throw new Error(
        `Custom test execution failed: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Validate test results for basic sanity checks
   */
  validateResults(results: TestResult[]): {
    valid: boolean;
    error?: string;
  } {
    if (results.length === 0) {
      return {
        valid: false,
        error: "No test results collected",
      };
    }

    // Check if all results have required fields
    for (const result of results) {
      if (typeof result.success !== "boolean") {
        return {
          valid: false,
          error: "Invalid result: missing or invalid 'success' field",
        };
      }

      if (typeof result.responseTime !== "number") {
        return {
          valid: false,
          error: "Invalid result: missing or invalid 'responseTime' field",
        };
      }
    }

    return { valid: true };
  }
}

// Singleton instance
export const testExecutorService = new TestExecutorService();
