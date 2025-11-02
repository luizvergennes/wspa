/**
 * ServerCard Component
 *
 * Displays detailed server configuration information with:
 * - All server properties in a readable format
 * - Edit mode toggle
 * - Container options display (if provided)
 */

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatAbsoluteTime } from '@/lib/utils/formatters';
import type { ServerConfig } from '@/lib/types/api';

/**
 * ServerCard Props
 */
interface ServerCardProps {
  server: ServerConfig;
  onEdit?: () => void;
  onDelete?: () => void;
  showActions?: boolean;
}

/**
 * Get display name for known Docker images
 */
function getImageDisplayName(containerImage: string): string {
  const image = containerImage.toLowerCase();

  if (image.includes('nginx')) return 'Nginx Web Server';
  if (image.includes('apache') || image.includes('httpd')) return 'Apache HTTP Server';
  if (image.includes('litespeed')) return 'OpenLiteSpeed Web Server';
  if (image.includes('caddy')) return 'Caddy Web Server';
  if (image.includes('tomcat')) return 'Apache Tomcat';
  if (image.includes('node')) return 'Node.js Server';

  return 'Custom Docker Container';
}

/**
 * ServerCard Component
 */
export function ServerCard({
  server,
  onEdit,
  onDelete,
  showActions = true,
}: ServerCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-2xl">{server.name}</CardTitle>
            <CardDescription className="mt-2">
              {getImageDisplayName(server.containerImage)}
            </CardDescription>
          </div>
          {showActions && (
            <div className="flex gap-2">
              {onEdit && (
                <Button variant="outline" onClick={onEdit}>
                  Edit
                </Button>
              )}
              {onDelete && (
                <Button variant="destructive" onClick={onDelete}>
                  Delete
                </Button>
              )}
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Container Configuration */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Container Configuration</h3>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Container Image */}
            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-muted-foreground">
                Container Image
              </dt>
              <dd className="mt-1 font-mono text-sm bg-muted px-3 py-2 rounded">
                {server.containerImage}
              </dd>
            </div>

            {/* Route */}
            <div>
              <dt className="text-sm font-medium text-muted-foreground">Test Route</dt>
              <dd className="mt-1 font-mono text-lg font-semibold">
                {server.route}
              </dd>
            </div>

            {/* Container Options */}
            {server.containerOptions && (
              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-muted-foreground">
                  Container Options
                </dt>
                <dd className="mt-1">
                  <pre className="font-mono text-xs bg-muted p-3 rounded overflow-x-auto">
                    {JSON.stringify(server.containerOptions, null, 2)}
                  </pre>
                </dd>
              </div>
            )}
          </dl>
        </div>

        {/* Metadata Section */}
        <div className="border-t pt-4">
          <h3 className="text-lg font-semibold mb-3">Metadata</h3>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-muted-foreground">Server ID</dt>
              <dd className="mt-1 font-mono text-sm">{server.id}</dd>
            </div>

            <div>
              <dt className="text-sm font-medium text-muted-foreground">Created</dt>
              <dd className="mt-1 text-sm">{formatAbsoluteTime(server.createdAt)}</dd>
            </div>

            {server.updatedAt !== server.createdAt && (
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Last Updated
                </dt>
                <dd className="mt-1 text-sm">
                  {formatAbsoluteTime(server.updatedAt)}
                </dd>
              </div>
            )}
          </dl>
        </div>

        {/* Testing Information */}
        <div className="border-t pt-4">
          <h3 className="text-lg font-semibold mb-3">Testing Information</h3>
          <div className="rounded-lg bg-muted p-4">
            <p className="text-sm text-muted-foreground mb-2">
              When used in a test run, this configuration will:
            </p>
            <ul className="text-sm space-y-1 ml-4 list-disc">
              <li>
                Launch a Docker container using{' '}
                <code className="text-xs bg-background px-1 py-0.5 rounded">
                  {server.containerImage}
                </code>
              </li>
              <li>
                Execute load tests against{' '}
                <code className="text-xs bg-background px-1 py-0.5 rounded">
                  {server.route}
                </code>
              </li>
              {server.containerOptions && (
                <li>Apply custom container resource constraints and options</li>
              )}
              <li>Automatically clean up the container after test completion</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
