// T040: MetricsService - Calculate performance metrics from test results
export type TestResult = {
  success: boolean;
  responseTime: number;
  statusCode?: number;
  error?: string;
};

export type PerformanceMetrics = {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  avgResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  p50ResponseTime: number;
  p95ResponseTime: number;
  p99ResponseTime: number;
  requestsPerSecond: number;
};

export class MetricsService {
  private readonly p50 = 50;
  private readonly p95 = 95;
  private readonly p99 = 99;
  private readonly percent = 100;

  /**
   * Calculate performance metrics from test results
   */
  calculateMetrics(
    results: TestResult[],
    durationSeconds: number
  ): PerformanceMetrics {
    if (results.length === 0) {
      return this.emptyMetrics();
    }

    const totalRequests = results.length;
    const successfulRequests = results.filter((r) => r.success).length;
    const failedRequests = totalRequests - successfulRequests;

    // Extract response times and sort for percentile calculation
    const responseTimes = results
      .map((r) => r.responseTime)
      .sort((a, b) => a - b);

    const avgResponseTime = this.calculateAverage(responseTimes);
    const minResponseTime = Math.min(...responseTimes);
    const maxResponseTime = Math.max(...responseTimes);

    const p50ResponseTime = this.calculatePercentile(responseTimes, this.p50);
    const p95ResponseTime = this.calculatePercentile(responseTimes, this.p95);
    const p99ResponseTime = this.calculatePercentile(responseTimes, this.p99);

    const requestsPerSecond = totalRequests / durationSeconds;

    return {
      totalRequests,
      successfulRequests,
      failedRequests,
      avgResponseTime:
        Math.round(avgResponseTime * this.percent) / this.percent,
      minResponseTime:
        Math.round(minResponseTime * this.percent) / this.percent,
      maxResponseTime:
        Math.round(maxResponseTime * this.percent) / this.percent,
      p50ResponseTime:
        Math.round(p50ResponseTime * this.percent) / this.percent,
      p95ResponseTime:
        Math.round(p95ResponseTime * this.percent) / this.percent,
      p99ResponseTime:
        Math.round(p99ResponseTime * this.percent) / this.percent,
      requestsPerSecond:
        Math.round(requestsPerSecond * this.percent) / this.percent,
    };
  }

  /**
   * Calculate average of an array of numbers
   */
  private calculateAverage(values: number[]): number {
    if (values.length === 0) {
      return 0;
    }
    const sum = values.reduce((acc, val) => acc + val, 0);
    return sum / values.length;
  }

  /**
   * Calculate percentile from sorted array of values
   * @param sortedValues - Array of values sorted in ascending order
   * @param percentile - Percentile to calculate (0-100)
   */
  private calculatePercentile(
    sortedValues: number[],
    percentile: number
  ): number {
    if (sortedValues.length === 0) {
      return 0;
    }

    const index = (percentile / this.percent) * (sortedValues.length - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);

    if (lower === upper) {
      return sortedValues[lower] as number;
    }

    // Linear interpolation between lower and upper values
    const fraction = index - lower;
    return (
      (sortedValues[lower] as number) * (1 - fraction) +
      (sortedValues[upper] as number) * fraction
    );
  }

  /**
   * Return empty metrics (for failed tests or no results)
   */
  private emptyMetrics(): PerformanceMetrics {
    return {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      avgResponseTime: 0,
      minResponseTime: 0,
      maxResponseTime: 0,
      p50ResponseTime: 0,
      p95ResponseTime: 0,
      p99ResponseTime: 0,
      requestsPerSecond: 0,
    };
  }

  /**
   * Merge metrics from multiple test runs (useful for aggregations)
   */
  mergeMetrics(metricsArray: PerformanceMetrics[]): PerformanceMetrics {
    if (metricsArray.length === 0) {
      return this.emptyMetrics();
    }

    const totalRequests = metricsArray.reduce(
      (sum, m) => sum + m.totalRequests,
      0
    );
    const successfulRequests = metricsArray.reduce(
      (sum, m) => sum + m.successfulRequests,
      0
    );
    const failedRequests = metricsArray.reduce(
      (sum, m) => sum + m.failedRequests,
      0
    );

    // Weighted average for response times based on request count
    const avgResponseTime =
      metricsArray.reduce(
        (sum, m) => sum + m.avgResponseTime * m.totalRequests,
        0
      ) / totalRequests;

    const minResponseTime = Math.min(
      ...metricsArray.map((m) => m.minResponseTime)
    );
    const maxResponseTime = Math.max(
      ...metricsArray.map((m) => m.maxResponseTime)
    );

    // For percentiles, we approximate using weighted average (not perfect but reasonable)
    const p50ResponseTime =
      metricsArray.reduce(
        (sum, m) => sum + m.p50ResponseTime * m.totalRequests,
        0
      ) / totalRequests;
    const p95ResponseTime =
      metricsArray.reduce(
        (sum, m) => sum + m.p95ResponseTime * m.totalRequests,
        0
      ) / totalRequests;
    const p99ResponseTime =
      metricsArray.reduce(
        (sum, m) => sum + m.p99ResponseTime * m.totalRequests,
        0
      ) / totalRequests;

    const requestsPerSecond = metricsArray.reduce(
      (sum, m) => sum + m.requestsPerSecond,
      0
    );

    return {
      totalRequests,
      successfulRequests,
      failedRequests,
      avgResponseTime:
        Math.round(avgResponseTime * this.percent) / this.percent,
      minResponseTime:
        Math.round(minResponseTime * this.percent) / this.percent,
      maxResponseTime:
        Math.round(maxResponseTime * this.percent) / this.percent,
      p50ResponseTime:
        Math.round(p50ResponseTime * this.percent) / this.percent,
      p95ResponseTime:
        Math.round(p95ResponseTime * this.percent) / this.percent,
      p99ResponseTime:
        Math.round(p99ResponseTime * this.percent) / this.percent,
      requestsPerSecond:
        Math.round(requestsPerSecond * this.percent) / this.percent,
    };
  }
}

// Singleton instance
export const metricsService = new MetricsService();
