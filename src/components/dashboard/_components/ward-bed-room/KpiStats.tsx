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
    <Card className="glass-card border-border/60 bg-card/60">
      <CardContent className="p-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p
            className={`text-2xl font-extrabold mt-1 ${valueClassName ?? "text-foreground"}`}
          >
            {value}
          </p>
        </div>
        <div
          className={`flex size-9 items-center justify-center rounded-lg ${
            iconWrapClassName ?? "bg-primary/10 text-primary"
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
        valueClassName="text-emerald-600"
        iconWrapClassName="bg-emerald-500/10 text-emerald-600"
      />
      <StatCard
        icon={<UserCheck className="size-4" />}
        label="Occupied"
        value={occupiedCount}
        valueClassName="text-rose-600"
        iconWrapClassName="bg-rose-500/10 text-rose-600"
      />
      <StatCard
        icon={<Wrench className="size-4" />}
        label="Maintenance"
        value={maintenanceCount}
        valueClassName="text-amber-600"
        iconWrapClassName="bg-amber-500/10 text-amber-600"
      />
      <StatCard
        icon={<SlidersHorizontal className="size-4" />}
        label="Occupancy Rate"
        value={`${occupancyRate}%`}
        iconWrapClassName="bg-purple-500/10 text-purple-600"
      />
    </div>
  );
}
