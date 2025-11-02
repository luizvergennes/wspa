/**
 * TestRunForm Component
 *
 * Form for creating/starting a new test run:
 * - Select benchmark configuration
 * - Select server configuration
 * - Validate selections before submission
 */

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useBenchmarks } from '@/lib/hooks/useBenchmarks';
import { useServers } from '@/lib/hooks/useServers';
import { Skeleton } from '@/components/ui/skeleton';

// Validation schema for test run form
const TestRunFormSchema = z.object({
  benchmarkId: z.string().min(1, 'Benchmark is required'),
  serverId: z.string().min(1, 'Server is required'),
});

export type TestRunFormData = z.infer<typeof TestRunFormSchema>;

interface TestRunFormProps {
  onSubmit: (data: TestRunFormData) => void | Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

export function TestRunForm({ onSubmit, onCancel, isLoading = false }: TestRunFormProps) {
  const { data: benchmarks = [], isLoading: benchmarksLoading } = useBenchmarks();
  const { data: servers = [], isLoading: serversLoading } = useServers();

  const form = useForm<TestRunFormData>({
    resolver: zodResolver(TestRunFormSchema),
    defaultValues: {
      benchmarkId: '',
      serverId: '',
    },
  });

  const handleSubmit = async (data: TestRunFormData) => {
    await onSubmit(data);
  };

  const isFormLoading = benchmarksLoading || serversLoading;

  if (isFormLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-32" />
      </div>
    );
  }

  // Check if there are benchmarks and servers available
  const hasBenchmarks = benchmarks.length > 0;
  const hasServers = servers.length > 0;
  const canSubmit = hasBenchmarks && hasServers;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        {/* Benchmark Selection */}
        <FormField
          control={form.control}
          name="benchmarkId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Benchmark Configuration</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                disabled={!hasBenchmarks || isLoading}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a benchmark configuration" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {benchmarks.map((benchmark) => (
                    <SelectItem key={benchmark.id} value={benchmark.id}>
                      <div className="flex flex-col">
                        <span className="font-medium">{benchmark.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {benchmark.testType === 'SIMPLE' ? 'Simple Test' : 'Custom Script'} •{' '}
                          {benchmark.requests} requests • {benchmark.concurrency} concurrent
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>
                {hasBenchmarks
                  ? 'Select the benchmark test configuration to run'
                  : 'No benchmarks available. Create one first.'}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Server Selection */}
        <FormField
          control={form.control}
          name="serverId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Server Configuration</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                disabled={!hasServers || isLoading}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a server configuration" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {servers.map((server) => (
                    <SelectItem key={server.id} value={server.id}>
                      <div className="flex flex-col">
                        <span className="font-medium">{server.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {server.containerImage} • {server.route}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>
                {hasServers
                  ? 'Select the server to test against'
                  : 'No servers available. Create one first.'}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Warning if missing data */}
        {!canSubmit && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md p-4">
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              {!hasBenchmarks && !hasServers && (
                <>You need to create at least one benchmark and one server before starting a test.</>
              )}
              {!hasBenchmarks && hasServers && (
                <>You need to create at least one benchmark configuration before starting a test.</>
              )}
              {hasBenchmarks && !hasServers && (
                <>You need to create at least one server configuration before starting a test.</>
              )}
            </p>
          </div>
        )}

        {/* Form Actions */}
        <div className="flex gap-4">
          <Button type="submit" disabled={!canSubmit || isLoading}>
            {isLoading ? 'Starting Test...' : 'Start Test'}
          </Button>
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
}
