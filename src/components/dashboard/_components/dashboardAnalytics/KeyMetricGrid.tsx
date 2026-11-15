import { memo, useMemo } from "react";
import { BedDouble, CreditCard, UserCheck, Users } from "lucide-react";
import { MetricCard } from "./MetricCard";
import { DashboardOverviewMetrics } from "@/interface/overview";

interface KeyMetricsGridProps {
  revenue: DashboardOverviewMetrics["revenue"];
  patients: DashboardOverviewMetrics["patients"];
  staff: DashboardOverviewMetrics["staff"];
  beds: DashboardOverviewMetrics["beds"];
}
interface Metrics {
  title: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral" | undefined;
  icon: any;
  iconClassName: string;
}

function KeyMetricsGridImpl({
  revenue,
  patients,
  staff,
  beds,
}: KeyMetricsGridProps) {
  const currencySymbol = revenue.currency === "NGN" ? "₦" : "$";

  const metrics: Metrics[] = useMemo(
    () => [
      {
        title: "Monthly Revenue",
        value: `${currencySymbol}${revenue.currentMonthTotal.toLocaleString()}`,
        change: `${revenue.percentChange >= 0 ? "+" : ""}${revenue.percentChange}% vs last month`,
        trend: Number(revenue?.percentChange ?? 0) >= 0 ? "up" : "down",
        icon: CreditCard,
        iconClassName:
          "from-emerald-500/20 to-teal-500/10 text-success dark:text-success",
      },
      {
        title: "Registered Patients",
        value: patients.totalRegistered.toLocaleString(),
        change: `+${patients.newThisWeek} new this week`,
        trend: "up",
        icon: Users,
        iconClassName:
          "from-sky-500/20 to-blue-500/10 text-info dark:text-info",
      },
      {
        title: "Active Staff Accounts",
        value: `${staff.activeCount} / ${staff.planLimit ?? "—"}`,
        change: `${staff.utilizationPercent ?? 0}% quota utilized`,
        trend: "neutral",
        icon: UserCheck,
        iconClassName:
          "from-violet-500/20 to-purple-500/10 text-info dark:text-info",
      },
      {
        title: "Bed Occupancy Rate",
        value: `${beds.occupancyPercent}%`,
        change: `${beds.occupied} of ${beds.total} beds active`,
        trend: "up",
        icon: BedDouble,
        iconClassName:
          "from-amber-500/20 to-orange-500/10 text-warning dark:text-warning",
      },
    ],
    [
      revenue,
      patients.totalRegistered,
      patients.newThisWeek,
      staff.activeCount,
      staff.planLimit,
      staff.utilizationPercent,
      beds.occupancyPercent,
      beds.occupied,
      beds.total,
      currencySymbol,
    ],
  );

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {metrics.map((m) => (
        <MetricCard key={m.title} {...m} />
      ))}
    </div>
  );
}

export const KeyMetricsGrid = memo(KeyMetricsGridImpl);
