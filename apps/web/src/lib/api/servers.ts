/**
 * Server API Functions
 *
 * Provides CRUD operations for server configurations:
 * - fetchServers: Get all servers
 * - fetchServer: Get single server by ID
 * - createServer: Create new server
 * - updateServer: Update existing server
 * - deleteServer: Delete server by ID
 */

import { apiClient } from './client';
import type { ServerConfig, ServerInput } from '../types/api';

/**
 * Fetch all servers
 */
export async function fetchServers(): Promise<ServerConfig[]> {
  const response = await apiClient.get<{ data: ServerConfig[] }>('/servers');
  return response.data.data;
}

/**
 * Fetch single server by ID
 */
export async function fetchServer(id: string): Promise<ServerConfig> {
  const response = await apiClient.get<{ data: ServerConfig }>(`/servers/${id}`);
  return response.data.data;
}

/**
 * Create new server
 */
export async function createServer(input: ServerInput): Promise<ServerConfig> {
  const response = await apiClient.post<{ data: ServerConfig }>('/servers', input);
  return response.data.data;
}

/**
 * Update existing server
 */
export async function updateServer(
  id: string,
  input: Partial<ServerInput>
): Promise<ServerConfig> {
  const response = await apiClient.put<{ data: ServerConfig }>(`/servers/${id}`, input);
  return response.data.data;
}

/**
 * Delete server by ID
 */
export async function deleteServer(id: string): Promise<void> {
  await apiClient.delete(`/servers/${id}`);
}
