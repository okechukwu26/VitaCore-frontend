import {
  BedDouble,
  CheckCircle2,
  UserCheck,
  Wrench,
  SlidersHorizontal,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface KpiStatsProps {
  totalBeds: number;
  availableCount: number;
  occupiedCount: number;
  maintenanceCount: number;
  occupancyRate: number;
}

function StatCard({
  icon,
  label,
  value,
  valueClassName,
  iconWrapClassName,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  valueClassName?: string;
  iconWrapClassName?: string;
}) {
  return (
    <Card className="border-border bg-card">
      <CardContent className="p-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p
            className={`text-2xl font-semibold mt-1 ${valueClassName ?? "text-foreground"}`}
          >
            {value}
          </p>
        </div>
        <div
          className={`flex size-9 items-center justify-center rounded-lg ${
            iconWrapClassName ?? "bg-accent text-primary"
          }`}
        >
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}

export function KpiStats({
  totalBeds,
  availableCount,
  occupiedCount,
  maintenanceCount,
  occupancyRate,
}: KpiStatsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <StatCard
        icon={<BedDouble className="size-4" />}
        label="Total Beds"
        value={totalBeds}
      />
      <StatCard
        icon={<CheckCircle2 className="size-4" />}
        label="Available"
        value={availableCount}
        valueClassName="text-success"
        iconWrapClassName="bg-success-subtle text-success"
      />
      <StatCard
        icon={<UserCheck className="size-4" />}
        label="Occupied"
        value={occupiedCount}
        valueClassName="text-destructive"
        iconWrapClassName="bg-destructive-subtle text-destructive"
      />
      <StatCard
        icon={<Wrench className="size-4" />}
        label="Maintenance"
        value={maintenanceCount}
        valueClassName="text-warning"
        iconWrapClassName="bg-warning-subtle text-warning"
      />
      <StatCard
        icon={<SlidersHorizontal className="size-4" />}
        label="Occupancy Rate"
        value={`${occupancyRate}%`}
        iconWrapClassName="bg-info-subtle text-info"
      />
    </div>
  );
}
