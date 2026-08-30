import { memo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DashboardOverviewMetrics } from "@/interface/overview";

interface DepartmentsGridProps {
  departments: DashboardOverviewMetrics["departments"];
}

function DepartmentsGridImpl({ departments }: DepartmentsGridProps) {
  return (
    <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-sm font-bold">
          Clinical Departments
        </CardTitle>
        <CardDescription className="text-xs">
          Current throughput across hospital wings and clinics
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2">
          {departments.map((dept) => (
            <div
              key={dept.name}
              className="rounded-xl border border-border/50 bg-background/50 p-3.5 space-y-1 hover:border-primary/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <p className="font-semibold text-xs text-foreground">
                  {dept.name}
                </p>
                <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                  {dept.status}
                </span>
              </div>
              <p className="text-xs text-muted-foreground font-medium">
                {dept.activePatients} active patients
              </p>
              <p className="text-[11px] text-muted-foreground/75">
                {dept.staffCount} staff assigned
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export const DepartmentsGrid = memo(DepartmentsGridImpl);
