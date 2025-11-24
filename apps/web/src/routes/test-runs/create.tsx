/**
 * Test Run Create Route
 *
 * Form to start a new test run
 */

import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { TestRunForm } from '@/components/forms/TestRunForm';
import type { TestRunFormData } from '@/components/forms/TestRunForm';
import { useCreateTestRun } from '@/lib/hooks/useTestRuns';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export const Route = createFileRoute('/test-runs/create')({
  component: TestRunCreateComponent,
});

function TestRunCreateComponent() {
  const navigate = useNavigate();
  const createTestRun = useCreateTestRun();

  const handleCreate = async (data: TestRunFormData) => {
    const testRun = await createTestRun.mutateAsync(data);
    // Navigate to the test run detail page to watch it execute
    navigate({ to: `/test-runs/${testRun.id}` });
  };

  const handleCancel = () => {
    navigate({ to: '/test-runs' });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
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
          <h1 className="text-3xl font-bold mb-2">Start New Test</h1>
          <p className="text-muted-foreground">
            Select a benchmark configuration and server to begin testing
          </p>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>Test Configuration</CardTitle>
            <CardDescription>
              Choose which benchmark test to run against which server
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TestRunForm
              onSubmit={handleCreate}
              onCancel={handleCancel}
              isLoading={createTestRun.isPending}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
