import { CheckCircle2, MapPinOff, UserCheck, UserX, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { staffDepartment, staffLocation, type StaffProfile } from "./types";

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: number;
  hint: string;
  icon: LucideIcon;
  tone?: "default" | "success" | "warning";
}) {
  const toneClasses = {
    default: {
      card: "border-border",
      text: "",
      icon: "text-muted-foreground",
      hint: "text-muted-foreground",
    },
    success: {
      card: "border-success bg-success-subtle",
      text: "text-success dark:text-success",
      icon: "text-success",
      hint: "text-success/80",
    },
    warning: {
      card: "border-warning bg-warning-subtle",
      text: "text-warning dark:text-warning",
      icon: "text-warning",
      hint: "text-warning/80",
    },
  }[tone];

  return (
    <Card className={`${toneClasses.card} shadow-xs`}>
      <CardHeader className="pb-2">
        <CardDescription
          className={`flex items-center justify-between text-xs ${toneClasses.text}`}
        >
          <span>{label}</span>
          <Icon className={`h-4 w-4 ${toneClasses.icon}`} />
        </CardDescription>
        <CardTitle className={`text-2xl font-bold ${toneClasses.text}`}>
          {value}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`text-xs ${toneClasses.hint}`}>{hint}</div>
      </CardContent>
    </Card>
  );
}

// `total` is the server-side count across all pages (respecting filters).
// The other cards can only see the current page; for whole-tenant numbers have the API return stats.
export function StaffSummaryCards({
  staff,
  total,
}: {
  staff: StaffProfile[];
  total: number;
}) {
  console.log(staff);
  const active = staff.filter((s) => s.isActive).length;
  const unassigned = staff.filter(
    (s) => !staffLocation(s) || !staffDepartment(s),
  ).length;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Total Personnel"
        value={total}
        hint="Across all pages"
        icon={Users}
      />
      <StatCard
        label="Active"
        value={active}
        hint="On this page"
        icon={CheckCircle2}
        tone="success"
      />
      <StatCard
        label="Inactive"
        value={staff.length - active}
        hint="On this page"
        icon={UserX}
      />
      <StatCard
        label="Unassigned"
        value={unassigned}
        hint="On this page · no location or dept"
        icon={unassigned > 0 ? MapPinOff : UserCheck}
        tone={unassigned > 0 ? "warning" : "default"}
      />
    </div>
  );
}
