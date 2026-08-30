import { memo, useCallback } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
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
import { EmptyChartState } from "./EmptyChartState";
import { DashboardOverviewMetrics } from "@/interface/overview";

interface RevenueTrendChartProps {
  dailyTrend: DashboardOverviewMetrics["revenue"]["dailyTrend"];
  currencySymbol: string;
}

function RevenueTrendChartImpl({
  dailyTrend,
  currencySymbol,
}: RevenueTrendChartProps) {
  const formatTooltip = useCallback(
    (value: any) =>
      [`${currencySymbol}${value.toLocaleString()}`, "Revenue"] as [
        string,
        string,
      ],
    [currencySymbol],
  );

  return (
    <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
      <CardHeader>
        <CardTitle className="text-sm font-bold">Revenue Trend</CardTitle>
        <CardDescription className="text-xs">
          Daily collections this month
        </CardDescription>
      </CardHeader>
      <CardContent className="h-[220px]">
        {dailyTrend.length === 0 ? (
          <EmptyChartState label="No revenue data yet" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyTrend}>
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="var(--color-emerald-500, #10b981)"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--color-emerald-500, #10b981)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                opacity={0.15}
              />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip formatter={formatTooltip} />
              <Area
                type="monotone"
                dataKey="total"
                stroke="#10b981"
                fill="url(#revenueFill)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export const RevenueTrendChart = memo(RevenueTrendChartImpl);
