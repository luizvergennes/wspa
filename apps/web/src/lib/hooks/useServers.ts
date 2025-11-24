/**
 * useServers Hook
 *
 * Manages server data with TanStack Query:
 * - Automatic caching (5 minute stale time)
 * - Optimistic updates for mutations
 * - Query invalidation on create/update/delete
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchServers,
  fetchServer,
  createServer,
  updateServer,
  deleteServer,
} from '../api/servers';
import type { ServerConfig, ServerInput } from '../types/api';
import { toastMessages } from '@/components/layout/NotificationToast';
import { getErrorMessage } from '../utils/errors';

/**
 * Query keys for servers
 */
export const serverKeys = {
  all: ['servers'] as const,
  lists: () => [...serverKeys.all, 'list'] as const,
  list: () => [...serverKeys.lists()] as const,
  details: () => [...serverKeys.all, 'detail'] as const,
  detail: (id: string) => [...serverKeys.details(), id] as const,
};

/**
 * Fetch all servers
 */
export function useServers() {
  return useQuery({
    queryKey: serverKeys.list(),
    queryFn: fetchServers,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Fetch single server by ID
 */
export function useServer(id: string) {
  return useQuery({
    queryKey: serverKeys.detail(id),
    queryFn: () => fetchServer(id),
    staleTime: 5 * 60 * 1000,
    enabled: !!id, // Only run if ID is provided
  });
}

/**
 * Create server mutation
 */
export function useCreateServer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createServer,
    onSuccess: (newServer) => {
      // Invalidate servers list to refetch
      queryClient.invalidateQueries({ queryKey: serverKeys.list() });

      // Optionally add to cache optimistically
      queryClient.setQueryData<ServerConfig[]>(
        serverKeys.list(),
        (old) => (old ? [...old, newServer] : [newServer])
      );

      // Show success toast
      toastMessages.serverCreated();
    },
    onError: (error: unknown) => {
      toastMessages.serverCreateFailed(getErrorMessage(error));
    },
  });
}

/**
 * Update server mutation
 */
export function useUpdateServer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ServerInput> }) =>
      updateServer(id, data),
    onSuccess: (updatedServer) => {
      // Invalidate both list and detail queries
      queryClient.invalidateQueries({ queryKey: serverKeys.list() });
      queryClient.invalidateQueries({
        queryKey: serverKeys.detail(updatedServer.id),
      });

      // Optimistically update the cache
      queryClient.setQueryData<ServerConfig>(
        serverKeys.detail(updatedServer.id),
        updatedServer
      );

      // Show success toast
      toastMessages.serverUpdated();
    },
    onError: (error: unknown) => {
      toastMessages.serverUpdateFailed(getErrorMessage(error));
    },
  });
}

/**
 * Delete server mutation
 */
export function useDeleteServer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteServer,
    onSuccess: (_, deletedId) => {
      // Invalidate servers list
      queryClient.invalidateQueries({ queryKey: serverKeys.list() });

      // Remove from cache
      queryClient.removeQueries({ queryKey: serverKeys.detail(deletedId) });

      // Optimistically remove from list
      queryClient.setQueryData<ServerConfig[]>(
        serverKeys.list(),
        (old) => old?.filter((s) => s.id !== deletedId)
      );

      // Show success toast
      toastMessages.serverDeleted();
    },
    onError: (error: unknown) => {
      toastMessages.serverDeleteFailed(getErrorMessage(error));
    },
  });
}
