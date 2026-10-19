// components/rota/attendance/AttendanceEventTimeline.tsx
"use client";

import { useAttendanceSessionEventsQuery } from "@/hooks/query/attendance";
import type {
  AttendanceEvent,
  AttendanceEventType,
} from "@/lib/api/attendance";
import {
  Clock,
  LogIn,
  LogOut,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";

interface AttendanceEventTimelineProps {
  attendanceId?: string | null;
}

const EVENT_CONFIG: Record<
  AttendanceEventType,
  { label: string; icon: any; tone: string; dotClass: string }
> = {
  CLOCK_IN: {
    label: "Duty Commenced (Clocked In)",
    icon: LogIn,
    tone: "text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800",
    dotClass: "bg-emerald-500 ring-emerald-200 dark:ring-emerald-900",
  },
  BREAK_START: {
    label: "Break Commenced",
    icon: Pause,
    tone: "text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800",
    dotClass: "bg-amber-500 ring-amber-200 dark:ring-amber-900",
  },
  BREAK_END: {
    label: "Shift Resumed (Break Ended)",
    icon: Play,
    tone: "text-blue-600 bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-800",
    dotClass: "bg-blue-500 ring-blue-200 dark:ring-blue-900",
  },
  CLOCK_OUT: {
    label: "Duty Concluded (Clocked Out)",
    icon: LogOut,
    tone: "text-muted-foreground bg-muted/40 border-border dark:bg-muted/20",
    dotClass: "bg-muted-foreground ring-border",
  },
  AUTO_CLOCK_OUT: {
    label: "System Auto Clock-Out",
    icon: ShieldAlert,
    tone: "text-rose-600 bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-800",
    dotClass: "bg-rose-500 ring-rose-200 dark:ring-rose-900",
  },
  ADJUSTMENT: {
    label: "Manual Supervisor Adjustment",
    icon: SlidersHorizontal,
    tone: "text-purple-600 bg-purple-50 border-purple-200 dark:bg-purple-950/40 dark:border-purple-800",
    dotClass: "bg-purple-500 ring-purple-200 dark:ring-purple-900",
  },
};

export function AttendanceEventTimeline({
  attendanceId,
}: AttendanceEventTimelineProps) {
  const { data: events = [], isLoading } = useAttendanceSessionEventsQuery(
    attendanceId,
    { enabled: Boolean(attendanceId) },
  );

  if (!attendanceId) return null;

  if (isLoading) {
    return (
      <div className="py-4 text-center text-xs text-muted-foreground">
        Loading session events audit log...
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="py-3 text-center text-xs text-muted-foreground">
        No event stream recorded for this session yet.
      </div>
    );
  }
  console.log({ events });
  return (
    <div className="space-y-2 pt-1">
      <div className="flex items-center justify-between text-xs font-semibold text-foreground">
        <span className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-primary" />
          Attendance Lifecycle Events ({events.length})
        </span>
        <span className="text-[10px] text-muted-foreground">
          Immutable Session Stream
        </span>
      </div>

      <div className="relative pl-4 space-y-3 border-l-2 border-border/60 ml-2 py-1">
        {events.map((evt: AttendanceEvent) => {
          const config = EVENT_CONFIG[evt.eventType] || {
            label: evt.eventType,
            icon: Clock,
            tone: "text-foreground bg-muted/40 border-border",
            dotClass: "bg-primary ring-primary/20",
          };
          const Icon = config.icon;
          const timeStr = new Date(evt.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          });
          const dateStr = new Date(evt.timestamp).toLocaleDateString([], {
            month: "short",
            day: "numeric",
          });

          return (
            <div key={evt.id} className="relative group">
              {/* Dot */}
              <div
                className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ${config.dotClass}`}
              />

              <div
                className={`rounded-lg border p-2 text-xs transition-all ${config.tone}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{config.label}</span>
                  </div>
                  <span className="text-[10px] font-mono tabular-nums text-muted-foreground">
                    {dateStr} {timeStr}
                  </span>
                </div>

                {evt.notes && (
                  <p className="mt-1 text-[11px] text-muted-foreground pl-5 italic">
                    "{evt.notes}"
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
