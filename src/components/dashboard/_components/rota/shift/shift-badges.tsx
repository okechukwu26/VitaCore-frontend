// components/rota/shift-badges.tsx
import { Badge } from "@/components/ui/badge";
import type { ShiftStatus, ShiftType } from "@/lib/api/rota";
import { Clock, Moon, Sun, Sunset } from "lucide-react";

export function getShiftTypeBadge(
  type: ShiftType,
  customName?: string,
  customColor?: string,
) {
  if (customColor) {
    return (
      <span
        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold text-white shadow-sm"
        style={{ backgroundColor: customColor }}
      >
        {type === "MORNING" && <Sun className="w-3 h-3" />}
        {type === "AFTERNOON" && <Sunset className="w-3 h-3" />}
        {type === "NIGHT" && <Moon className="w-3 h-3" />}
        {type === "ON_CALL" && <Clock className="w-3 h-3" />}
        {customName || type}
      </span>
    );
  }

  switch (type) {
    case "MORNING":
      return (
        <Badge className="bg-info-subtle text-info dark:text-info border border-info gap-1 font-semibold">
          <Sun className="w-3 h-3" />
          {customName || "Morning"}
        </Badge>
      );
    case "AFTERNOON":
      return (
        <Badge className="bg-warning-subtle text-warning dark:text-warning border border-warning gap-1 font-semibold">
          <Sunset className="w-3 h-3" />
          {customName || "Afternoon"}
        </Badge>
      );
    case "NIGHT":
      return (
        <Badge className="bg-info-subtle text-info dark:text-info border border-purple-500/30 gap-1 font-semibold">
          <Moon className="w-3 h-3" />
          {customName || "Night"}
        </Badge>
      );
    case "ON_CALL":
      return (
        <Badge className="bg-success-subtle text-success dark:text-success border border-success gap-1 font-semibold">
          <Clock className="w-3 h-3" />
          {customName || "On-Call"}
        </Badge>
      );
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
}

export function getStatusBadge(status: ShiftStatus) {
  switch (status) {
    case "CONFIRMED":
      return (
        <Badge className="bg-success-subtle text-success border border-success">
          Confirmed
        </Badge>
      );
    case "SCHEDULED":
      return (
        <Badge className="bg-info-subtle text-info border border-info">
          Scheduled
        </Badge>
      );
    case "SWAP_REQUESTED":
      return (
        <Badge className="bg-warning-subtle text-warning border border-warning">
          Swap Requested
        </Badge>
      );
    case "COMPLETED":
      return (
        <Badge className="bg-slate-500/20 text-slate-600 border border-slate-500/30">
          Completed
        </Badge>
      );
    case "ABSENT":
      return (
        <Badge className="bg-destructive-subtle text-destructive border border-destructive">
          Absent
        </Badge>
      );
    case "CANCELLED":
      return (
        <Badge className="bg-destructive-subtle text-destructive border border-destructive">
          Cancelled
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}
