/**
 * Benchmark Create Route
 *
 * Form for creating new benchmark configurations
 */

import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { BenchmarkForm } from '@/components/forms/BenchmarkForm';
import { useCreateBenchmark } from '@/lib/hooks/useBenchmarks';
import type { BenchmarkFormData } from '@/lib/utils/validators';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export const Route = createFileRoute('/benchmarks/create')({
  component: BenchmarkCreateComponent,
  head: () => ({
    meta: [
      {
        title: 'Create Benchmark - WSPA',
      },
      {
        name: 'description',
        content: 'Create a new benchmark configuration for web server performance testing',
      },
    ],
  }),
});

function BenchmarkCreateComponent() {
  const navigate = useNavigate();
  const createBenchmark = useCreateBenchmark();

  const handleSubmit = async (data: BenchmarkFormData) => {
    await createBenchmark.mutateAsync(data);
    navigate({ to: '/benchmarks' });
  };

  const handleCancel = () => {
    navigate({ to: '/benchmarks' });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Create Benchmark</h1>
          <p className="text-muted-foreground">
            Define a new benchmark configuration for testing web server performance
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Benchmark Configuration</CardTitle>
            <CardDescription>
              Configure the load testing parameters for your benchmark
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BenchmarkForm
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              isLoading={createBenchmark.isPending}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
