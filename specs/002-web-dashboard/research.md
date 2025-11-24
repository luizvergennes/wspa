# Research: Web Dashboard Technology Stack

**Feature**: 002-web-dashboard
**Date**: 2025-10-23
**Status**: Complete

## Overview

This document consolidates research findings for implementing the WSPA Web Dashboard using existing Vite + TanStack Router foundation with TanStack Query and shadcn/ui components.

---

## 1. TanStack Query Best Practices for Real-Time Polling

### Decision
Use TanStack Query's `refetchInterval` with conditional enablement based on test run status. Batch multiple active test runs into a single query using query keys and selective invalidation.

### Rationale
- **Memory Efficiency**: TanStack Query automatically handles cleanup when components unmount, preventing memory leaks
- **Re-render Optimization**: Query deduplication prevents multiple components from triggering redundant API calls
- **Stale/Fresh Balance**: Configurable `staleTime` and `cacheTime` allow fine-tuning between real-time accuracy and performance

### Implementation Pattern
```typescript
// Batch polling for all active test runs
function useRealTimeMetrics(testRunIds: string[]) {
  return useQuery({
    queryKey: ['test-runs', 'metrics', testRunIds],
    queryFn: () => fetchBatchMetrics(testRunIds),
    refetchInterval: 2000, // 2 seconds
    enabled: testRunIds.length > 0,
    staleTime: 1000, // Consider data stale after 1s
  });
}

// Individual test run with conditional polling
function useTestRun(id: string) {
  return useQuery({
    queryKey: ['test-runs', id],
    queryFn: () => fetchTestRun(id),
    refetchInterval: (data) => {
      return data?.status === 'RUNNING' || data?.status === 'PENDING'
        ? 2000
        : false; // Stop polling when complete
    },
  });
}
```

### Alternatives Considered
- **WebSocket streaming**: Requires backend changes (out of scope)
- **Server-Sent Events (SSE)**: Same issue - backend not configured
- **Manual setInterval**: More complex cleanup, prone to memory leaks

### Best Practices Applied
1. **Conditional Polling**: Only poll active tests, stop when completed
2. **Query Key Structure**: `['resource', 'action', ...params]` for precise invalidation
3. **Background Refetching**: `refetchOnWindowFocus: false` for dashboard stability
4. **Optimistic Updates**: Use `queryClient.setQueryData()` for immediate UI feedback on mutations

---

## 2. shadcn/ui Component Integration Patterns

### Decision
Use shadcn/ui components for all UI primitives: Form (with React Hook Form), Table, Card, Button, Dialog, Toast, Badge, Select, Input, Textarea.

### Rationale
- **Accessibility Built-In**: Components use Radix UI primitives with ARIA attributes
- **Customizable**: Tailwind-based styling allows theme overrides
- **Type Safety**: Full TypeScript support with inferred types
- **No Lock-In**: Copy-paste architecture means full control over source

### Components Selected

| Use Case | shadcn Component | Customization |
|----------|------------------|---------------|
| Forms | Form + Input + Textarea + Select | Integrate React Hook Form with Zod validation |
| Data Tables | Table + TableHeader + TableRow | Add sorting, filtering, pagination |
| Cards | Card + CardHeader + CardContent | Use for metrics display, test run cards |
| Notifications | Toast + Toaster | Success/error messages with auto-dismiss |
| Modals | Dialog + DialogContent | Confirmation dialogs for delete/cancel actions |
| Status Indicators | Badge | Color-coded status (Running=blue, Completed=green, Failed=red) |
| Charts | N/A (use Recharts) | shadcn doesn't provide charts |

### Form Validation Pattern
```typescript
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";

const benchmarkSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  duration: z.number().min(1).max(3600),
  testType: z.enum(["SIMPLE", "CUSTOM"]),
  concurrency: z.number().min(1).max(10000),
});

function BenchmarkForm({ initialData, onSubmit }) {
  const form = useForm({
    resolver: zodResolver(benchmarkSchema),
    defaultValues: initialData,
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField name="name" control={form.control} render={({ field }) => (
          <FormItem>
            <FormLabel>Name</FormLabel>
            <FormControl>
              <Input {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )} />
        {/* Additional fields... */}
      </form>
    </Form>
  );
}
```

