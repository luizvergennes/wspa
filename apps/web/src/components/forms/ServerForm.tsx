/**
 * ServerForm Component
 *
 * Form for creating and editing server configurations with:
 * - React Hook Form for state management
 * - Zod validation with Docker image regex
 * - JSON editor for container options
 * - Docker image suggestions
 */

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ServerConfig } from "@/lib/types/api";
import { type ServerFormData, serverSchema } from "@/lib/utils/validators";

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
  { value: "nginx:alpine", label: "Nginx Alpine" },
  { value: "httpd:alpine", label: "Apache HTTP Server" },
  { value: "litespeedtech/openlitespeed:latest", label: "OpenLiteSpeed" },
  { value: "caddy:alpine", label: "Caddy Web Server" },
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
    getValues,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ServerFormData>({
    resolver: zodResolver(serverSchema),
    defaultValues: initialData
      ? {
          name: initialData.name || "",
          containerImage: initialData.containerImage || "",
          route: initialData.route || "/",
          containerOptions: initialData.containerOptions
            ? JSON.stringify(initialData.containerOptions, null, 2)
            : "",
        }
      : {
          name: "",
          containerImage: "",
          route: "/",
          containerOptions: "",
        },
  });

  const handleImageSuggestion = (image: string) => {
    setValue("containerImage", image);
  };

  console.log({ values: getValues() });

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
      {/* Name Field */}
      <div className="space-y-2">
        <Label htmlFor="name">
          Name <span className="text-destructive">*</span>
        </Label>
        <Input
          id="name"
          {...register("name")}
          aria-describedby={errors.name ? "name-error" : undefined}
          aria-invalid={!!errors.name}
          disabled={isLoading}
          placeholder="e.g., Nginx Alpine"
        />
        {errors.name && (
          <p className="text-destructive text-sm" id="name-error">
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
          {...register("containerImage")}
          aria-describedby={
            errors.containerImage ? "containerImage-error" : undefined
          }
          aria-invalid={!!errors.containerImage}
          disabled={isLoading}
          placeholder="e.g., nginx:alpine"
        />
        {errors.containerImage && (
          <p className="text-destructive text-sm" id="containerImage-error">
            {errors.containerImage.message}
          </p>
        )}

        {/* Image Suggestions */}
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="text-muted-foreground text-sm">Quick select:</span>
          {DOCKER_IMAGE_SUGGESTIONS.map((suggestion) => (
            <button
              className="rounded border border-input px-2 py-1 text-sm transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
              disabled={isLoading}
              key={suggestion.value}
              onClick={() => handleImageSuggestion(suggestion.value)}
              type="button"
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
          {...register("route")}
          aria-describedby={errors.route ? "route-error" : undefined}
          aria-invalid={!!errors.route}
          disabled={isLoading}
          placeholder="/"
        />
        {errors.route && (
          <p className="text-destructive text-sm" id="route-error">
            {errors.route.message}
          </p>
        )}
        <p className="text-muted-foreground text-sm">
          The path to test (must start with /)
        </p>
      </div>

      {/* Advanced Options Toggle */}
      <div>
        <button
          className="font-medium text-primary text-sm hover:underline"
          onClick={() => setShowAdvanced(!showAdvanced)}
          type="button"
        >
          {showAdvanced ? "− Hide" : "+ Show"} Advanced Container Options
        </button>
      </div>

      {/* Container Options (Advanced) */}
      {showAdvanced && (
        <div className="space-y-2">
          <Label htmlFor="containerOptions">Container Options (JSON)</Label>
          <textarea
            id="containerOptions"
            {...register("containerOptions")}
            aria-describedby={
              errors.containerOptions ? "containerOptions-error" : undefined
            }
            aria-invalid={!!errors.containerOptions}
            className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isLoading}
            placeholder='{\n  "memory": "512m",\n  "cpus": 1\n}'
            rows={6}
          />
          {errors.containerOptions && (
            <p className="text-destructive text-sm" id="containerOptions-error">
              {errors.containerOptions.message}
            </p>
          )}
          <p className="text-muted-foreground text-sm">
            Optional Docker container resource constraints in JSON format
          </p>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex justify-end gap-3">
        <Button
          disabled={isLoading}
          onClick={onCancel}
          type="button"
          variant="outline"
        >
          Cancel
        </Button>
        <Button disabled={isLoading} type="submit">
          {isLoading
            ? "Saving..."
            : initialData
              ? "Update Server"
              : "Register Server"}
        </Button>
      </div>
    </form>
  );
}
