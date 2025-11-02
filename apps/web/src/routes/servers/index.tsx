/**
 * Servers Index Route
 *
 * Displays list of all servers with:
 * - Search and filter functionality
 * - Create, edit, delete actions
 * - Navigation to server details
 */

import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { ServerList } from '@/components/lists/ServerList';
import { useServers, useDeleteServer } from '@/lib/hooks/useServers';

export const Route = createFileRoute('/servers/')({
  component: ServersIndexComponent,
  head: () => ({
    meta: [
      {
        title: 'Servers - WSPA',
      },
      {
        name: 'description',
        content: 'Manage server configurations for web server performance testing',
      },
    ],
  }),
});

function ServersIndexComponent() {
  const navigate = useNavigate();
  const { data: servers = [], isLoading } = useServers();
  const deleteServer = useDeleteServer();

  const handleSelect = (id: string) => {
    navigate({ to: `/servers/${id}` });
  };

  const handleDelete = async (id: string) => {
    await deleteServer.mutateAsync(id);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="mb-2 font-bold text-3xl">Servers</h1>
        <p className="text-muted-foreground">
          Register and manage web server configurations for performance testing
        </p>
      </div>

      <ServerList
        servers={servers}
        onSelect={handleSelect}
        onDelete={handleDelete}
        isLoading={isLoading}
      />
    </div>
  );
}
