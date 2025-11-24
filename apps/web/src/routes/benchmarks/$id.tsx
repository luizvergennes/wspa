/**
 * Benchmark Detail/Edit Route
 *
 * Displays benchmark details with option to edit
 */

import { useState } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { BenchmarkCard } from '@/components/cards/BenchmarkCard';
import { BenchmarkForm } from '@/components/forms/BenchmarkForm';
import {
  useBenchmark,
  useUpdateBenchmark,
  useDeleteBenchmark,
} from '@/lib/hooks/useBenchmarks';
import type { BenchmarkFormData } from '@/lib/utils/validators';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/benchmarks/$id')({
  component: BenchmarkDetailComponent,
});

function BenchmarkDetailComponent() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);

  const { data: benchmark, isLoading } = useBenchmark(id);
  const updateBenchmark = useUpdateBenchmark();
  const deleteBenchmark = useDeleteBenchmark();

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleUpdate = async (data: BenchmarkFormData) => {
    await updateBenchmark.mutateAsync({ id, data });
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this benchmark? This cannot be undone.')) {
      return;
    }

    await deleteBenchmark.mutateAsync(id);
    navigate({ to: '/benchmarks' });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-4">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!benchmark) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Benchmark Not Found</h1>
          <p className="text-muted-foreground mb-4">
            The benchmark you're looking for doesn't exist or has been deleted.
          </p>
          <Button onClick={() => navigate({ to: '/benchmarks' })}>
            Back to Benchmarks
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Breadcrumb */}
        <div className="mb-6">
          <button
            onClick={() => navigate({ to: '/benchmarks' })}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to Benchmarks
          </button>
        </div>

        {isEditing ? (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">Edit Benchmark</h1>
              <p className="text-muted-foreground">
                Update the configuration for this benchmark
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Benchmark Configuration</CardTitle>
                <CardDescription>
                  Modify the load testing parameters for your benchmark
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BenchmarkForm
                  initialData={benchmark}
                  onSubmit={handleUpdate}
                  onCancel={handleCancelEdit}
                  isLoading={updateBenchmark.isPending}
                />
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">Benchmark Details</h1>
              <p className="text-muted-foreground">
                View and manage this benchmark configuration
              </p>
            </div>

            <BenchmarkCard
              benchmark={benchmark}
              onEdit={handleEdit}
              onDelete={handleDelete}
              showActions
            />
          </>
        )}
      </div>
    </div>
  );
}
