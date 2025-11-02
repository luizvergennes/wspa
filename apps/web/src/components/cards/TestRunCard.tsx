/**
 * TestRunCard Component
 *
 * Displays detailed information about a test run:
 * - Status and metadata
 * - Benchmark and server configurations
 * - Timestamps and duration
 * - Error information if failed
 * - Action buttons (cancel, view details)
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TestRunStatusBadge } from '@/components/lists/TestRunList';
import type { TestRun } from '@/lib/types/api';
import { useBenchmark } from '@/lib/hooks/useBenchmarks';
import { useServer } from '@/lib/hooks/useServers';
import { Skeleton } from '@/components/ui/skeleton';

interface TestRunCardProps {
  testRun: TestRun;
  onCancel?: () => void;
  showActions?: boolean;
  isCancelling?: boolean;
}

export function TestRunCard({
  testRun,
  onCancel,
  showActions = false,
  isCancelling = false,
}: TestRunCardProps) {
  const { data: benchmark, isLoading: benchmarkLoading } = useBenchmark(testRun.benchmarkId);
  const { data: server, isLoading: serverLoading } = useServer(testRun.serverId);

  const canCancel = testRun.status === 'RUNNING' || testRun.status === 'PENDING';
  const isActive = canCancel;

  // Calculate duration if applicable
  const duration = calculateDuration(testRun.startTime, testRun.endTime);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TestRunStatusBadge status={testRun.status} />
              <span className="font-mono text-lg">{testRun.id}</span>
            </CardTitle>
            <CardDescription>
              Created: {new Date(testRun.createdAt).toLocaleString()}
            </CardDescription>
          </div>
          {showActions && canCancel && onCancel && (
            <Button
              variant="destructive"
              size="sm"
              onClick={onCancel}
              disabled={isCancelling}
            >
              {isCancelling ? 'Cancelling...' : 'Cancel Test'}
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Benchmark Configuration */}
        <div>
          <h3 className="text-sm font-medium mb-2">Benchmark Configuration</h3>
          {benchmarkLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : benchmark ? (
            <div className="border rounded-lg p-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name:</span>
                <span className="font-medium">{benchmark.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Type:</span>
                <span className="font-medium">
                  {benchmark.testType === 'SIMPLE' ? 'Simple Test' : 'Custom Script'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Requests:</span>
                <span className="font-medium">{benchmark.requests}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Concurrency:</span>
                <span className="font-medium">{benchmark.concurrency}</span>
              </div>
              {benchmark.testType === 'CUSTOM' && benchmark.scriptPath && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Script:</span>
                  <span className="font-medium font-mono text-xs">{benchmark.scriptPath}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">Benchmark not found</div>
          )}
        </div>

        {/* Server Configuration */}
        <div>
          <h3 className="text-sm font-medium mb-2">Server Configuration</h3>
          {serverLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : server ? (
            <div className="border rounded-lg p-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name:</span>
                <span className="font-medium">{server.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Container Image:</span>
                <span className="font-medium font-mono text-xs">{server.containerImage}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Route:</span>
                <span className="font-medium font-mono">{server.route}</span>
              </div>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">Server not found</div>
          )}
        </div>

        {/* Execution Timeline */}
        <div>
          <h3 className="text-sm font-medium mb-2">Execution Timeline</h3>
          <div className="border rounded-lg p-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Created:</span>
              <span>{new Date(testRun.createdAt).toLocaleString()}</span>
            </div>
            {testRun.startTime && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Started:</span>
                <span>{new Date(testRun.startTime).toLocaleString()}</span>
              </div>
            )}
            {testRun.endTime && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ended:</span>
                <span>{new Date(testRun.endTime).toLocaleString()}</span>
              </div>
            )}
            {duration && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Duration:</span>
                <span className="font-medium">{duration}</span>
              </div>
            )}
            {isActive && (
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
                </span>
                <span className="text-sm font-medium">Test in progress...</span>
              </div>
            )}
          </div>
        </div>

        {/* Error Information */}
        {testRun.status === 'FAILED' && testRun.errorMessage && (
          <div>
            <h3 className="text-sm font-medium mb-2 text-destructive">Error Details</h3>
            <div className="border border-destructive rounded-lg p-3 bg-destructive/5">
              <pre className="text-xs text-destructive whitespace-pre-wrap font-mono">
                {testRun.errorMessage}
              </pre>
            </div>
          </div>
        )}

        {/* Metadata */}
        <div>
          <h3 className="text-sm font-medium mb-2">Metadata</h3>
          <div className="border rounded-lg p-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Test Run ID:</span>
              <span className="font-mono text-xs">{testRun.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Benchmark ID:</span>
              <span className="font-mono text-xs">{testRun.benchmarkId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Server ID:</span>
              <span className="font-mono text-xs">{testRun.serverId}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Calculate duration between start and end times
 */
function calculateDuration(startTime?: string, endTime?: string): string | null {
  if (!startTime) return null;

  const start = new Date(startTime).getTime();
  const end = endTime ? new Date(endTime).getTime() : Date.now();
  const durationMs = end - start;

  const seconds = Math.floor(durationMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
}
