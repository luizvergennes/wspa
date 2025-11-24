/**
 * Test Run Detail Route
 *
 * Displays test run details with real-time metrics polling
 */

import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { TestRunCard } from '@/components/cards/TestRunCard';
import { MetricsCard } from '@/components/cards/MetricsCard';
import { ResponseTimeChart } from '@/components/charts/ResponseTimeChart';
import { PercentilesChart } from '@/components/charts/PercentilesChart';
import { useRealTimeMetrics } from '@/lib/hooks/useRealTimeMetrics';
import { useCancelTestRun, useTestRun } from '@/lib/hooks/useTestRuns';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/test-runs/$id')({
  component: TestRunDetailComponent,
});

function TestRunDetailComponent() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const cancelTestRun = useCancelTestRun();

  const {
    metrics,
    status,
    elapsedTime,
    isPolling,
    isLoading,
    error,
  } = useRealTimeMetrics({
    testRunId: id,
    enabled: true,
  });

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this test? This action cannot be undone.')) {
      return;
    }

    await cancelTestRun.mutateAsync(id);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-4">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Test Run Not Found</h1>
          <p className="text-muted-foreground mb-4">
            The test run you're looking for doesn't exist or has been deleted.
          </p>
          <Button onClick={() => navigate({ to: '/test-runs' })}>
            Back to Test Runs
          </Button>
        </div>
      </div>
    );
  }

  // We need the full test run object for TestRunCard and MetricsCard
  // The useRealTimeMetrics hook uses useTestRun internally, but we need to construct
  // a test run object from the available data
  // For now, we'll need to also call useTestRun to get the full object
  // Let me fix this by using useTestRun directly

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <div className="mb-6">
          <button
            onClick={() => navigate({ to: '/test-runs' })}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to Test Runs
          </button>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Test Run Details</h1>
          <p className="text-muted-foreground">
            {isPolling && 'Real-time metrics updating every 2 seconds'}
            {!isPolling && status === 'COMPLETED' && 'Test completed successfully'}
            {!isPolling && status === 'FAILED' && 'Test failed'}
            {!isPolling && status === 'CANCELLED' && 'Test was cancelled'}
            {!isPolling && status === 'PENDING' && 'Test is pending execution'}
          </p>
        </div>

        <TestRunDetailContent
          testRunId={id}
          onCancel={handleCancel}
          isCancelling={cancelTestRun.isPending}
        />
      </div>
    </div>
  );
}

interface TestRunDetailContentProps {
  testRunId: string;
  onCancel: () => void;
  isCancelling: boolean;
}

function TestRunDetailContent({ testRunId, onCancel, isCancelling }: TestRunDetailContentProps) {
  const {
    metrics,
    status,
    elapsedTime,
    isPolling,
    isLoading,
  } = useRealTimeMetrics({
    testRunId,
    enabled: true,
  });

  // Get the full test run object
  const { data: testRun } = useTestRun(testRunId);

  if (isLoading || !testRun) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Metrics Card - Shows real-time performance data */}
      <MetricsCard testRun={testRun} elapsedTime={elapsedTime} isPolling={isPolling} />

      {/* Charts - Only show if test has completed with metrics */}
      {(status === 'COMPLETED' || status === 'FAILED') && metrics && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ResponseTimeChart data={metrics} />
            <PercentilesChart data={metrics} />
          </div>
        </>
      )}

      {/* Test Run Card - Shows configuration and status */}
      <TestRunCard
        testRun={testRun}
        onCancel={onCancel}
        showActions
        isCancelling={isCancelling}
      />
    </div>
  );
}
