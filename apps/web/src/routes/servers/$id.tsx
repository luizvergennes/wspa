/**
 * Server Detail/Edit Route
 *
 * Displays server details with option to edit
 */

import { useState } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { ServerCard } from '@/components/cards/ServerCard';
import { ServerForm } from '@/components/forms/ServerForm';
import {
  useServer,
  useUpdateServer,
  useDeleteServer,
} from '@/lib/hooks/useServers';
import type { ServerFormData } from '@/lib/utils/validators';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/servers/$id')({
  component: ServerDetailComponent,
});

function ServerDetailComponent() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);

  const { data: server, isLoading } = useServer(id);
  const updateServer = useUpdateServer();
  const deleteServer = useDeleteServer();

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleUpdate = async (data: ServerFormData) => {
    // Parse containerOptions JSON if provided
    const serverInput = {
      name: data.name,
      containerImage: data.containerImage,
      route: data.route,
      containerOptions: data.containerOptions
        ? JSON.parse(data.containerOptions)
        : undefined,
    };

    await updateServer.mutateAsync({ id, data: serverInput });
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this server? This cannot be undone.')) {
      return;
    }

    await deleteServer.mutateAsync(id);
    navigate({ to: '/servers' });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-4">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!server) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Server Not Found</h1>
          <p className="text-muted-foreground mb-4">
            The server you're looking for doesn't exist or has been deleted.
          </p>
          <Button onClick={() => navigate({ to: '/servers' })}>
            Back to Servers
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Breadcrumb */}
        <div className="mb-6">
          <button
            onClick={() => navigate({ to: '/servers' })}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to Servers
          </button>
        </div>

        {isEditing ? (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">Edit Server</h1>
              <p className="text-muted-foreground">
                Update the configuration for this server
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Server Configuration</CardTitle>
                <CardDescription>
                  Modify the Docker container and routing configuration
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ServerForm
                  initialData={server}
                  onSubmit={handleUpdate}
                  onCancel={handleCancelEdit}
                  isLoading={updateServer.isPending}
                />
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">Server Details</h1>
              <p className="text-muted-foreground">
                View and manage this server configuration
              </p>
            </div>

            <ServerCard
              server={server}
              onEdit={handleEdit}
              onDelete={handleDelete}
              showActions
            />
          </>
        )}
      </div>
    </div>
  );
}
