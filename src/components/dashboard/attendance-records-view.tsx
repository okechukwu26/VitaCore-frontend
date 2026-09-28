"use client";

import { useQuery } from "@tanstack/react-query";
import { ClipboardList, Clock3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RotaApi } from "@/lib/api/rota";
import { ShiftAttendanceView } from "./_components/rota/ShiftAttendanceView";

function time(value?: string | null) {
  return value
    ? new Date(value).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
}

export function AttendanceRecordsView({ mine = false }: { mine?: boolean }) {
  const { data: records = [], isLoading } = useQuery({
    queryKey: ["rota", mine ? "my-attendance" : "attendance"],
    queryFn: () =>
      mine ? RotaApi.getMyAttendance() : RotaApi.listAttendances(),
  });

  return (
    <div className="space-y-6">
      {mine && <ShiftAttendanceView />}
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <ClipboardList className="h-6 w-6 text-primary" />
          {mine ? "My attendance history" : "Attendance"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {mine
            ? "Your completed and active duty sessions."
            : "Duty sessions recorded for staff across the facility."}
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {mine ? "My sessions" : "Attendance sessions"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {isLoading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Loading attendance…
            </p>
          ) : records.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No attendance sessions found.
            </p>
          ) : (
            records.map((record) => (
              <div
                key={record.id}
                className="flex flex-col gap-2 rounded-lg border border-border/70 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium">
                    {!mine && record.staffName ? `${record.staffName} · ` : ""}
                    {record.shiftTemplateName ||
                      record.shiftType ||
                      "Duty session"}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock3 className="h-3.5 w-3.5" />
                    In {time(record.clockInTime)} · Out{" "}
                    {time(record.clockOutTime)}
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold ${record.status === "CLOCKED_IN" ? "text-emerald-600" : "text-muted-foreground"}`}
                >
                  {record.status.replaceAll("_", " ")}
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
