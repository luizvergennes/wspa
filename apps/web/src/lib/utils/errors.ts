/**
 * Error Handling Utilities
 *
 * Helper functions for extracting error messages from different error types
 */

import type { AxiosError } from 'axios';
import type { APIError } from '../types/api';

/**
 * Extract error message from Axios error or generic Error
 *
 * @param error - Error object from API call
 * @returns User-friendly error message
 */
export function getErrorMessage(error: unknown): string {
  // Handle Axios errors
  if (isAxiosError(error)) {
    // Extract message from API error response
    const apiError = error.response?.data as APIError | undefined;

    if (apiError?.message) {
      return apiError.message;
    }

    // Fallback to status text
    if (error.response?.statusText) {
      return error.response.statusText;
    }

    // Network error (no response)
    if (error.message) {
      return error.message;
    }
  }

  // Handle standard Error objects
  if (error instanceof Error) {
    return error.message;
  }

  // Handle string errors
  if (typeof error === 'string') {
    return error;
  }

  // Unknown error type
  return 'An unexpected error occurred';
}

/**
 * Type guard for Axios errors
 */
function isAxiosError(error: unknown): error is AxiosError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'isAxiosError' in error &&
    error.isAxiosError === true
  );
}

/**
 * Check if error is a network error (no response from server)
 */
export function isNetworkError(error: unknown): boolean {
  return isAxiosError(error) && !error.response;
}

/**
 * Check if error is a specific HTTP status code
 */
export function isStatusCode(error: unknown, statusCode: number): boolean {
  return isAxiosError(error) && error.response?.status === statusCode;
}

/**
 * Check if error is a validation error (400)
 */
export function isValidationError(error: unknown): boolean {
  return isStatusCode(error, 400);
}

/**
 * Check if error is a not found error (404)
 */
export function isNotFoundError(error: unknown): boolean {
  return isStatusCode(error, 404);
}

/**
 * Check if error is an authentication error (401)
 */
export function isAuthError(error: unknown): boolean {
  return isStatusCode(error, 401);
}

/**
 * Check if error is a server error (500)
 */
export function isServerError(error: unknown): boolean {
  return isAxiosError(error) && (error.response?.status ?? 0) >= 500;
}
