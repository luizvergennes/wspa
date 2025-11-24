/**
 * BenchmarkForm Component
 *
 * Form for creating and editing benchmark configurations with:
 * - React Hook Form for state management
 * - Zod validation
 * - Conditional script path field (only for CUSTOM test type)
 * - Loading states during submission
 */

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { benchmarkSchema, type BenchmarkFormData } from '@/lib/utils/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { BenchmarkConfig } from '@/lib/types/api';

/**
 * BenchmarkForm Props
 */
interface BenchmarkFormProps {
  initialData?: Partial<BenchmarkConfig>;
  onSubmit: (data: BenchmarkFormData) => void | Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

/**
 * BenchmarkForm Component
 */
export function BenchmarkForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}: BenchmarkFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<BenchmarkFormData>({
    resolver: zodResolver(benchmarkSchema),
    defaultValues: initialData
      ? {
          name: initialData.name || '',
          description: initialData.description || '',
          loadProfile: {
            duration: initialData.loadProfile?.duration || 30,
            testType: initialData.loadProfile?.testType || 'SIMPLE',
            concurrency: initialData.loadProfile?.concurrency || 10,
            scriptPath: initialData.loadProfile?.scriptPath || '',
          },
        }
      : {
          name: '',
          description: '',
          loadProfile: {
            duration: 30,
            testType: 'SIMPLE',
            concurrency: 10,
            scriptPath: '',
          },
        },
  });

  const testType = watch('loadProfile.testType');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Name Field */}
      <div className="space-y-2">
        <Label htmlFor="name">
          Name <span className="text-destructive">*</span>
        </Label>
        <Input
          id="name"
          {...register('name')}
          placeholder="e.g., Homepage Load Test"
          disabled={isLoading}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? 'name-error' : undefined}
        />
        {errors.name && (
          <p id="name-error" className="text-sm text-destructive">
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Description Field */}
      <div className="space-y-2">
        <Label htmlFor="description">
          Description <span className="text-destructive">*</span>
        </Label>
        <textarea
          id="description"
          {...register('description')}
          placeholder="e.g., Testing Nginx performance with 10 concurrent users"
          disabled={isLoading}
          rows={3}
          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          aria-invalid={!!errors.description}
          aria-describedby={errors.description ? 'description-error' : undefined}
        />
        {errors.description && (
          <p id="description-error" className="text-sm text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* Load Profile Section */}
      <div className="space-y-4 rounded-lg border p-4">
        <h3 className="text-lg font-medium">Load Profile</h3>

        {/* Test Type */}
        <div className="space-y-2">
          <Label htmlFor="testType">
            Test Type <span className="text-destructive">*</span>
          </Label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="SIMPLE"
                {...register('loadProfile.testType')}
                disabled={isLoading}
                className="h-4 w-4"
              />
              <span>Simple HTTP Stress Test</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="CUSTOM"
                {...register('loadProfile.testType')}
                disabled={isLoading}
                className="h-4 w-4"
              />
              <span>Custom Playwright Script</span>
            </label>
          </div>
          {errors.loadProfile?.testType && (
            <p className="text-sm text-destructive">
              {errors.loadProfile.testType.message}
            </p>
          )}
        </div>

        {/* Duration */}
        <div className="space-y-2">
          <Label htmlFor="duration">
            Duration (seconds) <span className="text-destructive">*</span>
          </Label>
          <Input
            id="duration"
            type="number"
            {...register('loadProfile.duration', { valueAsNumber: true })}
            placeholder="30"
            disabled={isLoading}
            min={1}
            max={3600}
            aria-invalid={!!errors.loadProfile?.duration}
            aria-describedby={errors.loadProfile?.duration ? 'duration-error' : undefined}
          />
          {errors.loadProfile?.duration && (
            <p id="duration-error" className="text-sm text-destructive">
              {errors.loadProfile.duration.message}
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            Test duration in seconds (1-3600)
          </p>
        </div>

        {/* Concurrency */}
        <div className="space-y-2">
          <Label htmlFor="concurrency">
            Concurrency <span className="text-destructive">*</span>
          </Label>
          <Input
            id="concurrency"
            type="number"
            {...register('loadProfile.concurrency', { valueAsNumber: true })}
            placeholder="10"
            disabled={isLoading}
            min={1}
            max={10000}
            aria-invalid={!!errors.loadProfile?.concurrency}
            aria-describedby={
              errors.loadProfile?.concurrency ? 'concurrency-error' : undefined
            }
          />
          {errors.loadProfile?.concurrency && (
            <p id="concurrency-error" className="text-sm text-destructive">
              {errors.loadProfile.concurrency.message}
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            Number of concurrent connections (1-10000)
          </p>
        </div>

        {/* Script Path (conditional) */}
        {testType === 'CUSTOM' && (
          <div className="space-y-2">
            <Label htmlFor="scriptPath">
              Script Path <span className="text-destructive">*</span>
            </Label>
            <Input
              id="scriptPath"
              {...register('loadProfile.scriptPath')}
              placeholder="/path/to/custom-test.js"
              disabled={isLoading}
              aria-invalid={!!errors.loadProfile?.scriptPath}
              aria-describedby={
                errors.loadProfile?.scriptPath ? 'scriptPath-error' : undefined
              }
            />
            {errors.loadProfile?.scriptPath && (
              <p id="scriptPath-error" className="text-sm text-destructive">
                {errors.loadProfile.scriptPath.message}
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              Path to Playwright test script
            </p>
          </div>
        )}
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : initialData ? 'Update Benchmark' : 'Create Benchmark'}
        </Button>
      </div>
    </form>
  );
}
