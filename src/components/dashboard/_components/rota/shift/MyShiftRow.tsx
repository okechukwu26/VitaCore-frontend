// components/rota/MyShiftRow.tsx
"use client";

import { Button } from "@/components/ui/button";
import { useUpdateShiftMutation } from "@/hooks/mutation/rota";
import type { StaffShift } from "@/lib/api/rota";
import { ArrowLeftRight, CheckCircle2, Clock, MapPin } from "lucide-react";
import { toast } from "sonner";
import { getShiftTypeBadge, getStatusBadge } from "./shift-badges";

interface MyShiftRowProps {
  shift: StaffShift;
  onSelectShift: (shift: StaffShift) => void;
  onRequestSwap?: (shift: StaffShift) => void;
}

export function MyShiftRow({
  shift,
  onSelectShift,
  onRequestSwap,
}: MyShiftRowProps) {
  const updateShiftMutation = useUpdateShiftMutation(shift.id);

  const canSwap =
    (shift.status === "SCHEDULED" || shift.status === "CONFIRMED") &&
    Boolean(onRequestSwap);

  return (
    <div
      className="p-4 rounded-xl border bg-card hover:bg-muted/20 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
      style={{
        borderLeftColor: shift.shiftColor || "#3B82F6",
        borderLeftWidth: "6px",
      }}
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="font-bold text-base text-foreground">
            {new Date(shift.shiftDate).toLocaleDateString(undefined, {
              weekday: "short",
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </span>
          {getShiftTypeBadge(
            shift.shiftType,
            shift.shiftTemplateName,
            shift.shiftColor,
          )}
          {getStatusBadge(shift.status)}
        </div>
        <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1 font-semibold text-foreground">
            <Clock className="w-3.5 h-3.5 text-primary" />
            {shift.startTime} – {shift.endTime}
          </span>
          {shift.wardOrLocation && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
              {shift.wardOrLocation}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {shift.status === "SCHEDULED" && (
          <Button
            size="sm"
            variant="outline"
            className="text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/10 font-medium"
            disabled={updateShiftMutation.isPending}
            onClick={async () => {
              try {
                await updateShiftMutation.mutateAsync({ status: "CONFIRMED" });
                toast.success("Shift confirmed!");
              } catch {
                // toast handled in mutation
              }
            }}
          >
            <CheckCircle2 className="w-4 h-4 mr-1.5" />
            <span>Confirm Duty</span>
          </Button>
        )}

        {canSwap && (
          <Button
            size="sm"
            variant="outline"
            className="text-primary hover:bg-primary/10 gap-1.5"
            onClick={() => onRequestSwap?.(shift)}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Request Swap</span>
          </Button>
        )}

        <Button
          size="sm"
          variant="outline"
          onClick={() => onSelectShift(shift)}
        >
          View Details
        </Button>
      </div>
    </div>
  );
}
