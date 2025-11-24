/**
 * useTestRuns Hook
 *
 * Manages test run data with TanStack Query:
 * - Filtering by status, benchmark, server
 * - Real-time polling for active tests
 * - Optimistic updates for mutations
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toastMessages } from "@/components/layout/NotificationToast";
import { config } from "../../config";
import {
  cancelTestRun,
  createTestRun,
  fetchTestRun,
  fetchTestRuns,
} from "../api/test-runs";
import type { TestRun, TestRunStatus } from "../types/api";
import { getErrorMessage } from "../utils/errors";

/**
 * Query keys for test runs
 */
export const testRunKeys = {
  all: ["test-runs"] as const,
  lists: () => [...testRunKeys.all, "list"] as const,
  list: (filters?: {
    status?: TestRunStatus;
    benchmarkId?: string;
    serverId?: string;
  }) => [...testRunKeys.lists(), filters] as const,
  details: () => [...testRunKeys.all, "detail"] as const,
  detail: (id: string) => [...testRunKeys.details(), id] as const,
  metrics: (id: string) => [...testRunKeys.all, "metrics", id] as const,
};

/**
 * Fetch test runs with optional filtering
 */
export function useTestRuns(params?: {
  status?: TestRunStatus;
  benchmarkId?: string;
  serverId?: string;
}) {
  return useQuery({
    queryKey: testRunKeys.list(params),
    queryFn: () => fetchTestRuns(params),
    // Poll every 2 seconds if filtering for active tests
    refetchInterval: (query) => {
      const data = query.state.data;
      const hasActiveTests = data?.some(
        (test) => test.status === "RUNNING" || test.status === "PENDING"
      );

      console.log(`[useTestRuns] Active tests: ${hasActiveTests ? 'yes' : 'no'}, polling: ${hasActiveTests}`);

      return hasActiveTests ? config.pollingInterval : false;
    },
    refetchIntervalInBackground: false, // Only poll when tab is active
    staleTime: 0, // Always fetch fresh data
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
  });
}

/**
 * Fetch single test run by ID
 */
export function useTestRun(id: string) {
  return useQuery({
    queryKey: testRunKeys.detail(id),
    queryFn: () => fetchTestRun(id),
    // Poll every 2 seconds if test is active
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!data) return false;

      const isActive = data.status === "RUNNING" || data.status === "PENDING";
      console.log(`[useTestRun] Test ${id} status: ${data.status}, polling: ${isActive}`);

      return isActive ? config.pollingInterval : false;
    },
    refetchIntervalInBackground: false, // Only poll when tab is active
    staleTime: 0, // Always fetch fresh data
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
    enabled: !!id,
  });
}

/**
 * Create test run mutation
 */
export function useCreateTestRun() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTestRun,
    onSuccess: (newTestRun) => {
      // Invalidate all test run lists
      queryClient.invalidateQueries({ queryKey: testRunKeys.lists() });

      // Add to cache optimistically
      queryClient.setQueryData<TestRun[]>(testRunKeys.list(), (old) =>
        old ? [newTestRun, ...old] : [newTestRun]
      );

      // Show success toast
      toastMessages.testRunStarted();
    },
    onError: (error: unknown) => {
      toastMessages.testRunStartFailed(getErrorMessage(error));
    },
  });
}

/**
 * Cancel test run mutation
 */
export function useCancelTestRun() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelTestRun,
    onSuccess: (_, cancelledId) => {
      // Invalidate all test run queries
      queryClient.invalidateQueries({ queryKey: testRunKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: testRunKeys.detail(cancelledId),
      });

      // Show success toast
      toastMessages.testRunCancelled();
    },
    onError: (error: unknown) => {
      toastMessages.testRunCancelFailed(getErrorMessage(error));
    },
  });
}

/**
 * Get count of active tests (RUNNING or PENDING)
 */
export function useActiveTestsCount() {
  const { data: tests = [] } = useTestRuns();

  return tests.filter(
    (test) => test.status === "RUNNING" || test.status === "PENDING"
  ).length;
}
