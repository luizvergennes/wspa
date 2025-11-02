/**
 * Comparison Route
 *
 * Displays side-by-side comparison of selected test runs
 */

import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { ComparisonView } from '@/components/comparison/ComparisonView';
import { compareTestRuns } from '@/lib/api/test-runs';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { z } from 'zod';

// Validate search params
const comparisonSearchSchema = z.object({
  ids: z.string(),
});

export const Route = createFileRoute('/history/compare')({
  validateSearch: comparisonSearchSchema,
  component: ComparisonComponent,
});

function ComparisonComponent() {
  const navigate = useNavigate();
  const { ids } = Route.useSearch();

  // Parse test run IDs from comma-separated string
  const testRunIds = ids.split(',').filter((id) => id.trim());

  // Fetch comparison data
  const {
    data: comparisonData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['test-runs', 'compare', testRunIds],
    queryFn: () => compareTestRuns(testRunIds),
    enabled: testRunIds.length > 0,
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (error || !comparisonData || comparisonData.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Comparison Error</h1>
          <p className="text-muted-foreground mb-4">
            {error
              ? 'Failed to load comparison data'
              : 'No test runs found for comparison'}
          </p>
          <Button onClick={() => navigate({ to: '/history' })}>
            Back to History
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <div className="mb-6">
          <button
            onClick={() => navigate({ to: '/history' })}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to History
          </button>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Test Comparison</h1>
          <p className="text-muted-foreground">
            Comparing {comparisonData.length} test runs side by side
          </p>
        </div>

        {/* Comparison View */}
        <ComparisonView testRuns={comparisonData} />
      </div>
    </div>
  );
}
