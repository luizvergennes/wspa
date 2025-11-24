/**
 * ComparisonView Component
 *
 * Side-by-side comparison of multiple test runs:
 * - Displays key metrics for each test
 * - Shows percentage differences
 * - Highlights best/worst performers
 * - Color-codes improvements/regressions
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ComparisonData {
  id: string;
  benchmarkName: string;
  serverName: string;
  status: string;
  startTime: string;
  endTime: string | null;
  metrics: {
    requestsPerSecond?: number;
    avgResponseTime?: number;
    p95ResponseTime?: number;
    p99ResponseTime?: number;
    successRate?: number;
    errorRate?: number;
    totalRequests?: number;
    failedRequests?: number;
  } | null;
  errorMessage: string | null;
}

interface ComparisonViewProps {
  testRuns: ComparisonData[];
}

/**
 * Calculate percentage difference between two values
 * Positive = improvement (higher is better for throughput, lower is better for response time)
 */
function calculatePercentageDiff(value: number, baseline: number, lowerIsBetter = false): number {
  const diff = ((value - baseline) / baseline) * 100;
  return lowerIsBetter ? -diff : diff; // Invert for metrics where lower is better
}

/**
 * Get color class based on percentage difference
 */
function getDiffColor(diff: number): string {
  if (Math.abs(diff) < 5) return 'text-muted-foreground'; // Negligible
  if (diff > 0) return 'text-green-600 dark:text-green-400'; // Better
  return 'text-red-600 dark:text-red-400'; // Worse
}

export function ComparisonView({ testRuns }: ComparisonViewProps) {
  if (testRuns.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center text-muted-foreground">
            No test runs to compare
          </div>
        </CardContent>
      </Card>
    );
  }

  // Use first test as baseline
  const baseline = testRuns[0];
  const comparisons = testRuns.slice(1);

  return (
    <div className="space-y-6">
      {/* Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Test Comparison</CardTitle>
          <CardDescription>
            Comparing {testRuns.length} test runs • Baseline: {baseline.serverName}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {testRuns.map((run, index) => (
              <div key={run.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant={index === 0 ? 'default' : 'outline'}>
                    {index === 0 ? 'Baseline' : `Test ${index + 1}`}
                  </Badge>
                  <StatusBadge status={run.status} />
                </div>
                <div className="text-sm font-medium mb-1">{run.serverName}</div>
                <div className="text-xs text-muted-foreground">{run.benchmarkName}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Metrics Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Metrics</CardTitle>
          <CardDescription>
            Side-by-side comparison with percentage differences from baseline
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium">Metric</th>
                  <th className="text-right py-3 px-4 font-medium">
                    Baseline<br />
                    <span className="text-xs font-normal text-muted-foreground">
                      {baseline.serverName}
                    </span>
                  </th>
                  {comparisons.map((run, index) => (
                    <th key={run.id} className="text-right py-3 px-4 font-medium">
                      Test {index + 2}<br />
                      <span className="text-xs font-normal text-muted-foreground">
                        {run.serverName}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Requests per Second */}
                <MetricRow
                  label="Requests/sec"
                  baseline={baseline.metrics?.requestsPerSecond}
                  comparisons={comparisons.map((r) => r.metrics?.requestsPerSecond)}
                  lowerIsBetter={false}
                />

                {/* Average Response Time */}
                <MetricRow
                  label="Avg Response Time (ms)"
                  baseline={baseline.metrics?.avgResponseTime}
                  comparisons={comparisons.map((r) => r.metrics?.avgResponseTime)}
                  lowerIsBetter={true}
                />

                {/* P95 Response Time */}
                <MetricRow
                  label="P95 Response Time (ms)"
                  baseline={baseline.metrics?.p95ResponseTime}
                  comparisons={comparisons.map((r) => r.metrics?.p95ResponseTime)}
                  lowerIsBetter={true}
                />

                {/* P99 Response Time */}
                <MetricRow
                  label="P99 Response Time (ms)"
                  baseline={baseline.metrics?.p99ResponseTime}
                  comparisons={comparisons.map((r) => r.metrics?.p99ResponseTime)}
                  lowerIsBetter={true}
                />

                {/* Success Rate */}
                <MetricRow
                  label="Success Rate (%)"
                  baseline={baseline.metrics?.successRate ? baseline.metrics.successRate * 100 : undefined}
                  comparisons={comparisons.map((r) =>
                    r.metrics?.successRate ? r.metrics.successRate * 100 : undefined
                  )}
                  lowerIsBetter={false}
                  decimals={2}
                />

                {/* Total Requests */}
                <MetricRow
                  label="Total Requests"
                  baseline={baseline.metrics?.totalRequests}
                  comparisons={comparisons.map((r) => r.metrics?.totalRequests)}
                  lowerIsBetter={false}
                  decimals={0}
                  showDiff={false}
                />
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-24 text-muted-foreground">Benchmark:</span>
              <span className="font-medium">{baseline.benchmarkName}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-24 text-muted-foreground">Servers:</span>
              <span>{testRuns.map((r) => r.serverName).join(', ')}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-24 text-muted-foreground">Tests:</span>
              <span>{testRuns.length} test runs compared</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface MetricRowProps {
  label: string;
  baseline?: number;
  comparisons: (number | undefined)[];
  lowerIsBetter?: boolean;
  decimals?: number;
  showDiff?: boolean;
}

function MetricRow({
  label,
  baseline,
  comparisons,
  lowerIsBetter = false,
  decimals = 2,
  showDiff = true,
}: MetricRowProps) {
  return (
    <tr className="border-b">
      <td className="py-3 px-4 text-sm text-muted-foreground">{label}</td>
      <td className="py-3 px-4 text-right font-medium">
        {baseline !== undefined ? baseline.toFixed(decimals) : 'N/A'}
      </td>
      {comparisons.map((value, index) => {
        const diff =
          value !== undefined && baseline !== undefined
            ? calculatePercentageDiff(value, baseline, lowerIsBetter)
            : null;

        return (
          <td key={index} className="py-3 px-4 text-right">
            <div className="font-medium">{value !== undefined ? value.toFixed(decimals) : 'N/A'}</div>
            {showDiff && diff !== null && (
              <div className={`text-xs ${getDiffColor(diff)}`}>
                {diff > 0 ? '+' : ''}
                {diff.toFixed(1)}%
              </div>
            )}
          </td>
        );
      })}
    </tr>
  );
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    COMPLETED: 'default',
    FAILED: 'destructive',
    CANCELLED: 'secondary',
    RUNNING: 'outline',
    PENDING: 'outline',
  };

  return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
}
