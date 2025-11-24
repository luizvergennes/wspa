/**
 * NotificationToast Component and Utilities
 *
 * Provides toast notifications with:
 * - Success, error, warning, and info variants
 * - Auto-dismiss with configurable duration
 * - Manual dismiss with X button
 * - Pause on hover
 * - Stack multiple toasts vertically
 */

import { toast as sonnerToast } from 'sonner';

/**
 * Toast Variant Types
 */
export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

/**
 * Toast Options
 */
export interface ToastOptions {
  title: string;
  message?: string;
  duration?: number;              // Auto-dismiss time in milliseconds (default: 5000)
  action?: {
    label: string;
    onClick: () => void;
  };
}

/**
 * Show success toast
 */
export function showSuccess(options: ToastOptions) {
  sonnerToast.success(options.title, {
    description: options.message,
    duration: options.duration || 5000,
    action: options.action,
  });
}

/**
 * Show error toast
 */
export function showError(options: ToastOptions) {
  sonnerToast.error(options.title, {
    description: options.message,
    duration: options.duration || 5000,
    action: options.action,
  });
}

/**
 * Show warning toast
 */
export function showWarning(options: ToastOptions) {
  sonnerToast.warning(options.title, {
    description: options.message,
    duration: options.duration || 5000,
    action: options.action,
  });
}

/**
 * Show info toast
 */
export function showInfo(options: ToastOptions) {
  sonnerToast.info(options.title, {
    description: options.message,
    duration: options.duration || 5000,
    action: options.action,
  });
}

/**
 * Generic toast function with variant
 */
export function showToast(variant: ToastVariant, options: ToastOptions) {
  switch (variant) {
    case 'success':
      return showSuccess(options);
    case 'error':
      return showError(options);
    case 'warning':
      return showWarning(options);
    case 'info':
      return showInfo(options);
  }
}

/**
 * Common toast messages for the application
 */
export const toastMessages = {
  // Benchmark messages
  benchmarkCreated: () =>
    showSuccess({ title: 'Benchmark created successfully' }),
  benchmarkUpdated: () =>
    showSuccess({ title: 'Benchmark updated successfully' }),
  benchmarkDeleted: () =>
    showSuccess({ title: 'Benchmark deleted successfully' }),
  benchmarkCreateFailed: (error: string) =>
    showError({ title: 'Failed to create benchmark', message: error }),
  benchmarkUpdateFailed: (error: string) =>
    showError({ title: 'Failed to update benchmark', message: error }),
  benchmarkDeleteFailed: (error: string) =>
    showError({ title: 'Failed to delete benchmark', message: error }),

  // Server messages
  serverCreated: () =>
    showSuccess({ title: 'Server registered successfully' }),
  serverUpdated: () =>
    showSuccess({ title: 'Server updated successfully' }),
  serverDeleted: () =>
    showSuccess({ title: 'Server deleted successfully' }),
  serverCreateFailed: (error: string) =>
    showError({ title: 'Failed to register server', message: error }),
  serverUpdateFailed: (error: string) =>
    showError({ title: 'Failed to update server', message: error }),
  serverDeleteFailed: (error: string) =>
    showError({ title: 'Failed to delete server', message: error }),

  // Test run messages
  testRunStarted: () =>
    showSuccess({ title: 'Test run started successfully' }),
  testRunCancelled: () =>
    showSuccess({ title: 'Test run cancelled successfully' }),
  testRunStartFailed: (error: string) =>
    showError({ title: 'Failed to start test run', message: error }),
  testRunCancelFailed: (error: string) =>
    showError({ title: 'Failed to cancel test run', message: error }),
  testRunCompleted: () =>
    showInfo({ title: 'Test run completed' }),
  testRunFailed: (error: string) =>
    showError({ title: 'Test run failed', message: error }),

  // Connection messages
  connectionRestored: () =>
    showInfo({ title: 'Connection restored' }),
  connectionLost: () =>
    showError({
      title: 'Connection lost',
      message: 'Attempting to reconnect...',
    }),

  // Validation messages
  validationFailed: (message: string) =>
    showError({ title: 'Validation failed', message }),

  // Warning messages
  maxConcurrentTests: () =>
    showWarning({
      title: 'Cannot start test',
      message: '3 tests already running. Please wait for one to complete.',
    }),
} as const;
