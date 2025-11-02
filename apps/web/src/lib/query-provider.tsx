/**
 * TanStack Query Provider Configuration
 *
 * Configures React Query with:
 * - Default query options (stale time, cache time, retry strategy)
 * - Query client for managing server state
 * - DevTools for development debugging
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import type { ReactNode } from 'react';
import { env } from '../config';

/**
 * Create Query Client with default configuration
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Consider data stale after 5 minutes (for benchmarks and servers)
      staleTime: 5 * 60 * 1000,

      // Keep unused data in cache for 10 minutes
      gcTime: 10 * 60 * 1000,

      // Retry failed requests 3 times with exponential backoff
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),

      // Don't refetch on window focus by default (dashboard stability)
      refetchOnWindowFocus: false,

      // Refetch on mount if data is stale
      refetchOnMount: true,
    },
    mutations: {
      // Retry mutations once on network error
      retry: 1,
      retryDelay: 1000,
    },
  },
});

/**
 * Query Provider Component
 *
 * Wraps the application to provide React Query functionality
 */
interface QueryProviderProps {
  children: ReactNode;
}

export function QueryProvider({ children }: QueryProviderProps) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {env.isDevelopment && (
        <ReactQueryDevtools
          initialIsOpen={false}
          position="bottom"
          buttonPosition="bottom-right"
        />
      )}
    </QueryClientProvider>
  );
}
