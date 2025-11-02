/**
 * ServerList Component
 *
 * Displays all server configurations with:
 * - Search/filter functionality
 * - Click to view details
 * - Edit and delete actions
 * - Loading skeleton
 * - Empty state
 * - Container icons for known images
 */

import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatRelativeTime } from '@/lib/utils/formatters';
import type { ServerConfig } from '@/lib/types/api';

/**
 * ServerList Props
 */
interface ServerListProps {
  servers: ServerConfig[];
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

/**
 * Loading Skeleton Component
 */
function ServerListSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardHeader>
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-24" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

/**
 * Empty State Component
 */
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-4 rounded-full bg-muted p-6">
        <span className="text-4xl">🖥️</span>
      </div>
      <h3 className="mb-2 font-semibold text-lg">No servers found</h3>
      <p className="mb-4 text-muted-foreground">
        Register your first server to start performance testing
      </p>
      <Link to="/servers/create">
        <Button>Register Server</Button>
      </Link>
    </div>
  );
}

/**
 * Get icon/emoji for known Docker images
 */
function getServerIcon(containerImage: string): string {
  const image = containerImage.toLowerCase();

  if (image.includes('nginx')) return '🟢'; // Nginx
  if (image.includes('apache') || image.includes('httpd')) return '🪶'; // Apache
  if (image.includes('litespeed')) return '⚡'; // LiteSpeed
  if (image.includes('caddy')) return '🔷'; // Caddy
  if (image.includes('tomcat')) return '🐱'; // Tomcat
  if (image.includes('node')) return '🟩'; // Node.js

  return '🐳'; // Default Docker icon
}

/**
 * ServerList Component
 */
export function ServerList({
  servers,
  onSelect,
  onDelete,
  isLoading = false,
}: ServerListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filter servers by search query
  const filteredServers = servers.filter(
    (server) =>
      server.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      server.containerImage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this server? This cannot be undone.')) {
      return;
    }

    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return <ServerListSkeleton />;
  }

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <Input
            type="search"
            placeholder="Search servers by name or image..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-md"
          />
        </div>
        <Link to="/servers/create">
          <Button>+ Register Server</Button>
        </Link>
      </div>

      {/* Server List */}
      {filteredServers.length === 0 ? (
        searchQuery ? (
          <div className="py-8 text-center text-muted-foreground">
            No servers match your search query
          </div>
        ) : (
          <EmptyState />
        )
      ) : (
        <div className="space-y-4">
          {filteredServers.map((server) => (
            <Card
              key={server.id}
              className="cursor-pointer transition-colors hover:bg-accent"
              onClick={() => onSelect(server.id)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <span className="text-3xl" aria-hidden="true">
                      {getServerIcon(server.containerImage)}
                    </span>
                    <div className="flex-1">
                      <CardTitle>{server.name}</CardTitle>
                      <CardDescription className="mt-1 font-mono text-xs">
                        {server.containerImage}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                    <Link to={`/servers/${server.id}`}>
                      <Button size="sm" variant="outline">
                        Edit
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(server.id)}
                      disabled={deletingId === server.id}
                      title="Delete server"
                    >
                      {deletingId === server.id ? 'Deleting...' : 'Delete'}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <div>
                    <span className="font-medium">Route:</span>{' '}
                    <code className="text-xs bg-muted px-1 py-0.5 rounded">
                      {server.route}
                    </code>
                  </div>
                  {server.containerOptions && (
                    <div className="flex items-center gap-1">
                      <span className="font-medium">Options:</span>
                      <span className="rounded-full px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                        Custom
                      </span>
                    </div>
                  )}
                  <div className="ml-auto">
                    <span className="font-medium">Created:</span>{' '}
                    {formatRelativeTime(server.createdAt)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
