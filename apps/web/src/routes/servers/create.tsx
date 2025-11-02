/**
 * Server Create Route
 *
 * Form for creating new server configurations
 */

import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { ServerForm } from '@/components/forms/ServerForm';
import { useCreateServer } from '@/lib/hooks/useServers';
import type { ServerFormData } from '@/lib/utils/validators';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export const Route = createFileRoute('/servers/create')({
  component: ServerCreateComponent,
  head: () => ({
    meta: [
      {
        title: 'Register Server - WSPA',
      },
      {
        name: 'description',
        content: 'Register a new web server configuration for performance testing',
      },
    ],
  }),
});

function ServerCreateComponent() {
  const navigate = useNavigate();
  const createServer = useCreateServer();

  const handleSubmit = async (data: ServerFormData) => {
    // Parse containerOptions JSON if provided
    const serverInput = {
      name: data.name,
      containerImage: data.containerImage,
      route: data.route,
      containerOptions: data.containerOptions
        ? JSON.parse(data.containerOptions)
        : undefined,
    };

    await createServer.mutateAsync(serverInput);
    navigate({ to: '/servers' });
  };

  const handleCancel = () => {
    navigate({ to: '/servers' });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Register Server</h1>
          <p className="text-muted-foreground">
            Configure a new web server container for performance testing
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Server Configuration</CardTitle>
            <CardDescription>
              Define the Docker container and routing configuration for your server
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ServerForm
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              isLoading={createServer.isPending}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
