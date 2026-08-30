import { memo } from "react";
import {
  Bar,
  BarChart,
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

interface PatientGrowthChartProps {
  growthTrend: DashboardOverviewMetrics["patients"]["growthTrend"];
}

function PatientGrowthChartImpl({ growthTrend }: PatientGrowthChartProps) {
  return (
    <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
      <CardHeader>
        <CardTitle className="text-sm font-bold">Patient Growth</CardTitle>
        <CardDescription className="text-xs">
          New registrations, last 30 days
        </CardDescription>
      </CardHeader>
      <CardContent className="h-[220px]">
        {growthTrend.length === 0 ? (
          <EmptyChartState label="No patient data yet" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={growthTrend}>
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
                width={30}
              />
              <Tooltip />
              <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export const PatientGrowthChart = memo(PatientGrowthChartImpl);
