/**
 * useBenchmarks Hook
 *
 * Manages benchmark data with TanStack Query:
 * - Automatic caching (5 minute stale time)
 * - Optimistic updates for mutations
 * - Query invalidation on create/update/delete
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchBenchmarks,
  fetchBenchmark,
  createBenchmark,
  updateBenchmark,
  deleteBenchmark,
} from '../api/benchmarks';
import type { BenchmarkConfig, BenchmarkInput } from '../types/api';
import { toastMessages } from '@/components/layout/NotificationToast';
import { getErrorMessage } from '../utils/errors';

/**
 * Query keys for benchmarks
 */
export const benchmarkKeys = {
  all: ['benchmarks'] as const,
  lists: () => [...benchmarkKeys.all, 'list'] as const,
  list: () => [...benchmarkKeys.lists()] as const,
  details: () => [...benchmarkKeys.all, 'detail'] as const,
  detail: (id: string) => [...benchmarkKeys.details(), id] as const,
};

/**
 * Fetch all benchmarks
 */
export function useBenchmarks() {
  return useQuery({
    queryKey: benchmarkKeys.list(),
    queryFn: fetchBenchmarks,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Fetch single benchmark by ID
 */
export function useBenchmark(id: string) {
  return useQuery({
    queryKey: benchmarkKeys.detail(id),
    queryFn: () => fetchBenchmark(id),
    staleTime: 5 * 60 * 1000,
    enabled: !!id, // Only run if ID is provided
  });
}

/**
 * Create benchmark mutation
 */
export function useCreateBenchmark() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBenchmark,
    onSuccess: (newBenchmark) => {
      // Invalidate benchmarks list to refetch
      queryClient.invalidateQueries({ queryKey: benchmarkKeys.list() });

      // Optionally add to cache optimistically
      queryClient.setQueryData<BenchmarkConfig[]>(
        benchmarkKeys.list(),
        (old) => (old ? [...old, newBenchmark] : [newBenchmark])
      );

      // Show success toast
      toastMessages.benchmarkCreated();
    },
    onError: (error: unknown) => {
      toastMessages.benchmarkCreateFailed(getErrorMessage(error));
    },
  });
}

/**
 * Update benchmark mutation
 */
export function useUpdateBenchmark() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<BenchmarkInput> }) =>
      updateBenchmark(id, data),
    onSuccess: (updatedBenchmark) => {
      // Invalidate both list and detail queries
      queryClient.invalidateQueries({ queryKey: benchmarkKeys.list() });
      queryClient.invalidateQueries({
        queryKey: benchmarkKeys.detail(updatedBenchmark.id),
      });

      // Optimistically update the cache
      queryClient.setQueryData<BenchmarkConfig>(
        benchmarkKeys.detail(updatedBenchmark.id),
        updatedBenchmark
      );

      // Show success toast
      toastMessages.benchmarkUpdated();
    },
    onError: (error: unknown) => {
      toastMessages.benchmarkUpdateFailed(getErrorMessage(error));
    },
  });
}

/**
 * Delete benchmark mutation
 */
export function useDeleteBenchmark() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteBenchmark,
    onSuccess: (_, deletedId) => {
      // Invalidate benchmarks list
      queryClient.invalidateQueries({ queryKey: benchmarkKeys.list() });

      // Remove from cache
      queryClient.removeQueries({ queryKey: benchmarkKeys.detail(deletedId) });

      // Optimistically remove from list
      queryClient.setQueryData<BenchmarkConfig[]>(
        benchmarkKeys.list(),
        (old) => old?.filter((b) => b.id !== deletedId)
      );

      // Show success toast
      toastMessages.benchmarkDeleted();
    },
    onError: (error: unknown) => {
      toastMessages.benchmarkDeleteFailed(getErrorMessage(error));
    },
  });
}
