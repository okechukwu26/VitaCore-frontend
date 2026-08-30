import { memo } from "react";
import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface MetricCardProps {
  title: string;
  value: string | number;
  change?: string;
  trend?: "up" | "down" | "neutral" | undefined;
  icon: LucideIcon;
  iconClassName: string;
}

function MetricCardImpl({
  title,
  value,
  change,
  trend,
  icon: Icon,
  iconClassName,
}: MetricCardProps) {
  const TrendIcon = trend === "down" ? TrendingDown : TrendingUp;

  return (
    <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xs font-semibold text-muted-foreground">
          {title}
        </CardTitle>
        <div
          className={`flex size-8 items-center justify-center rounded-lg bg-gradient-to-br ${iconClassName}`}
        >
          <Icon className="size-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-extrabold text-foreground">{value}</div>
        {change && trend && (
          <p
            className={`mt-1 flex items-center text-xs font-medium ${
              trend === "down"
                ? "text-rose-600 dark:text-rose-400"
                : "text-emerald-600 dark:text-emerald-400"
            }`}
          >
            <TrendIcon className="size-3.5 mr-1" />
            {change}
          </p>
        )}
        {change && !trend && (
          <p className="mt-1 text-xs text-muted-foreground font-medium">
            {change}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

// Props are all primitives (string/number) except `icon`, which is a stable
// module-level reference (lucide-react exports), so the default shallow
// comparison in memo() is enough — no custom comparator needed.
export const MetricCard = memo(MetricCardImpl);
