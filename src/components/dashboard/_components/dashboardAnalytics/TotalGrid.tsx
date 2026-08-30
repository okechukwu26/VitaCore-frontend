import { memo } from "react";
import { Building2, MapPin } from "lucide-react";
import { MetricCard } from "./MetricCard";

interface TotalsGridProps {
  locations: number;
  departments: number;
}

function TotalsGridImpl({ locations, departments }: TotalsGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <MetricCard
        title="Total Locations"
        value={locations}
        change="Active facility locations"
        icon={MapPin}
        iconClassName="from-indigo-500/20 to-blue-500/10 text-indigo-600 dark:text-indigo-400"
      />
      <MetricCard
        title="Total Departments"
        value={departments}
        change="Across all locations"
        icon={Building2}
        iconClassName="from-rose-500/20 to-pink-500/10 text-rose-600 dark:text-rose-400"
      />
    </div>
  );
}

export const TotalsGrid = memo(TotalsGridImpl);
