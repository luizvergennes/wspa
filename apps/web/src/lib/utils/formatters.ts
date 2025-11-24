/**
 * Utility Functions for Formatting Data
 *
 * Provides consistent formatting for:
 * - Response times (milliseconds)
 * - Throughput (requests/second)
 * - Duration (seconds to human-readable)
 * - Dates and times
 * - Percentages
 */

import type { PerformanceMetrics, ComputedMetrics } from '../types/api';

/**
 * Format response time in milliseconds
 *
 * @example
 * formatResponseTime(123.456) // "123.46ms"
 * formatResponseTime(1234.5)  // "1.23s"
 */
export function formatResponseTime(ms: number): string {
  if (ms < 1000) {
    return `${ms.toFixed(2)}ms`;
  }

  return `${(ms / 1000).toFixed(2)}s`;
}

/**
 * Format throughput (requests per second)
 *
 * @example
 * formatThroughput(12.345) // "12.35 req/s"
 * formatThroughput(1234.5) // "1,234.50 req/s"
 */
export function formatThroughput(rps: number): string {
  return `${rps.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} req/s`;
}

/**
 * Format duration in seconds to human-readable format
 *
 * @example
 * formatDuration(30)   // "30s"
 * formatDuration(90)   // "1m 30s"
 * formatDuration(3665) // "1h 1m 5s"
 */
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const parts: string[] = [];

  if (hours > 0) {
    parts.push(`${hours}h`);
  }

  if (minutes > 0) {
    parts.push(`${minutes}m`);
  }

  if (secs > 0 || parts.length === 0) {
    parts.push(`${secs}s`);
  }

  return parts.join(' ');
}

/**
 * Format percentage
 *
 * @example
 * formatPercentage(0.9567) // "95.7%"
 * formatPercentage(1.0)    // "100.0%"
 */
export function formatPercentage(value: number, decimals = 1): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

/**
 * Format timestamp to relative time (e.g., "2 hours ago")
 *
 * @example
 * formatRelativeTime("2025-10-23T10:00:00Z") // "2 hours ago"
 */
export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) {
    return `${seconds} seconds ago`;
  }

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  }

  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

/**
 * Format absolute timestamp to local date/time
 *
 * @example
 * formatAbsoluteTime("2025-10-23T10:00:00Z") // "Oct 23, 2025, 10:00 AM"
 */
export function formatAbsoluteTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Calculate success rate from metrics
 *
 * @example
 * calculateSuccessRate({ totalRequests: 100, successfulRequests: 95 })
 * // 95
 */
export function calculateSuccessRate(
  metrics: Pick<PerformanceMetrics, 'totalRequests' | 'successfulRequests'>
): number {
  if (metrics.totalRequests === 0) {
    return 0;
  }

  return (metrics.successfulRequests / metrics.totalRequests) * 100;
}

/**
 * Calculate error rate from metrics
 *
 * @example
 * calculateErrorRate({ totalRequests: 100, failedRequests: 5 })
 * // 5
 */
export function calculateErrorRate(
  metrics: Pick<PerformanceMetrics, 'totalRequests' | 'failedRequests'>
): number {
  if (metrics.totalRequests === 0) {
    return 0;
  }

  return (metrics.failedRequests / metrics.totalRequests) * 100;
}

/**
 * Format metrics object with computed values
 *
 * @example
 * const metrics = { totalRequests: 100, successfulRequests: 95, ... };
 * const formatted = formatMetrics(metrics);
 * // {
 * //   ...metrics,
 * //   successRate: 95,
 * //   errorRate: 5,
 * //   avgResponseTime: "123.45ms",
 * //   throughput: "10.50 req/s"
 * // }
 */
export function formatMetrics(metrics: PerformanceMetrics): ComputedMetrics & {
  avgResponseTimeFormatted: string;
  throughputFormatted: string;
  successRateFormatted: string;
  errorRateFormatted: string;
} {
  const successRate = calculateSuccessRate(metrics);
  const errorRate = calculateErrorRate(metrics);
  const responseTimeRange = metrics.maxResponseTime - metrics.minResponseTime;

  return {
    ...metrics,
    successRate,
    errorRate,
    responseTimeRange,
    avgResponseTimeFormatted: formatResponseTime(metrics.avgResponseTime),
    throughputFormatted: formatThroughput(metrics.requestsPerSecond),
    successRateFormatted: formatPercentage(successRate / 100),
    errorRateFormatted: formatPercentage(errorRate / 100),
  };
}

/**
 * Format large numbers with commas
 *
 * @example
 * formatNumber(1234567) // "1,234,567"
 */
export function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
}
