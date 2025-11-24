/**
 * MetricsCard Component
 *
 * Displays real-time performance metrics for a test run:
 * - Request/second throughput
 * - Response time metrics (avg, p95, p99)
 * - Success/error rates
 * - Total request counts
 * - Visual status indicators
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMetricValue } from '@/lib/hooks/useRealTimeMetrics';
import type { TestRun } from '@/lib/types/api';

interface MetricsCardProps {
  testRun: TestRun;
  elapsedTime?: number;
  isPolling?: boolean;
}

export function MetricsCard({ testRun, elapsedTime = 0, isPolling = false }: MetricsCardProps) {
  const metrics = testRun.metrics;
  const hasMetrics = !!metrics;

  // Calculate success rate percentage
  const successRate = metrics?.successRate
    ? (metrics.successRate * 100).toFixed(2)
    : undefined;

  const errorRate = metrics?.errorRate ? (metrics.errorRate * 100).toFixed(2) : undefined;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Performance Metrics</CardTitle>
            <CardDescription>
              {isPolling && (
                <span className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                  </span>
                  Live updates every 2 seconds
                </span>
              )}
              {!isPolling && testRun.status === 'COMPLETED' && 'Final results'}
              {!isPolling && testRun.status === 'PENDING' && 'Waiting to start...'}
            </CardDescription>
          </div>
          {elapsedTime > 0 && (
            <div className="text-right">
              <div className="text-sm font-medium text-muted-foreground">Elapsed Time</div>
              <div className="text-2xl font-bold">{formatElapsedTime(elapsedTime)}</div>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {!hasMetrics && (
          <div className="text-center py-8 text-muted-foreground">
            {testRun.status === 'PENDING' && 'Metrics will appear when test starts'}
            {testRun.status === 'RUNNING' && 'Collecting metrics...'}
            {testRun.status === 'FAILED' && 'Test failed - no metrics available'}
            {testRun.status === 'CANCELLED' && 'Test cancelled - partial metrics may be available'}
          </div>
        )}

        {hasMetrics && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Requests per Second */}
            <MetricItem
              label="Requests/sec"
              value={formatMetricValue(metrics.requestsPerSecond)}
              description="Throughput"
              variant="primary"
            />

            {/* Average Response Time */}
            <MetricItem
              label="Avg Response"
              value={formatMetricValue(metrics.avgResponseTime, 'ms')}
              description="Mean latency"
              variant="default"
            />

            {/* P95 Response Time */}
            <MetricItem
              label="P95 Response"
              value={formatMetricValue(metrics.p95ResponseTime, 'ms')}
              description="95th percentile"
              variant="default"
            />

            {/* P99 Response Time */}
            <MetricItem
              label="P99 Response"
              value={formatMetricValue(metrics.p99ResponseTime, 'ms')}
              description="99th percentile"
              variant="default"
            />

            {/* Success Rate */}
            <MetricItem
              label="Success Rate"
              value={successRate ? `${successRate}%` : 'N/A'}
              description="Successful requests"
              variant={getSuccessRateVariant(metrics.successRate)}
            />

            {/* Error Rate */}
            <MetricItem
              label="Error Rate"
              value={errorRate ? `${errorRate}%` : 'N/A'}
              description="Failed requests"
              variant={getErrorRateVariant(metrics.errorRate)}
            />

            {/* Total Requests */}
            <MetricItem
              label="Total Requests"
              value={metrics.totalRequests?.toString() || 'N/A'}
              description="Completed"
              variant="default"
            />

            {/* Failed Requests */}
            <MetricItem
              label="Failed Requests"
              value={metrics.failedRequests?.toString() || 'N/A'}
              description="Errors"
              variant={metrics.failedRequests && metrics.failedRequests > 0 ? 'destructive' : 'default'}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface MetricItemProps {
  label: string;
  value: string;
  description: string;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'destructive';
}

function MetricItem({ label, value, description, variant = 'default' }: MetricItemProps) {
  const variantClasses = {
    default: 'border-border',
    primary: 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950',
    success: 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950',
    warning: 'border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-950',
    destructive: 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950',
  };

  const textClasses = {
    default: 'text-foreground',
    primary: 'text-blue-900 dark:text-blue-100',
    success: 'text-green-900 dark:text-green-100',
    warning: 'text-yellow-900 dark:text-yellow-100',
    destructive: 'text-red-900 dark:text-red-100',
  };

  return (
    <div className={`border rounded-lg p-4 ${variantClasses[variant]}`}>
      <div className="text-xs font-medium text-muted-foreground mb-1">{label}</div>
      <div className={`text-2xl font-bold mb-1 ${textClasses[variant]}`}>{value}</div>
      <div className="text-xs text-muted-foreground">{description}</div>
    </div>
  );
}

/**
 * Determine variant based on success rate
 */
function getSuccessRateVariant(
  successRate?: number
): 'success' | 'warning' | 'destructive' | 'default' {
  if (successRate === undefined || successRate === null) return 'default';
  if (successRate >= 0.99) return 'success';
  if (successRate >= 0.95) return 'warning';
  return 'destructive';
}

/**
 * Determine variant based on error rate
 */
function getErrorRateVariant(
  errorRate?: number
): 'success' | 'warning' | 'destructive' | 'default' {
  if (errorRate === undefined || errorRate === null) return 'default';
  if (errorRate <= 0.01) return 'success';
  if (errorRate <= 0.05) return 'warning';
  return 'destructive';
}

/**
 * Format elapsed time in human-readable format
 */
function formatElapsedTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
}