### Theme Customization
- Modify `tailwind.config.js` to add custom color palette
- Use CSS variables in `globals.css` for theme tokens
- Maintain WCAG 2.1 AA contrast ratios (4.5:1 for text, 3:1 for UI components)

### Alternatives Considered
- **Material-UI**: Heavier bundle size, opinionated design
- **Ant Design**: Less customizable, different design language
- **Headless UI**: More manual work, similar to shadcn but less comprehensive

---

## 3. Recharts Configuration for Performance Metrics

### Decision
Use Recharts for all data visualizations: BarChart for response time histograms, LineChart for percentile trends.

### Rationale
- **React-Native**: Declarative components integrate naturally with React
- **Responsive**: Automatic resizing with `ResponsiveContainer`
- **Customizable**: Full control over axes, tooltips, legends
- **Performance**: Handles 10k+ data points with virtual rendering

### Chart Configurations

#### Response Time Histogram (Bar Chart)
```typescript
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function ResponseTimeChart({ histogram }: { histogram: { bucket: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={histogram}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="bucket" label={{ value: 'Response Time (ms)', position: 'insideBottom', offset: -5 }} />
        <YAxis label={{ value: 'Request Count', angle: -90, position: 'insideLeft' }} />
        <Tooltip />
        <Bar dataKey="count" fill="#3b82f6" />
      </BarChart>
    </ResponsiveContainer>
  );
}
```

#### Percentiles Over Time (Line Chart)
```typescript
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function PercentilesChart({ data }: { data: { time: number; p50: number; p95: number; p99: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="time" label={{ value: 'Time (s)', position: 'insideBottom', offset: -5 }} />
        <YAxis label={{ value: 'Response Time (ms)', angle: -90, position: 'insideLeft' }} />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="p50" stroke="#10b981" name="P50 (Median)" />
        <Line type="monotone" dataKey="p95" stroke="#f59e0b" name="P95" />
        <Line type="monotone" dataKey="p99" stroke="#ef4444" name="P99" />
      </LineChart>
    </ResponsiveContainer>
  );
}
```

### Performance Optimizations
1. **Data Sampling**: For datasets >1000 points, sample every Nth point to maintain responsiveness
2. **Virtual Rendering**: Recharts automatically virtualizes large datasets
3. **Memoization**: Wrap charts in `React.memo()` to prevent unnecessary re-renders

### Alternatives Considered
- **Chart.js**: Imperative API, less React-friendly
- **Visx**: More low-level, requires more manual work
- **D3.js**: Powerful but complex, larger bundle, harder to maintain

---

## 4. API Connection Resilience Patterns

### Decision
Implement custom Axios instance with interceptor-based retry logic and exponential backoff. Use TanStack Query's built-in error handling with custom `onError` callbacks.

### Rationale
- **Separation of Concerns**: Network layer handles retries, React layer handles UI state
- **Configurability**: Retry count, backoff strategy easily adjustable
- **User Feedback**: Connection status indicator provides transparency

### Implementation Pattern

#### API Client with Retry
```typescript
import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 10000,
});

// Exponential backoff: 1s, 2s, 4s, 8s, 16s
const delays = [1000, 2000, 4000, 8000, 16000];

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    const retryCount = config.__retryCount || 0;

    // Don't retry on 4xx errors (client errors)
    if (error.response?.status >= 400 && error.response?.status < 500) {
      return Promise.reject(error);
    }

    // Retry on network errors or 5xx server errors
    if (retryCount < delays.length) {
      config.__retryCount = retryCount + 1;
      await new Promise(resolve => setTimeout(resolve, delays[retryCount]));
      return apiClient(config);
    }

    return Promise.reject(error);
  }
);
```

#### Connection Status Hook
```typescript
function useConnectionStatus() {
  const [status, setStatus] = useState<'connected' | 'disconnected' | 'reconnecting'>('connected');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const checkConnection = async () => {
      try {
        await apiClient.get('/health');
        setStatus('connected');
        setRetryCount(0);
      } catch {
        setStatus(retryCount > 0 ? 'reconnecting' : 'disconnected');
        setRetryCount(prev => prev + 1);
      }
    };

    const interval = setInterval(checkConnection, 5000);
    return () => clearInterval(interval);
  }, [retryCount]);

  return { status, retryCount };
}
```

