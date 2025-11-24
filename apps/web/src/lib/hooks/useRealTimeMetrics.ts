/**
 * useRealTimeMetrics Hook
 *
 * Provides real-time metrics for a single test run:
 * - Conditional 2-second polling when test is active
 * - Elapsed time calculation
 * - Estimated completion time
 * - Auto-stop polling when test completes
 */

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchTestRun } from '../api/test-runs';
import { testRunKeys } from './useTestRuns';
import type { TestRunStatus } from '../types/api';
import { config } from '../../config';

export interface UseRealTimeMetricsParams {
  testRunId: string;
  enabled?: boolean;
}

export interface UseRealTimeMetricsReturn {
  metrics: {
    requestsPerSecond?: number;
    avgResponseTime?: number;
    p95ResponseTime?: number;
    p99ResponseTime?: number;
    successRate?: number;
    errorRate?: number;
    totalRequests?: number;
    failedRequests?: number;
  } | null;
  status: TestRunStatus | null;
  elapsedTime: number;
  isPolling: boolean;
  estimatedCompletion?: string;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Hook for real-time metrics of a single test run
 */
export function useRealTimeMetrics({
  testRunId,
  enabled = true,
}: UseRealTimeMetricsParams): UseRealTimeMetricsReturn {
  const [elapsedTime, setElapsedTime] = useState(0);

  const {
    data: testRun,
    isLoading,
    error,
  } = useQuery({
    queryKey: testRunKeys.detail(testRunId),
    queryFn: () => fetchTestRun(testRunId),
    enabled: enabled && !!testRunId,
    // Poll every 2 seconds if test is active
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!data) return false;

      const isActive = data.status === 'RUNNING' || data.status === 'PENDING';
      console.log(`[useRealTimeMetrics] Test ${testRunId} status: ${data.status}, polling: ${isActive}`);

      return isActive ? config.pollingInterval : false;
    },
    refetchIntervalInBackground: false, // Only poll when tab is active
    staleTime: 0, // Always consider data stale to ensure fresh fetches
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
  });

  // Calculate elapsed time
  useEffect(() => {
    if (!testRun?.startTime) {
      setElapsedTime(0);
      return;
    }

    const calculateElapsed = () => {
      const start = new Date(testRun.startTime!).getTime();
      // Use endTime if test is completed, otherwise use current time
      const end = testRun.endTime ? new Date(testRun.endTime).getTime() : Date.now();
      const elapsed = Math.floor((end - start) / 1000); // Convert to seconds
      setElapsedTime(elapsed);
    };

    // Calculate immediately
    calculateElapsed();

    // Only set up interval if test is still active
    if (testRun.status === 'RUNNING' || testRun.status === 'PENDING') {
      const interval = setInterval(calculateElapsed, 1000);
      return () => clearInterval(interval);
    }
  }, [testRun?.startTime, testRun?.endTime, testRun?.status]);

  // Calculate estimated completion time
  const estimatedCompletion = calculateEstimatedCompletion(
    testRun?.startTime,
    testRun?.status,
    elapsedTime
  );

  // Determine if polling is active
  const isPolling =
    enabled &&
    !!testRun &&
    (testRun.status === 'RUNNING' || testRun.status === 'PENDING');

  return {
    metrics: testRun?.metrics || null,
    status: testRun?.status || null,
    elapsedTime,
    isPolling,
    estimatedCompletion,
    isLoading,
    error: error as Error | null,
  };
}

/**
 * Calculate estimated completion time based on test duration and elapsed time
 */
function calculateEstimatedCompletion(
  startTime?: string,
  status?: TestRunStatus,
  elapsedTime?: number
): string | undefined {
  // Only show estimation for running tests
  if (!startTime || status !== 'RUNNING' || elapsedTime === undefined) {
    return undefined;
  }

  // For now, we don't have access to benchmark config duration here
  // This could be enhanced by passing benchmark duration or fetching it
  // Returning undefined means "unknown completion time"
  return undefined;
}

/**
 * Format elapsed time in human-readable format
 */
export function formatElapsedTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
}

/**
 * Format metrics value with appropriate precision
 */
export function formatMetricValue(value: number | undefined, suffix = ''): string {
  if (value === undefined || value === null) {
    return 'N/A';
  }

  // Round to 2 decimal places
  const formatted = value.toFixed(2);
  return suffix ? `${formatted}${suffix}` : formatted;
}
