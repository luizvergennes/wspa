/**
 * ConnectionStatus Component
 *
 * Displays API connection status with:
 * - Real-time health checks every 5 seconds
 * - Visual indicators (connected, disconnected, reconnecting)
 * - Manual retry on click
 * - Tooltip with last successful ping time
 */

import { useEffect, useState } from 'react';
import { checkHealth } from '@/lib/api/client';
import { config } from '../../config';

/**
 * Connection Status Type
 */
type ConnectionStatus = 'connected' | 'disconnected' | 'reconnecting';

/**
 * Connection State
 */
interface ConnectionState {
  status: ConnectionStatus;
  lastSuccessfulPing?: string;
  retryCount: number;
  lastError?: string;
}

/**
 * useConnectionStatus Hook
 *
 * Polls the API health endpoint every 5 seconds
 */
function useConnectionStatus() {
  const [state, setState] = useState<ConnectionState>({
    status: 'connected',
    retryCount: 0,
  });

  useEffect(() => {
    let isMounted = true;

    const checkConnection = async () => {
      try {
        const isHealthy = await checkHealth();

        if (!isMounted) return;

        if (isHealthy) {
          setState({
            status: 'connected',
            lastSuccessfulPing: new Date().toISOString(),
            retryCount: 0,
          });
        } else {
          setState((prev) => ({
            status: prev.retryCount > 0 ? 'reconnecting' : 'disconnected',
            retryCount: prev.retryCount + 1,
            lastSuccessfulPing: prev.lastSuccessfulPing,
            lastError: 'Health check failed',
          }));
        }
      } catch (error) {
        if (!isMounted) return;

        setState((prev) => ({
          status: prev.retryCount > 0 ? 'reconnecting' : 'disconnected',
          retryCount: prev.retryCount + 1,
          lastSuccessfulPing: prev.lastSuccessfulPing,
          lastError: error instanceof Error ? error.message : 'Unknown error',
        }));
      }
    };

    // Initial check
    checkConnection();

    // Set up interval for continuous health checks
    const interval = setInterval(checkConnection, config.healthCheckInterval);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const manualRetry = async () => {
    setState((prev) => ({
      ...prev,
      status: 'reconnecting',
      retryCount: 0,
    }));

    try {
      const isHealthy = await checkHealth();
      setState({
        status: isHealthy ? 'connected' : 'disconnected',
        lastSuccessfulPing: isHealthy ? new Date().toISOString() : undefined,
        retryCount: isHealthy ? 0 : 1,
      });
    } catch (error) {
      setState((prev) => ({
        ...prev,
        status: 'disconnected',
        retryCount: 1,
        lastError: error instanceof Error ? error.message : 'Unknown error',
      }));
    }
  };

  return { ...state, manualRetry };
}

/**
 * Format last ping time
 */
function formatLastPing(isoString?: string): string {
  if (!isoString) {
    return 'Never';
  }

  const date = new Date(isoString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) {
    return `${seconds}s ago`;
  }

  const minutes = Math.floor(seconds / 60);
  return `${minutes}m ago`;
}

/**
 * ConnectionStatus Component
 */
export function ConnectionStatus() {
  const { status, lastSuccessfulPing, retryCount, manualRetry } = useConnectionStatus();

  const statusConfig = {
    connected: {
      color: 'bg-green-500',
      text: 'Connected',
      icon: '●',
      animate: false,
    },
    disconnected: {
      color: 'bg-red-500',
      text: 'Disconnected',
      icon: '●',
      animate: false,
    },
    reconnecting: {
      color: 'bg-yellow-500',
      text: `Reconnecting (${retryCount})`,
      icon: '◐',
      animate: true,
    },
  };

  const config = statusConfig[status];

  return (
    <button
      onClick={manualRetry}
      className="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-accent"
      title={`Last successful ping: ${formatLastPing(lastSuccessfulPing)}\nClick to retry connection`}
      aria-label={`API status: ${config.text}. Click to retry connection.`}
      type="button"
    >
      <span
        className={`
          h-2 w-2 rounded-full ${config.color}
          ${config.animate ? 'animate-pulse' : ''}
        `}
        aria-hidden="true"
      />
      <span className="font-medium">{config.text}</span>
    </button>
  );
}
