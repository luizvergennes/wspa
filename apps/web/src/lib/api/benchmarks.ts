/**
 * Benchmark API Functions
 *
 * Provides CRUD operations for benchmark configurations:
 * - fetchBenchmarks: Get all benchmarks
 * - fetchBenchmark: Get single benchmark by ID
 * - createBenchmark: Create new benchmark
 * - updateBenchmark: Update existing benchmark
 * - deleteBenchmark: Delete benchmark by ID
 */

import { apiClient } from './client';
import type { BenchmarkConfig, BenchmarkInput } from '../types/api';

/**
 * Fetch all benchmarks
 */
export async function fetchBenchmarks(): Promise<BenchmarkConfig[]> {
  const response = await apiClient.get<{ data: BenchmarkConfig[] }>('/benchmarks');
  return response.data.data;
}

/**
 * Fetch single benchmark by ID
 */
export async function fetchBenchmark(id: string): Promise<BenchmarkConfig> {
  const response = await apiClient.get<{ data: BenchmarkConfig }>(`/benchmarks/${id}`);
  return response.data.data;
}

/**
 * Create new benchmark
 */
export async function createBenchmark(input: BenchmarkInput): Promise<BenchmarkConfig> {
  const response = await apiClient.post<{ data: BenchmarkConfig }>('/benchmarks', input);
  return response.data.data;
}

/**
 * Update existing benchmark
 */
export async function updateBenchmark(
  id: string,
  input: Partial<BenchmarkInput>
): Promise<BenchmarkConfig> {
  const response = await apiClient.put<{ data: BenchmarkConfig }>(`/benchmarks/${id}`, input);
  return response.data.data;
}

/**
 * Delete benchmark by ID
 */
export async function deleteBenchmark(id: string): Promise<void> {
  await apiClient.delete(`/benchmarks/${id}`);
}