#### UI Integration
```typescript
function ConnectionStatus() {
  const { status, retryCount } = useConnectionStatus();

  const statusConfig = {
    connected: { color: 'green', text: 'Connected', icon: '●' },
    disconnected: { color: 'red', text: 'Disconnected', icon: '●' },
    reconnecting: { color: 'yellow', text: `Reconnecting (${retryCount})`, icon: '◐' },
  };

  const config = statusConfig[status];

  return (
    <Badge variant={status === 'connected' ? 'success' : 'destructive'}>
      <span className="animate-pulse">{config.icon}</span> {config.text}
    </Badge>
  );
}
```

### Alternatives Considered
- **Service Worker Caching**: Complex setup, not needed for real-time dashboard
- **IndexedDB Offline Queue**: Overkill for this use case, adds complexity
- **Polling-Based Health Check**: Current approach balances responsiveness with efficiency

---

## 5. Browser LocalStorage Best Practices

### Decision
Use a typed wrapper around LocalStorage with JSON serialization, error handling for quota exceeded, and cross-tab synchronization via storage events.

### Rationale
- **Type Safety**: Wrapper ensures compile-time checking of preference structure
- **Graceful Degradation**: Handle quota errors by clearing old data or using in-memory fallback
- **Consistency**: Storage events keep preferences synced across multiple tabs

### Implementation Pattern

#### Storage Utility
```typescript
interface UserPreferences {
  defaultFilters: {
    benchmark?: string;
    server?: string;
    status?: string;
    dateRange?: { start: string; end: string };
  };
  paginationSize: number;
  theme?: 'light' | 'dark';
}

const STORAGE_KEY = 'wspa_preferences';
const DEFAULT_PREFERENCES: UserPreferences = {
  defaultFilters: {},
  paginationSize: 20,
};

class PreferencesStorage {
  get(): UserPreferences {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : DEFAULT_PREFERENCES;
    } catch {
      return DEFAULT_PREFERENCES;
    }
  }

  set(preferences: Partial<UserPreferences>) {
    try {
      const current = this.get();
      const updated = { ...current, ...preferences };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        // Clear old data and retry
        localStorage.clear();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
      }
    }
  }

  clear() {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export const preferencesStorage = new PreferencesStorage();
```

#### Cross-Tab Sync Hook
```typescript
function usePreferences() {
  const [preferences, setPreferences] = useState<UserPreferences>(preferencesStorage.get());

  useEffect(() => {
    // Listen for changes in other tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        setPreferences(JSON.parse(e.newValue));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const updatePreferences = (partial: Partial<UserPreferences>) => {
    preferencesStorage.set(partial);
    setPreferences(preferencesStorage.get());
  };

  return { preferences, updatePreferences };
}
```

### Storage Quota Handling
- **Estimate API**: Check available quota before large writes
- **Fallback**: Use in-memory Map if LocalStorage unavailable (private browsing)
- **Cleanup**: Clear old entries if quota exceeded (FIFO strategy)

### Alternatives Considered
- **SessionStorage**: Lost on tab close, not suitable for persistent preferences
- **IndexedDB**: Overkill for simple key-value preferences
- **Cookies**: Limited size (4KB), sent with every request (unnecessary overhead)

---

## Summary of Technology Decisions

| Category | Technology | Justification |
|----------|------------|---------------|
| Data Fetching | TanStack Query v5 | Automatic caching, polling, deduplication, TypeScript support |
| UI Components | shadcn/ui | Accessible, customizable, copy-paste architecture, Tailwind-based |
| Charting | Recharts | React-native, responsive, handles large datasets efficiently |
| Forms | React Hook Form + Zod | Type-safe validation, minimal re-renders, shadcn integration |
| API Client | Axios with interceptors | Retry logic, request/response transformation, timeout handling |
| State Management | TanStack Query + React hooks | Server state via Query, local UI state via hooks, no global store needed |
| Preferences | LocalStorage wrapper | Type-safe, cross-tab sync, graceful quota handling |
| Routing | TanStack Router (existing) | Type-safe, file-based, nested layouts |

---

## Next Steps

1. ✅ Research complete - All technology choices validated
2. ⏭️ Generate `data-model.md` with client-side state structure
3. ⏭️ Generate `contracts/component-contracts.md` with component interfaces
4. ⏭️ Generate `quickstart.md` with user setup guide
5. ⏭️ Update agent context with new technologies

**Status**: Ready for Phase 1 (Design Artifacts)
