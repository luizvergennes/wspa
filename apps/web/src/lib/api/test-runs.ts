/**
 * Test Run API Functions
 *
 * Provides operations for test run management:
 * - fetchTestRuns: Get all test runs (with optional filters)
 * - fetchTestRun: Get single test run by ID
 * - createTestRun: Start new test run
 * - cancelTestRun: Cancel running test
 */

import { apiClient } from './client';
import type { TestRun, TestRunInput, TestRunStatus } from '../types/api';

/**
 * Fetch test runs with optional filtering
 */
export async function fetchTestRuns(params?: {
  status?: TestRunStatus;
  benchmarkId?: string;
  serverId?: string;
}): Promise<TestRun[]> {
  const response = await apiClient.get<{ data: TestRun[] }>('/test-runs', {
    params,
  });
  return response.data.data;
}

/**
 * Fetch single test run by ID
 */
export async function fetchTestRun(id: string): Promise<TestRun> {
  const response = await apiClient.get<{ data: TestRun }>(`/test-runs/${id}`);
  return response.data.data;
}

/**
 * Create new test run (start test)
 */
export async function createTestRun(input: TestRunInput): Promise<TestRun> {
  const response = await apiClient.post<{ data: TestRun }>('/test-runs', input);
  return response.data.data;
}

/**
 * Cancel running test
 */
export async function cancelTestRun(id: string): Promise<void> {
  await apiClient.post(`/test-runs/${id}/cancel`);
}

/**
 * Compare multiple test runs
 */
export async function compareTestRuns(testRunIds: string[]): Promise<Array<{
  id: string;
  benchmarkName: string;
  serverName: string;
  status: string;
  startTime: string;
  endTime: string | null;
  metrics: any;
  errorMessage: string | null;
}>> {
  const response = await apiClient.get<{ data: Array<any> }>('/test-runs/compare', {
    params: {
      testRunIds: testRunIds.join(','),
    },
  });
  return response.data.data;
}
