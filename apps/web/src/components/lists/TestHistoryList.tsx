/**
 * TestHistoryList Component
 *
 * Displays historical test runs with advanced filtering:
 * - Filter by benchmark
 * - Filter by server
 * - Filter by status
 * - Filter by date range
 * - Multi-select for comparison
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
import { Checkbox } from '@/components/ui/checkbox';
import { TestRunStatusBadge } from '@/components/lists/TestRunList';
import { Skeleton } from '@/components/ui/skeleton';

interface TestHistoryListProps {
  testRuns: TestRun[];
  benchmarks?: Array<{ id: string; name: string }>;
  servers?: Array<{ id: string; name: string }>;
  isLoading?: boolean;
}

export function TestHistoryList({
  testRuns,
  benchmarks = [],
  servers = [],
  isLoading = false,
}: TestHistoryListProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [benchmarkFilter, setBenchmarkFilter] = useState<string>('ALL');
  const [serverFilter, setServerFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<TestRunStatus | 'ALL'>('ALL');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  // Apply filters
  const filteredTestRuns = testRuns.filter((testRun) => {
    const matchesSearch =
      testRun.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      testRun.benchmarkId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      testRun.serverId.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesBenchmark =
      benchmarkFilter === 'ALL' || testRun.benchmarkId === benchmarkFilter;

    const matchesServer = serverFilter === 'ALL' || testRun.serverId === serverFilter;

    const matchesStatus = statusFilter === 'ALL' || testRun.status === statusFilter;

    return matchesSearch && matchesBenchmark && matchesServer && matchesStatus;
  });

  // Toggle selection
  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  // Handle comparison
  const handleCompare = () => {
    if (selectedIds.size < 2) {
      alert('Please select at least 2 test runs to compare');
      return;
    }

    const ids = Array.from(selectedIds).join(',');
    navigate({ to: '/history/compare', search: { ids } });
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Input
          type="search"
          placeholder="Search test runs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <Select value={benchmarkFilter} onValueChange={setBenchmarkFilter}>
          <SelectTrigger>
            <SelectValue placeholder="All Benchmarks" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Benchmarks</SelectItem>
            {benchmarks.map((benchmark) => (
              <SelectItem key={benchmark.id} value={benchmark.id}>
                {benchmark.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={serverFilter} onValueChange={setServerFilter}>
          <SelectTrigger>
            <SelectValue placeholder="All Servers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Servers</SelectItem>
            {servers.map((server) => (
              <SelectItem key={server.id} value={server.id}>
                {server.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as TestRunStatus | 'ALL')}>
          <SelectTrigger>
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="FAILED">Failed</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Comparison Action */}
      {selectedIds.size > 0 && (
        <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
          <span className="text-sm">
            {selectedIds.size} test run{selectedIds.size !== 1 ? 's' : ''} selected
          </span>
          <Button onClick={handleCompare} disabled={selectedIds.size < 2}>
            Compare Selected ({selectedIds.size})
          </Button>
        </div>
      )}

      {/* Test List */}
      {filteredTestRuns.length === 0 ? (
        <div className="text-center py-12 border border-dashed rounded-lg">
          <p className="text-muted-foreground">
            {searchQuery || benchmarkFilter !== 'ALL' || serverFilter !== 'ALL' || statusFilter !== 'ALL'
              ? 'No test runs match your filters'
              : 'No test runs available'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTestRuns.map((testRun) => (
            <TestHistoryItem
              key={testRun.id}
              testRun={testRun}
              isSelected={selectedIds.has(testRun.id)}
              onToggleSelect={() => toggleSelection(testRun.id)}
              onClick={() => navigate({ to: `/test-runs/${testRun.id}` })}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface TestHistoryItemProps {
  testRun: TestRun;
  isSelected: boolean;
  onToggleSelect: () => void;
  onClick: () => void;
}

function TestHistoryItem({ testRun, isSelected, onToggleSelect, onClick }: TestHistoryItemProps) {
  const formattedDate = new Date(testRun.createdAt).toLocaleString();
  const duration = testRun.endTime && testRun.startTime
    ? Math.floor((new Date(testRun.endTime).getTime() - new Date(testRun.startTime).getTime()) / 1000)
    : null;

  return (
    <div
      className="border rounded-lg p-4 hover:bg-accent transition-colors"
      onClick={(e) => {
        // Don't navigate if clicking checkbox
        if ((e.target as HTMLElement).closest('button[role="checkbox"]')) {
          return;
        }
        onClick();
      }}
    >
      <div className="flex items-start gap-4">
        {/* Selection Checkbox */}
        <div className="flex items-center pt-1" onClick={(e) => e.stopPropagation()}>
          <Checkbox checked={isSelected} onCheckedChange={onToggleSelect} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 cursor-pointer">
          {/* Status and ID */}
          <div className="flex items-center gap-2 mb-2">
            <TestRunStatusBadge status={testRun.status} />
            <span className="text-sm text-muted-foreground font-mono truncate">
              {testRun.id}
            </span>
          </div>

          {/* Info */}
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

          {/* Timestamp */}
          <div className="text-xs text-muted-foreground mt-2">
            {formattedDate}
            {duration !== null && <> • Duration: {duration}s</>}
          </div>
        </div>

        {/* Quick Metrics */}
        {testRun.metrics && (
          <div className="hidden lg:flex flex-col items-end gap-1 text-sm">
            {testRun.metrics.requestsPerSecond !== undefined && (
              <div className="text-right">
                <span className="font-medium">{testRun.metrics.requestsPerSecond.toFixed(1)}</span>
                <span className="text-muted-foreground ml-1">req/s</span>
              </div>
            )}
            {testRun.metrics.avgResponseTime !== undefined && (
              <div className="text-right">
                <span className="font-medium">{testRun.metrics.avgResponseTime.toFixed(1)}</span>
                <span className="text-muted-foreground ml-1">ms avg</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
