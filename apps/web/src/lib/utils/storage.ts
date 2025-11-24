/**
 * LocalStorage Wrapper for User Preferences
 *
 * Implements storage pattern from research.md:
 * - Type-safe wrapper around LocalStorage
 * - JSON serialization with error handling
 * - Cross-tab synchronization via storage events
 * - Graceful degradation for quota errors
 */

import type { TestRunStatus } from '../types/api';

/**
 * User Preferences Interface
 */
export interface UserPreferences {
  defaultFilters: {
    benchmark?: string;          // Default benchmark filter (ID)
    server?: string;             // Default server filter (ID)
    status?: TestRunStatus;      // Default status filter
    dateRange?: {
      start: string;             // ISO 8601
      end: string;               // ISO 8601
    };
  };
  paginationSize: number;        // Results per page (default: 20)
  theme?: 'light' | 'dark';      // UI theme preference
  dashboardLayout?: 'grid' | 'list'; // Layout preference
}

/**
 * Default preferences
 */
const DEFAULT_PREFERENCES: UserPreferences = {
  defaultFilters: {},
  paginationSize: 20,
};

/**
 * LocalStorage key for preferences
 */
const STORAGE_KEY = 'wspa_preferences';

/**
 * Preferences Storage Class
 *
 * Provides type-safe access to LocalStorage with fallback to in-memory storage
 */
class PreferencesStorage {
  private memoryFallback: UserPreferences | null = null;
  private isLocalStorageAvailable: boolean;

  constructor() {
    this.isLocalStorageAvailable = this.checkLocalStorageAvailability();
  }

  /**
   * Check if LocalStorage is available
   * Returns false in private browsing mode or when disabled
   */
  private checkLocalStorageAvailability(): boolean {
    try {
      const test = '__localStorage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      console.warn(
        'LocalStorage is not available. Using in-memory fallback. Preferences will not persist across sessions.'
      );
      return false;
    }
  }

  /**
   * Get user preferences from storage
   */
  get(): UserPreferences {
    if (!this.isLocalStorageAvailable) {
      return this.memoryFallback || DEFAULT_PREFERENCES;
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        return DEFAULT_PREFERENCES;
      }

      const parsed = JSON.parse(stored) as UserPreferences;

      // Merge with defaults to ensure all fields exist
      return {
        ...DEFAULT_PREFERENCES,
        ...parsed,
        defaultFilters: {
          ...DEFAULT_PREFERENCES.defaultFilters,
          ...parsed.defaultFilters,
        },
      };
    } catch (error) {
      console.error('Failed to parse user preferences from LocalStorage:', error);
      return DEFAULT_PREFERENCES;
    }
  }

  /**
   * Save user preferences to storage
   */
  set(preferences: Partial<UserPreferences>): void {
    const current = this.get();
    const updated: UserPreferences = {
      ...current,
      ...preferences,
      defaultFilters: {
        ...current.defaultFilters,
        ...(preferences.defaultFilters || {}),
      },
    };

    if (!this.isLocalStorageAvailable) {
      this.memoryFallback = updated;
      return;
    }

    try {
      const serialized = JSON.stringify(updated);
      localStorage.setItem(STORAGE_KEY, serialized);
    } catch (error) {
      // Handle quota exceeded error
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        console.warn('LocalStorage quota exceeded. Clearing old data and retrying...');
        try {
          // Clear all localStorage and retry
          localStorage.clear();
          const serialized = JSON.stringify(updated);
          localStorage.setItem(STORAGE_KEY, serialized);
        } catch (retryError) {
          console.error('Failed to save preferences after clearing storage:', retryError);
          // Fall back to in-memory
          this.isLocalStorageAvailable = false;
          this.memoryFallback = updated;
        }
      } else {
        console.error('Failed to save user preferences:', error);
        // Fall back to in-memory
        this.isLocalStorageAvailable = false;
        this.memoryFallback = updated;
      }
    }
  }

  /**
   * Clear all user preferences
   */
  clear(): void {
    if (this.isLocalStorageAvailable) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (error) {
        console.error('Failed to clear user preferences:', error);
      }
    }

    this.memoryFallback = null;
  }

  /**
   * Check if quota is approaching limit (>80%)
   * Returns null if estimate is not available
   */
  async checkQuota(): Promise<{ used: number; total: number; percentage: number } | null> {
    if (!('storage' in navigator && 'estimate' in navigator.storage)) {
      return null;
    }

    try {
      const estimate = await navigator.storage.estimate();
      const used = estimate.usage || 0;
      const total = estimate.quota || 0;
      const percentage = total > 0 ? (used / total) * 100 : 0;

      return { used, total, percentage };
    } catch (error) {
      console.error('Failed to estimate storage quota:', error);
      return null;
    }
  }
}

/**
 * Singleton instance
 */
export const preferencesStorage = new PreferencesStorage();

/**
 * Storage Event Listener Type
 */
export type StorageEventListener = (preferences: UserPreferences) => void;

/**
 * Subscribe to cross-tab storage changes
 *
 * @param callback Function to call when preferences change in another tab
 * @returns Cleanup function to remove the listener
 */
export function subscribeToStorageChanges(callback: StorageEventListener): () => void {
  const handleStorageChange = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY && event.newValue) {
      try {
        const newPreferences = JSON.parse(event.newValue) as UserPreferences;
        callback(newPreferences);
      } catch (error) {
        console.error('Failed to parse storage event:', error);
      }
    }
  };

  window.addEventListener('storage', handleStorageChange);

  // Return cleanup function
  return () => {
    window.removeEventListener('storage', handleStorageChange);
  };
}
