// components/rota/MonthlyCalendarView.tsx
"use client";

import { Calendar as CalendarIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { StaffShift } from "@/lib/api/rota";

interface MonthlyCalendarViewProps {
  currentDate: Date;
  shifts: StaffShift[];
  onSelectDay: (date: Date) => void;
}

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function MonthlyCalendarView({
  currentDate,
  shifts,
  onSelectDay,
}: MonthlyCalendarViewProps) {
  return (
    <Card className="border shadow-xs rounded-2xl overflow-hidden">
      <CardHeader className="p-4 border-b bg-muted/20">
        <CardTitle className="text-base font-bold flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-primary" />
          <span>
            {currentDate.toLocaleDateString(undefined, {
              month: "long",
              year: "numeric",
            })}{" "}
            Overview
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="grid grid-cols-7 gap-2">
          {WEEKDAY_LABELS.map((d) => (
            <div
              key={d}
              className="text-center text-xs font-bold text-muted-foreground py-2"
            >
              {d}
            </div>
          ))}

          {Array.from({ length: 35 }).map((_, idx) => {
            const dayDate = new Date(
              currentDate.getFullYear(),
              currentDate.getMonth(),
              idx - 2,
            );
            const dateStr = dayDate.toISOString().slice(0, 10);
            const dayShifts = shifts.filter((s) => {
              const sDate =
                typeof s.shiftDate === "string" ? s.shiftDate : s.shiftDate;
              return sDate.startsWith(dateStr) && s.status !== "CANCELLED";
            });
            const isCurrentMonth =
              dayDate.getMonth() === currentDate.getMonth();

            return (
              <div
                key={dateStr}
                onClick={() => onSelectDay(dayDate)}
                className={`min-h-[100px] p-2 rounded-xl border transition-all cursor-pointer hover:border-primary/50 flex flex-col justify-between ${
                  isCurrentMonth
                    ? "bg-card text-foreground"
                    : "bg-muted/10 text-muted-foreground opacity-50"
                }`}
              >
                <div className="flex items-center justify-between font-semibold text-xs">
                  <span>{dayDate.getDate()}</span>
                  {dayShifts.length > 0 && (
                    <Badge
                      variant="secondary"
                      className="text-[10px] px-1.5 py-0 h-4 font-bold"
                    >
                      {dayShifts.length}
                    </Badge>
                  )}
                </div>

                <div className="space-y-1 mt-1">
                  {dayShifts.slice(0, 2).map((s) => (
                    <div
                      key={s.id}
                      className="text-[10px] p-1 rounded font-medium truncate text-white"
                      style={{ backgroundColor: s.shiftColor || "#3B82F6" }}
                    >
                      {s.staffName?.split(" ")[0]}: {s.startTime}
                    </div>
                  ))}
                  {dayShifts.length > 2 && (
                    <div className="text-[10px] text-muted-foreground font-semibold">
                      +{dayShifts.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
