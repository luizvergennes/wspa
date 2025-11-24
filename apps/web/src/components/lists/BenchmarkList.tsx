/**
 * BenchmarkList Component
 *
 * Displays all benchmark configurations with:
 * - Search/filter functionality
 * - Click to view details
 * - Edit and delete actions
 * - Loading skeleton
 * - Empty state
 */

import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { BenchmarkConfig } from "@/lib/types/api";
import { formatDuration, formatRelativeTime } from "@/lib/utils/formatters";

/**
 * BenchmarkList Props
 */
interface BenchmarkListProps {
  benchmarks: BenchmarkConfig[];
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

/**
 * Loading Skeleton Component
 */
function BenchmarkListSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardHeader>
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

/**
 * Empty State Component
 */
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-4 rounded-full bg-muted p-6">
        <span className="text-4xl">📊</span>
      </div>
      <h3 className="mb-2 font-semibold text-lg">No benchmarks found</h3>
      <p className="mb-4 text-muted-foreground">
        Create your first benchmark to start testing web servers
      </p>
      <Link to="/benchmarks/create">
        <Button>Create Benchmark</Button>
      </Link>
    </div>
  );
}

/**
 * BenchmarkList Component
 */
export function BenchmarkList({
  benchmarks,
  onSelect,
  onDelete,
  isLoading = false,
}: BenchmarkListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filter benchmarks by search query
  const filteredBenchmarks = benchmarks.filter(
    (benchmark) =>
      benchmark.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      benchmark.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this benchmark? This cannot be undone."
      )
    ) {
      return;
    }

    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return <BenchmarkListSkeleton />;
  }

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <Input
            className="max-w-md"
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search benchmarks by name or description..."
            type="search"
            value={searchQuery}
          />
        </div>
        <Link to="/benchmarks/create">
          <Button>+ Create Benchmark</Button>
        </Link>
      </div>

      {/* Benchmark List */}
      {filteredBenchmarks.length === 0 ? (
        searchQuery ? (
          <div className="py-8 text-center text-muted-foreground">
            No benchmarks match your search query
          </div>
        ) : (
          <EmptyState />
        )
      ) : (
        <div className="space-y-4">
          {filteredBenchmarks.map((benchmark) => (
            <Card
              className="cursor-pointer transition-colors hover:bg-accent"
              key={benchmark.id}
              onClick={() => onSelect(benchmark.id)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle>{benchmark.name}</CardTitle>
                    <CardDescription className="mt-1">
                      {benchmark.description}
                    </CardDescription>
                  </div>
                  <div
                    className="flex gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Link to={`/benchmarks/${benchmark.id}`}>
                      <Button size="sm" variant="outline">
                        Edit
                      </Button>
                    </Link>
                    <Button
                      disabled={deletingId === benchmark.id}
                      onClick={() => handleDelete(benchmark.id)}
                      size="sm"
                      variant="destructive"
                      title="Delete benchmark"
                    >
                      {deletingId === benchmark.id ? "Deleting..." : "Delete"}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4 text-muted-foreground text-sm">
                  <div className="flex items-center gap-1">
                    <span className="font-medium">Type:</span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-medium text-xs ${
                        benchmark.loadProfile.testType === "SIMPLE"
                          ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                          : "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300"
                      }`}
                    >
                      {benchmark.loadProfile.testType}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Duration:</span>{" "}
                    {formatDuration(benchmark.loadProfile.duration)}
                  </div>
                  <div>
                    <span className="font-medium">Concurrency:</span>{" "}
                    {benchmark.loadProfile.concurrency}
                  </div>
                  <div className="ml-auto">
                    <span className="font-medium">Created:</span>{" "}
                    {formatRelativeTime(benchmark.createdAt)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
