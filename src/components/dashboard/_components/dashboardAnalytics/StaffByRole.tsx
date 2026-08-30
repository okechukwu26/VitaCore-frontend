import { memo, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DashboardOverviewMetrics } from "@/interface/overview";

interface StaffByRoleCardProps {
  byRole: DashboardOverviewMetrics["staff"]["byRole"];
  activeCount: number;
}

function StaffByRoleCardImpl({ byRole, activeCount }: StaffByRoleCardProps) {
  const rows = useMemo(
    () =>
      byRole.map((r) => ({
        ...r,
        percent: activeCount ? Math.round((r.count / activeCount) * 100) : 0,
      })),
    [byRole, activeCount],
  );

  return (
    <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
      <CardHeader>
        <CardTitle className="text-sm font-bold">Staff by Role</CardTitle>
        <CardDescription className="text-xs">
          Active accounts, current headcount
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.length === 0 && (
          <p className="text-xs text-muted-foreground">No active staff yet.</p>
        )}
        {rows.map((r) => (
          <div key={r.role} className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-foreground">{r.role}</span>
              <span className="text-muted-foreground">{r.count}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-muted/60 overflow-hidden">
              <div
                className="h-full rounded-full bg-violet-500"
                style={{ width: `${r.percent}%` }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export const StaffByRoleCard = memo(StaffByRoleCardImpl);
