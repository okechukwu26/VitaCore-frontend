// components/rota/shift-badges.tsx
import { Sun, Sunset, Moon, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ShiftStatus, ShiftType } from "@/lib/api/rota";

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
        <Badge className="bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30 gap-1 font-semibold">
          <Sun className="w-3 h-3" />
          {customName || "Morning"}
        </Badge>
      );
    case "AFTERNOON":
      return (
        <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 gap-1 font-semibold">
          <Sunset className="w-3 h-3" />
          {customName || "Afternoon"}
        </Badge>
      );
    case "NIGHT":
      return (
        <Badge className="bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30 gap-1 font-semibold">
          <Moon className="w-3 h-3" />
          {customName || "Night"}
        </Badge>
      );
    case "ON_CALL":
      return (
        <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 gap-1 font-semibold">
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
        <Badge className="bg-emerald-500/20 text-emerald-600 border border-emerald-500/30">
          Confirmed
        </Badge>
      );
    case "SCHEDULED":
      return (
        <Badge className="bg-blue-500/20 text-blue-600 border border-blue-500/30">
          Scheduled
        </Badge>
      );
    case "SWAP_REQUESTED":
      return (
        <Badge className="bg-amber-500/20 text-amber-600 border border-amber-500/30">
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
        <Badge className="bg-red-500/20 text-red-600 border border-red-500/30">
          Absent
        </Badge>
      );
    case "CANCELLED":
      return (
        <Badge className="bg-red-500/15 text-red-500 border border-red-500/20">
          Cancelled
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}
