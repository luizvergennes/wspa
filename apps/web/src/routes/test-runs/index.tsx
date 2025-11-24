/**
 * Test Runs List Route
 *
 * Displays all test runs with filtering and search
 */

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { TestRunList } from "@/components/lists/TestRunList";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useActiveTestsCount, useTestRuns } from "@/lib/hooks/useTestRuns";

export const Route = createFileRoute("/test-runs/")({
  component: TestRunsIndexComponent,
});

function TestRunsIndexComponent() {
  const navigate = useNavigate();
  const { data: testRuns = [], isLoading } = useTestRuns();
  const activeCount = useActiveTestsCount();

  console.log({ testRuns });
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-2 flex items-center justify-between">
            <h1 className="font-bold text-3xl">Test Runs</h1>
            <Button onClick={() => navigate({ to: "/test-runs/create" })}>
              Start New Test
            </Button>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-muted-foreground">
              View and monitor performance test executions
            </p>
            {activeCount > 0 && (
              <Badge className="flex items-center gap-1" variant="default">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
                </span>
                {activeCount} Active {activeCount === 1 ? "Test" : "Tests"}
              </Badge>
            )}
          </div>
        </div>

        {/* Test Run List */}
        <TestRunList isLoading={isLoading} testRuns={testRuns} />
      </div>
    </div>
  );
}
