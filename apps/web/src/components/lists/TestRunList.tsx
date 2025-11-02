/**
 * TestRunList Component
 *
 * Displays a list of test runs with:
 * - Status badges with color coding
 * - Search functionality
 * - Filter by status
 * - Loading states
 * - Click to view details
 */

import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import type { TestRun, TestRunStatus } from '@/lib/types/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

interface TestRunListProps {
  testRuns: TestRun[];
  isLoading?: boolean;
}

export function TestRunList({ testRuns, isLoading = false }: TestRunListProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TestRunStatus | 'ALL'>('ALL');

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  // Filter test runs by search query and status
  const filteredTestRuns = testRuns.filter((testRun) => {
    const matchesSearch =
      testRun.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      testRun.benchmarkId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      testRun.serverId.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || testRun.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4">
      {/* Search and Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Input
          type="search"
          placeholder="Search test runs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1"
        />
        <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as TestRunStatus | 'ALL')}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="RUNNING">Running</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="FAILED">Failed</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Test Run List */}
      {filteredTestRuns.length === 0 ? (
        <div className="text-center py-12 border border-dashed rounded-lg">
          <p className="text-muted-foreground">
            {searchQuery || statusFilter !== 'ALL'
              ? 'No test runs match your filters'
              : 'No test runs yet'}
          </p>
          {testRuns.length === 0 && (
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => navigate({ to: '/test-runs/create' })}
            >
              Start Your First Test
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTestRuns.map((testRun) => (
            <TestRunListItem
              key={testRun.id}
              testRun={testRun}
              onClick={() => navigate({ to: `/test-runs/${testRun.id}` })}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface TestRunListItemProps {
  testRun: TestRun;
  onClick: () => void;
}

function TestRunListItem({ testRun, onClick }: TestRunListItemProps) {
  const formattedDate = new Date(testRun.createdAt).toLocaleString();
  const hasMetrics = !!testRun.metrics;

  return (
    <div
      className="border rounded-lg p-4 hover:bg-accent cursor-pointer transition-colors"
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* Status and ID */}
          <div className="flex items-center gap-2 mb-2">
            <TestRunStatusBadge status={testRun.status} />
            <span className="text-sm text-muted-foreground font-mono truncate">
              {testRun.id}
            </span>
          </div>

          {/* Benchmark and Server Info */}
          <div className="text-sm space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Benchmark:</span>
              <span className="font-medium truncate">{testRun.benchmarkId}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Server:</span>
              <span className="font-medium truncate">{testRun.serverId}</span>
            </div>
          </div>

          {/* Timestamps */}
          <div className="text-xs text-muted-foreground mt-2">
            Created: {formattedDate}
            {testRun.startTime && (
              <> • Started: {new Date(testRun.startTime).toLocaleTimeString()}</>
            )}
            {testRun.endTime && (
              <> • Ended: {new Date(testRun.endTime).toLocaleTimeString()}</>
            )}
          </div>
        </div>

        {/* Quick Metrics Preview */}
        {hasMetrics && (
          <div className="hidden md:flex flex-col items-end gap-1 text-sm">
            {testRun.metrics.requestsPerSecond !== undefined && (
              <div className="text-right">
                <span className="font-medium">{testRun.metrics.requestsPerSecond.toFixed(2)}</span>
                <span className="text-muted-foreground ml-1">req/s</span>
              </div>
            )}
            {testRun.metrics.avgResponseTime !== undefined && (
              <div className="text-right">
                <span className="font-medium">{testRun.metrics.avgResponseTime.toFixed(2)}</span>
                <span className="text-muted-foreground ml-1">ms avg</span>
              </div>
            )}
            {testRun.metrics.successRate !== undefined && (
              <div className="text-right">
                <span className="font-medium">
                  {(testRun.metrics.successRate * 100).toFixed(2)}%
                </span>
                <span className="text-muted-foreground ml-1">success</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

interface TestRunStatusBadgeProps {
  status: TestRunStatus;
}

export function TestRunStatusBadge({ status }: TestRunStatusBadgeProps) {
  const statusConfig = {
    PENDING: {
      label: 'Pending',
      variant: 'secondary' as const,
      icon: '⏳',
    },
    RUNNING: {
      label: 'Running',
      variant: 'default' as const,
      icon: '▶️',
    },
    COMPLETED: {
      label: 'Completed',
      variant: 'default' as const,
      icon: '✅',
    },
    FAILED: {
      label: 'Failed',
      variant: 'destructive' as const,
      icon: '❌',
    },
    CANCELLED: {
      label: 'Cancelled',
      variant: 'outline' as const,
      icon: '⛔',
    },
  };

  const config = statusConfig[status];

  return (
    <Badge variant={config.variant}>
      <span className="mr-1">{config.icon}</span>
      {config.label}
    </Badge>
  );
}
