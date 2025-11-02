/**
 * ServerForm Component
 *
 * Form for creating and editing server configurations with:
 * - React Hook Form for state management
 * - Zod validation with Docker image regex
 * - JSON editor for container options
 * - Docker image suggestions
 */

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { serverSchema, type ServerFormData } from '@/lib/utils/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ServerConfig } from '@/lib/types/api';
import { useState } from 'react';

/**
 * ServerForm Props
 */
interface ServerFormProps {
  initialData?: Partial<ServerConfig>;
  onSubmit: (data: ServerFormData) => void | Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

/**
 * Common Docker images for suggestions
 */
const DOCKER_IMAGE_SUGGESTIONS = [
  { value: 'nginx:alpine', label: 'Nginx Alpine' },
  { value: 'httpd:alpine', label: 'Apache HTTP Server' },
  { value: 'litespeedtech/openlitespeed:latest', label: 'OpenLiteSpeed' },
  { value: 'caddy:alpine', label: 'Caddy Web Server' },
];

/**
 * ServerForm Component
 */
export function ServerForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}: ServerFormProps) {
  const [showAdvanced, setShowAdvanced] = useState(
    !!initialData?.containerOptions
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ServerFormData>({
    resolver: zodResolver(serverSchema),
    defaultValues: initialData
      ? {
          name: initialData.name || '',
          containerImage: initialData.containerImage || '',
          route: initialData.route || '/',
          containerOptions: initialData.containerOptions
            ? JSON.stringify(initialData.containerOptions, null, 2)
            : '',
        }
      : {
          name: '',
          containerImage: '',
          route: '/',
          containerOptions: '',
        },
  });

  const handleImageSuggestion = (image: string) => {
    setValue('containerImage', image);
  };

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
          placeholder="e.g., Nginx Alpine"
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

      {/* Container Image Field */}
      <div className="space-y-2">
        <Label htmlFor="containerImage">
          Container Image <span className="text-destructive">*</span>
        </Label>
        <Input
          id="containerImage"
          {...register('containerImage')}
          placeholder="e.g., nginx:alpine"
          disabled={isLoading}
          aria-invalid={!!errors.containerImage}
          aria-describedby={errors.containerImage ? 'containerImage-error' : undefined}
        />
        {errors.containerImage && (
          <p id="containerImage-error" className="text-sm text-destructive">
            {errors.containerImage.message}
          </p>
        )}

        {/* Image Suggestions */}
        <div className="flex flex-wrap gap-2 mt-2">
          <span className="text-sm text-muted-foreground">Quick select:</span>
          {DOCKER_IMAGE_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion.value}
              type="button"
              onClick={() => handleImageSuggestion(suggestion.value)}
              disabled={isLoading}
              className="text-sm px-2 py-1 rounded border border-input hover:bg-accent hover:text-accent-foreground transition-colors disabled:opacity-50"
            >
              {suggestion.label}
            </button>
          ))}
        </div>
      </div>

      {/* Route Field */}
      <div className="space-y-2">
        <Label htmlFor="route">
          Route <span className="text-destructive">*</span>
        </Label>
        <Input
          id="route"
          {...register('route')}
          placeholder="/"
          disabled={isLoading}
          aria-invalid={!!errors.route}
          aria-describedby={errors.route ? 'route-error' : undefined}
        />
        {errors.route && (
          <p id="route-error" className="text-sm text-destructive">
            {errors.route.message}
          </p>
        )}
        <p className="text-sm text-muted-foreground">
          The path to test (must start with /)
        </p>
      </div>

      {/* Advanced Options Toggle */}
      <div>
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-sm font-medium text-primary hover:underline"
        >
          {showAdvanced ? '− Hide' : '+ Show'} Advanced Container Options
        </button>
      </div>

      {/* Container Options (Advanced) */}
      {showAdvanced && (
        <div className="space-y-2">
          <Label htmlFor="containerOptions">Container Options (JSON)</Label>
          <textarea
            id="containerOptions"
            {...register('containerOptions')}
            placeholder='{\n  "memory": "512m",\n  "cpus": 1\n}'
            disabled={isLoading}
            rows={6}
            className="font-mono flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            aria-invalid={!!errors.containerOptions}
            aria-describedby={
              errors.containerOptions ? 'containerOptions-error' : undefined
            }
          />
          {errors.containerOptions && (
            <p id="containerOptions-error" className="text-sm text-destructive">
              {errors.containerOptions.message}
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            Optional Docker container resource constraints in JSON format
          </p>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : initialData ? 'Update Server' : 'Register Server'}
        </Button>
      </div>
    </form>
  );
}
