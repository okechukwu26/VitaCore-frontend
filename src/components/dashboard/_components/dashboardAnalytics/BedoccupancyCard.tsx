import { memo, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardOverviewMetrics } from "@/interface/overview";

interface BedOccupancyCardProps {
  byWard: DashboardOverviewMetrics["beds"]["byWard"];
}

function BedOccupancyCardImpl({ byWard }: BedOccupancyCardProps) {
  const rows = useMemo(
    () =>
      byWard.map((w) => ({
        ...w,
        percent: w.total ? Math.round((w.occupied / w.total) * 100) : 0,
      })),
    [byWard],
  );

  return (
    <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
      <CardHeader>
        <CardTitle className="text-sm font-bold">
          Bed Occupancy by Ward
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.length === 0 && (
          <p className="text-xs text-muted-foreground">No ward data yet.</p>
        )}
        {rows.map((w) => (
          <div key={w.ward} className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-foreground">{w.ward}</span>
              <span className="text-muted-foreground">
                {w.occupied}/{w.total}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-muted/60 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-500"
                style={{ width: `${w.percent}%` }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export const BedOccupancyCard = memo(BedOccupancyCardImpl);
