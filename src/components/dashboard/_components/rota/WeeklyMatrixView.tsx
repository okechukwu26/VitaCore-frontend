// components/rota/WeeklyMatrixView.tsx
"use client";

import { Clock, MapPin, Plus, Stethoscope, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ActiveStaff, StaffShift } from "@/lib/api/rota";

interface WeekDay {
  dateObj: Date;
  dateStr: string;
  dayName: string;
  dayNum: number;
  isToday: boolean;
}

interface WeeklyMatrixViewProps {
  activeStaffList: ActiveStaff[];
  shifts: StaffShift[];
  weekDays: WeekDay[];
  onQuickSlotSchedule: (staff: ActiveStaff, dateStr: string) => void;
  onSelectShift: (shift: StaffShift) => void;
}

export function WeeklyMatrixView({
  activeStaffList,
  shifts,
  weekDays,
  onQuickSlotSchedule,
  onSelectShift,
}: WeeklyMatrixViewProps) {
  return (
    <Card className="border shadow-xs overflow-hidden rounded-2xl">
      <CardHeader className="p-4 border-b bg-muted/20 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            <span>Weekly Staff Duty Matrix</span>
            <Badge variant="secondary" className="font-semibold text-xs">
              {shifts.length} Assigned Shifts
            </Badge>
          </CardTitle>
          <CardDescription className="text-xs">
            Click any cell to assign a duty shift. Overlapping shifts for a
            staff member in a day are strictly prevented.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="p-0 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm min-w-[900px]">
          <thead>
            <tr className="border-b bg-muted/40 text-xs font-semibold text-muted-foreground">
              <th className="p-3.5 pl-5 w-[220px]">Clinical Staff</th>
              {weekDays.map((d) => (
                <th
                  key={d.dateStr}
                  className={`p-3 text-center border-l ${
                    d.isToday ? "bg-primary/10 text-primary font-bold" : ""
                  }`}
                >
                  <div className="uppercase tracking-wider text-[10px]">
                    {d.dayName}
                  </div>
                  <div
                    className={`text-sm mt-0.5 inline-block px-2 py-0.5 rounded-full ${
                      d.isToday ? "bg-primary text-primary-foreground" : ""
                    }`}
                  >
                    {d.dayNum}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {activeStaffList.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="p-8 text-center text-muted-foreground"
                >
                  No active clinical staff found for this facility or
                  department.
                </td>
              </tr>
            ) : (
              activeStaffList.map((staff) => (
                <tr
                  key={staff.userId}
                  className="hover:bg-muted/30 transition-colors group"
                >
                  <td className="p-3.5 pl-5">
                    <div className="font-semibold text-foreground text-sm flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      {staff.firstName} {staff.lastName}
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <Stethoscope className="w-3 h-3 text-primary/70" />
                      <span>{staff.role}</span>
                      {staff.departmentName && (
                        <span>• {staff.departmentName}</span>
                      )}
                    </div>
                  </td>

                  {weekDays.map((d) => {
                    const staffDayShifts = shifts.filter((s) => {
                      const shiftD =
                        typeof s.shiftDate === "string"
                          ? s.shiftDate
                          : s.shiftDate;
                      return (
                        s.userId === staff.userId &&
                        shiftD.startsWith(d.dateStr) &&
                        s.status !== "CANCELLED"
                      );
                    });

                    return (
                      <td
                        key={d.dateStr}
                        className={`p-2 text-center border-l align-top ${
                          d.isToday ? "bg-primary/[0.02]" : ""
                        }`}
                      >
                        {staffDayShifts.length > 0 ? (
                          <div className="space-y-1.5">
                            {staffDayShifts.map((shift) => (
                              <div
                                key={shift.id}
                                onClick={() => onSelectShift(shift)}
                                className="p-2 rounded-xl text-left cursor-pointer transition-all hover:scale-[1.02] shadow-xs border bg-card"
                                style={{
                                  borderLeftColor:
                                    shift.shiftColor || "#3b82f6",
                                  borderLeftWidth: "4px",
                                }}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <div className="font-bold text-xs truncate">
                                    {shift.shiftTemplateName || shift.shiftType}
                                  </div>
                                </div>
                                <div className="text-[11px] text-muted-foreground font-medium mt-0.5 flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  <span>
                                    {shift.startTime} - {shift.endTime}
                                  </span>
                                </div>
                                {shift.wardOrLocation && (
                                  <div className="text-[10px] text-muted-foreground/80 truncate mt-0.5">
                                    {shift.wardOrLocation}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onQuickSlotSchedule(staff, d.dateStr)
                            }
                            className="w-full h-14 rounded-xl border border-dashed border-border/60 hover:border-primary/50 hover:bg-primary/5 text-muted-foreground/40 hover:text-primary transition-all flex items-center justify-center group-hover:opacity-100 opacity-40 text-xs font-medium gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
