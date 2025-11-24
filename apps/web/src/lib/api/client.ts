/**
 * API Client with Exponential Backoff Retry Logic
 *
 * Implements retry strategy from research.md:
 * - Exponential backoff: 1s, 2s, 4s, 8s, 16s
 * - Don't retry on 4xx errors (client errors)
 * - Retry on network errors or 5xx server errors
 */

import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { config, env } from '../../config';

/**
 * Extended Axios request config with retry count
 */
interface RetryConfig extends InternalAxiosRequestConfig {
  __retryCount?: number;
}

/**
 * Exponential backoff delays (milliseconds)
 */
const RETRY_DELAYS = [1000, 2000, 4000, 8000, 16000];

/**
 * Create Axios instance with base configuration
 */
export const apiClient = axios.create({
  baseURL: config.apiUrl,
  timeout: config.apiTimeout,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Response interceptor with retry logic
 */
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const requestConfig = error.config as RetryConfig;

    if (!requestConfig) {
      return Promise.reject(error);
    }

    const retryCount = requestConfig.__retryCount || 0;

    // Don't retry on 4xx errors (client errors - bad request, not found, etc.)
    if (error.response?.status && error.response.status >= 400 && error.response.status < 500) {
      return Promise.reject(error);
    }

    // Retry on network errors or 5xx server errors
    if (retryCount < RETRY_DELAYS.length) {
      requestConfig.__retryCount = retryCount + 1;
      const delay = RETRY_DELAYS[retryCount];

      // Log retry attempt in development
      if (env.isDevelopment) {
        console.warn(
          `API request failed, retrying in ${delay}ms (attempt ${retryCount + 1}/${RETRY_DELAYS.length})`,
          {
            url: requestConfig.url,
            method: requestConfig.method,
            error: error.message,
          }
        );
      }

      // Wait for delay before retrying
      await new Promise((resolve) => setTimeout(resolve, delay));

      // Retry the request
      return apiClient(requestConfig);
    }

    // Max retries exceeded
    if (env.isDevelopment) {
      console.error(`API request failed after ${RETRY_DELAYS.length} retries`, {
        url: requestConfig.url,
        method: requestConfig.method,
        error: error.message,
      });
    }

    return Promise.reject(error);
  }
);

/**
 * Request interceptor for logging (development only)
 */
if (env.isDevelopment) {
  apiClient.interceptors.request.use(
    (config) => {
      console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
      return config;
    },
    (error) => {
      console.error('[API] Request error:', error);
      return Promise.reject(error);
    }
  );
}

/**
 * Health check endpoint
 * Used by ConnectionStatus component to verify API connectivity
 */
export async function checkHealth(): Promise<boolean> {
  try {
    await apiClient.get('/health');
    return true;
  } catch {
    return false;
  }
}
