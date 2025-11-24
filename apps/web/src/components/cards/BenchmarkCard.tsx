/**
 * BenchmarkCard Component
 *
 * Displays detailed benchmark configuration information with:
 * - All benchmark properties in a readable format
 * - Edit mode toggle
 * - Visual distinction between SIMPLE and CUSTOM test types
 */

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDuration, formatAbsoluteTime } from '@/lib/utils/formatters';
import type { BenchmarkConfig } from '@/lib/types/api';

/**
 * BenchmarkCard Props
 */
interface BenchmarkCardProps {
  benchmark: BenchmarkConfig;
  onEdit?: () => void;
  onDelete?: () => void;
  showActions?: boolean;
}

/**
 * BenchmarkCard Component
 */
export function BenchmarkCard({
  benchmark,
  onEdit,
  onDelete,
  showActions = true,
}: BenchmarkCardProps) {
  const { loadProfile } = benchmark;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-2xl">{benchmark.name}</CardTitle>
            <CardDescription className="mt-2">
              {benchmark.description}
            </CardDescription>
          </div>
          {showActions && (
            <div className="flex gap-2">
              {onEdit && (
                <Button variant="outline" onClick={onEdit}>
                  Edit
                </Button>
              )}
              {onDelete && (
                <Button variant="destructive" onClick={onDelete}>
                  Delete
                </Button>
              )}
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Load Profile Section */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Load Profile</h3>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Test Type */}
            <div>
              <dt className="text-sm font-medium text-muted-foreground">Test Type</dt>
              <dd className="mt-1">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${
                    loadProfile.testType === 'SIMPLE'
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                      : 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300'
                  }`}
                >
                  {loadProfile.testType === 'SIMPLE'
                    ? '⚡ Simple HTTP Stress Test'
                    : '🎭 Custom Playwright Script'}
                </span>
              </dd>
            </div>

            {/* Duration */}
            <div>
              <dt className="text-sm font-medium text-muted-foreground">Duration</dt>
              <dd className="mt-1 text-lg font-semibold">
                {formatDuration(loadProfile.duration)}
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  ({loadProfile.duration} seconds)
                </span>
              </dd>
            </div>

            {/* Concurrency */}
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Concurrent Connections
              </dt>
              <dd className="mt-1 text-lg font-semibold">
                {loadProfile.concurrency.toLocaleString()}
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  connections
                </span>
              </dd>
            </div>

            {/* Script Path (if CUSTOM) */}
            {loadProfile.testType === 'CUSTOM' && loadProfile.scriptPath && (
              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-muted-foreground">Script Path</dt>
                <dd className="mt-1 font-mono text-sm bg-muted px-3 py-2 rounded">
                  {loadProfile.scriptPath}
                </dd>
              </div>
            )}
          </dl>
        </div>

        {/* Metadata Section */}
        <div className="border-t pt-4">
          <h3 className="text-lg font-semibold mb-3">Metadata</h3>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-muted-foreground">Benchmark ID</dt>
              <dd className="mt-1 font-mono text-sm">{benchmark.id}</dd>
            </div>

            <div>
              <dt className="text-sm font-medium text-muted-foreground">Created</dt>
              <dd className="mt-1 text-sm">{formatAbsoluteTime(benchmark.createdAt)}</dd>
            </div>

            {benchmark.updatedAt !== benchmark.createdAt && (
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Last Updated
                </dt>
                <dd className="mt-1 text-sm">
                  {formatAbsoluteTime(benchmark.updatedAt)}
                </dd>
              </div>
            )}
          </dl>
        </div>

        {/* Estimated Metrics Section */}
        <div className="border-t pt-4">
          <h3 className="text-lg font-semibold mb-3">Estimated Test Metrics</h3>
          <div className="rounded-lg bg-muted p-4">
            <p className="text-sm text-muted-foreground mb-2">
              With {loadProfile.concurrency} concurrent connections running for{' '}
              {formatDuration(loadProfile.duration)}, this test will:
            </p>
            <ul className="text-sm space-y-1 ml-4 list-disc">
              <li>
                Generate approximately{' '}
                <span className="font-semibold">
                  {(loadProfile.concurrency * loadProfile.duration).toLocaleString()}
                </span>{' '}
                total requests (assuming 1 request/second/connection)
              </li>
              <li>
                Maintain a sustained load of{' '}
                <span className="font-semibold">{loadProfile.concurrency} req/s</span>
              </li>
              <li>
                Measure response times, throughput, and error rates across all requests
              </li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
