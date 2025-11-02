/**
 * ResponseTimeChart Component
 *
 * Bar chart showing response time distribution using Recharts
 * Displays histogram of response times across different buckets
 */

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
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

interface ResponseTimeChartProps {
  data: {
    requestsPerSecond?: number;
    avgResponseTime?: number;
    p95ResponseTime?: number;
    p99ResponseTime?: number;
    totalRequests?: number;
  } | null;
}

/**
 * Generate histogram data from metrics
 * Since we don't have raw response times, we'll create buckets based on percentiles
 */
function generateHistogramData(
  metrics: NonNullable<ResponseTimeChartProps["data"]>
) {
  const avg = metrics.avgResponseTime || 0;
  const p95 = metrics.p95ResponseTime || 0;
  const p99 = metrics.p99ResponseTime || 0;

  // Create buckets based on the percentile data
  const buckets = [
    {
      range: "< Avg",
      requests: Math.floor((metrics.totalRequests || 0) * 0.5),
      avgTime: avg * 0.7,
    },
    {
      range: "Avg - P95",
      requests: Math.floor((metrics.totalRequests || 0) * 0.45),
      avgTime: (avg + p95) / 2,
    },
    {
      range: "P95 - P99",
      requests: Math.floor((metrics.totalRequests || 0) * 0.04),
      avgTime: (p95 + p99) / 2,
    },
    {
      range: "> P99",
      requests: Math.floor((metrics.totalRequests || 0) * 0.01),
      avgTime: p99 * 1.2,
    },
  ];

  return buckets;
}

export function ResponseTimeChart({ data }: ResponseTimeChartProps) {
  if (!(data && data.totalRequests)) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Response Time Distribution</CardTitle>
          <CardDescription>
            Bar chart showing request distribution across response time ranges
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-center justify-center text-muted-foreground">
            No data available for response time distribution
          </div>
        </CardContent>
      </Card>
    );
  }

  const histogramData = generateHistogramData(data);

  // Get computed foreground color for SVG elements
  const foregroundHsl = "currentColor";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Response Time Distribution</CardTitle>
        <CardDescription>
          Request distribution across response time ranges
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer height={300} width="100%">
          <BarChart
            data={histogramData}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid className="stroke-muted" strokeDasharray="3 3" />
            <XAxis className="text-xs" dataKey="range" />
            <YAxis
              className="text-xs"
              label={{ value: "Requests", angle: -90, position: "insideLeft" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
              }}
              cursor={{
                fill: "var(--muted)",
              }}
              formatter={(value: number, name: string) => {
                if (name === "requests") {
                  return [value, "Requests"];
                }
                if (name === "avgTime") {
                  return [`${value.toFixed(2)}ms`, "Avg Response Time"];
                }
                return [value, name];
              }}
            />
            <Legend />
            <Bar
              dataKey="requests"
              fill={foregroundHsl}
              name="Requests"
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>

        {/* Summary Statistics */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-t pt-4 md:grid-cols-4">
          <div className="text-center">
            <div className="text-muted-foreground text-sm">Average</div>
            <div className="font-semibold text-lg">
              {data.avgResponseTime?.toFixed(2)}ms
            </div>
          </div>
          <div className="text-center">
            <div className="text-muted-foreground text-sm">P95</div>
            <div className="font-semibold text-lg">
              {data.p95ResponseTime?.toFixed(2)}ms
            </div>
          </div>
          <div className="text-center">
            <div className="text-muted-foreground text-sm">P99</div>
            <div className="font-semibold text-lg">
              {data.p99ResponseTime?.toFixed(2)}ms
            </div>
          </div>
          <div className="text-center">
            <div className="text-muted-foreground text-sm">Total Requests</div>
            <div className="font-semibold text-lg">
              {data.totalRequests?.toLocaleString()}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
