/**
 * Benchmarks Index Route
 *
 * Displays list of all benchmarks with:
 * - Search and filter functionality
 * - Create, edit, delete actions
 * - Navigation to benchmark details
 */

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BenchmarkList } from "@/components/lists/BenchmarkList";
import { useBenchmarks, useDeleteBenchmark } from "@/lib/hooks/useBenchmarks";

export const Route = createFileRoute("/benchmarks/")({
  component: BenchmarksIndexComponent,
  head: () => ({
    meta: [
      {
        title: "Benchmarks - WSPA",
      },
      {
        name: "description",
        content:
          "Manage benchmark configurations for web server performance testing",
      },
    ],
  }),
});

function BenchmarksIndexComponent() {
  const navigate = useNavigate();
  const { data: benchmarks = [], isLoading } = useBenchmarks();
  const deleteBenchmark = useDeleteBenchmark();

  const handleSelect = (id: string) => {
    navigate({ to: `/benchmarks/${id}` });
  };

  const handleDelete = async (id: string) => {
    await deleteBenchmark.mutateAsync(id);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="mb-2 font-bold text-3xl">Benchmarks</h1>
        <p className="text-muted-foreground">
          Create and manage reusable benchmark configurations for testing web
          servers
        </p>
      </div>

      <BenchmarkList
        benchmarks={benchmarks}
        isLoading={isLoading}
        onDelete={handleDelete}
        onSelect={handleSelect}
      />
    </div>
  );
}
