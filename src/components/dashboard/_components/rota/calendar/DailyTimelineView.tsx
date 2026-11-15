// components/rota/DailyTimelineView.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ShiftType, StaffShift } from "@/lib/api/rota";
import { Building2, Clock, MapPin, Trash2 } from "lucide-react";
import { getShiftTypeBadge, getStatusBadge } from "../shift/shift-badges";

interface DailyTimelineViewProps {
  shifts: StaffShift[];
  currentDate: Date;
  onSelectShift: (shift: StaffShift) => void;
  onDeleteShift: (shiftId: string) => void;
}

const SHIFT_TYPES: ShiftType[] = ["MORNING", "AFTERNOON", "NIGHT", "ON_CALL"];

export function DailyTimelineView({
  shifts,
  currentDate,
  onSelectShift,
  onDeleteShift,
}: DailyTimelineViewProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {SHIFT_TYPES.map((type) => {
          const typeShifts = shifts.filter((s) => s.shiftType === type);
          return (
            <Card key={type} className="border shadow-xs">
              <CardHeader className="p-4 pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold">
                    {type}
                  </CardTitle>
                  {getShiftTypeBadge(type)}
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-1">
                <div className="text-2xl font-bold">{typeShifts.length}</div>
                <p className="text-xs text-muted-foreground">
                  Staff assigned for duty
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border shadow-xs rounded-lg">
        <CardHeader className="p-4 border-b">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            <span>
              Duty Shifts for{" "}
              {currentDate.toLocaleDateString(undefined, { dateStyle: "full" })}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-3">
          {shifts.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No shifts scheduled for this day. Click "Assign Staff to Rota"
              above to schedule duties.
            </div>
          ) : (
            shifts.map((shift) => (
              <div
                key={shift.id}
                onClick={() => onSelectShift(shift)}
                className="p-4 rounded-lg border bg-card hover:bg-muted/30 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer shadow-xs"
                style={{
                  borderLeftColor: shift.shiftColor || "#3b82f6",
                  borderLeftWidth: "6px",
                }}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-base text-foreground">
                      {shift.staffName || "Staff Member"}
                    </span>
                    {getShiftTypeBadge(
                      shift.shiftType,
                      shift.shiftTemplateName,
                      shift.shiftColor,
                    )}
                    {getStatusBadge(shift.status)}
                  </div>
                  <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-3">
                    <span className="flex items-center gap-1 font-medium text-foreground/80">
                      <Clock className="w-3.5 h-3.5 text-primary" />
                      {shift.startTime} – {shift.endTime}
                    </span>
                    {shift.wardOrLocation && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                        {shift.wardOrLocation}
                      </span>
                    )}
                    {shift.departmentName && (
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                        {shift.departmentName}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectShift(shift);
                    }}
                  >
                    Details
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive hover:bg-destructive-subtle"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteShift(shift.id);
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
