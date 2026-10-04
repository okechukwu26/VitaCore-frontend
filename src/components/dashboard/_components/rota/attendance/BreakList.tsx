// components/rota/BreakList.tsx
import { Coffee } from "lucide-react";

import { AttendanceBreaks } from "@/lib/api/attendance";
import { breakMs, fmtDuration, fmtTime, sortBreaks } from "./attendance-utils";

export function BreakList({ breaks = [] }: { breaks: AttendanceBreaks[] }) {
  return (
    <ul className="space-y-1.5">
      {sortBreaks(breaks).map((b, i) => {
        const ongoing = !b.endedAt;
        const durationDisplay =
          b.durationSeconds != null
            ? fmtDuration(b.durationSeconds * 1000)
            : fmtDuration(breakMs(b));

        return (
          <li
            key={b.id || i}
            className="flex items-start justify-between gap-2 rounded-lg border border-dashed bg-background/60 px-2.5 py-1.5"
          >
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-1.5 text-xs font-medium">
                <Coffee className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                Break {i + 1}
                <span className="font-normal text-muted-foreground">
                  {fmtTime(b.startedAt)} –{" "}
                  {ongoing ? "now" : fmtTime(b.endedAt)}
                </span>
              </p>
              {b.reason && (
                <p className="mt-0.5 pl-5 text-[11px] text-muted-foreground">
                  {b.reason}
                </p>
              )}
            </div>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${ongoing
                ? "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                : "bg-muted text-muted-foreground"
                }`}
            >
              {ongoing ? "On break" : durationDisplay}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
