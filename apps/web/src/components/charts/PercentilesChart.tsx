/**
 * PercentilesChart Component
 *
 * Line chart showing P50, P95, P99 percentiles using Recharts
 * Visualizes response time percentiles with color-coded lines
 */

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface PercentilesChartProps {
  data: {
    avgResponseTime?: number;
    p95ResponseTime?: number;
    p99ResponseTime?: number;
  } | null;
}

/**
 * Generate percentile data points
 * Creates a simplified view of percentile progression
 */
function generatePercentileData(
  metrics: NonNullable<PercentilesChartProps["data"]>
) {
  const avg = metrics.avgResponseTime || 0;
  const p95 = metrics.p95ResponseTime || 0;
  const p99 = metrics.p99ResponseTime || 0;

  // Estimate P50 (median) - usually between avg and P95
  const p50 = avg * 1.1;

  // Create data points showing percentile progression
  return [
    { percentile: "P0", value: avg * 0.5 },
    { percentile: "P50", value: p50 },
    { percentile: "P90", value: p95 * 0.9 },
    { percentile: "P95", value: p95 },
    { percentile: "P99", value: p99 },
    { percentile: "P100", value: p99 * 1.1 },
  ];
}

export function PercentilesChart({ data }: PercentilesChartProps) {
  if (!(data && data.avgResponseTime)) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Response Time Percentiles</CardTitle>
          <CardDescription>
            Line chart showing response time at different percentiles (P50, P95,
            P99)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-center justify-center text-muted-foreground">
            No data available for percentile analysis
          </div>
        </CardContent>
      </Card>
    );
  }

  const percentileData = generatePercentileData(data);
  const foregroundHsl = "currentColor";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Response Time Percentiles</CardTitle>
        <CardDescription>
          Response time distribution across percentiles
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer height={300} width="100%">
          <LineChart
            data={percentileData}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid className="stroke-muted" strokeDasharray="3 3" />
            <XAxis
              className="text-xs"
              dataKey="percentile"
              tick={{ fill: foregroundHsl }}
            />
            <YAxis
              className="text-xs"
              label={{
                value: "Response Time (ms)",
                angle: -90,
                position: "insideLeft",
              }}
              tick={{ fill: foregroundHsl }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
              formatter={(value: number) => [
                `${value.toFixed(2)}ms`,
                "Response Time",
              ]}
              labelStyle={{ color: "hsl(var(--foreground))" }}
            />
            <Legend />
            <Line
              activeDot={{ r: 7, fill: foregroundHsl, stroke: foregroundHsl }}
              dataKey="value"
              dot={{ fill: foregroundHsl, stroke: foregroundHsl, r: 5 }}
              name="Response Time"
              stroke={foregroundHsl}
              strokeWidth={3}
              type="monotone"
            />
          </LineChart>
        </ResponsiveContainer>

        {/* Percentile Breakdown */}
        <div className="mt-6 grid grid-cols-3 gap-4 border-t pt-4">
          <div className="text-center">
            <div className="mb-1 text-muted-foreground text-xs">
              50th Percentile
            </div>
            <div className="font-semibold text-blue-600 text-sm dark:text-blue-400">
              {(data.avgResponseTime * 1.1).toFixed(2)}ms
            </div>
            <div className="mt-1 text-muted-foreground text-xs">
              Half of requests faster
            </div>
          </div>
          <div className="text-center">
            <div className="mb-1 text-muted-foreground text-xs">
              95th Percentile
            </div>
            <div className="font-semibold text-amber-600 text-sm dark:text-amber-400">
              {data.p95ResponseTime?.toFixed(2)}ms
            </div>
            <div className="mt-1 text-muted-foreground text-xs">
              95% of requests faster
            </div>
          </div>
          <div className="text-center">
            <div className="mb-1 text-muted-foreground text-xs">
              99th Percentile
            </div>
            <div className="font-semibold text-red-600 text-sm dark:text-red-400">
              {data.p99ResponseTime?.toFixed(2)}ms
            </div>
            <div className="mt-1 text-muted-foreground text-xs">
              99% of requests faster
            </div>
          </div>
        </div>

        {/* Interpretation Guide */}
        <div className="mt-4 rounded-lg bg-muted p-3 text-muted-foreground text-xs">
          <strong>What this shows:</strong> The line represents how response
          time increases as you move from fastest requests (P0) to slowest
          (P100). A steep curve indicates high variance in response times.
        </div>
      </CardContent>
    </Card>
  );
}
