/**
 * History Index Route
 *
 * Displays historical test runs with filtering and comparison
 */

import { createFileRoute } from '@tanstack/react-router';
import { TestHistoryList } from '@/components/lists/TestHistoryList';
import { useTestRuns } from '@/lib/hooks/useTestRuns';
import { useBenchmarks } from '@/lib/hooks/useBenchmarks';
import { useServers } from '@/lib/hooks/useServers';

export const Route = createFileRoute('/history/')({
  component: HistoryIndexComponent,
});

function HistoryIndexComponent() {
  const { data: testRuns = [], isLoading: testRunsLoading } = useTestRuns({
    status: 'COMPLETED', // Only show completed tests in history
  });
  const { data: benchmarks = [] } = useBenchmarks();
  const { data: servers = [] } = useServers();

  // Filter only completed or failed tests for history
  const historicalTests = testRuns.filter(
    (test) =>
      test.status === 'COMPLETED' || test.status === 'FAILED' || test.status === 'CANCELLED'
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Test History</h1>
          <p className="text-muted-foreground">
            View and compare completed performance test results
          </p>
        </div>

        {/* History List */}
        <TestHistoryList
          testRuns={historicalTests}
          benchmarks={benchmarks}
          servers={servers}
          isLoading={testRunsLoading}
        />
      </div>
    </div>
  );
}
