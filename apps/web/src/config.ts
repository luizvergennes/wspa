/**
 * Application Configuration
 *
 * Centralized configuration for environment variables and constants.
 */

interface Config {
  apiUrl: string;
  apiTimeout: number;
  pollingInterval: number;
  healthCheckInterval: number;
}

/**
 * Get API URL from environment variables with fallback
 */
function getApiUrl(): string {
  const url = import.meta.env.VITE_API_URL;

  if (!url) {
    console.warn(
      'VITE_API_URL is not set. Using default: http://localhost:3000'
    );
    return 'http://localhost:3000';
  }

  return url;
}

/**
 * Application configuration object
 */
export const config: Config = {
  // API endpoint
  apiUrl: getApiUrl(),

  // API request timeout (10 seconds)
  apiTimeout: 10000,

  // Real-time polling interval for active tests (2 seconds)
  pollingInterval: 2000,

  // Connection health check interval (5 seconds)
  healthCheckInterval: 5000,
};

/**
 * Environment helper functions
 */
export const env = {
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  mode: import.meta.env.MODE,
};
