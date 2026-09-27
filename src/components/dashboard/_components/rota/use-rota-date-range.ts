// components/rota/use-rota-date-range.ts
import { useMemo } from "react";
import type { ViewMode } from "./types";

export function useRotaDateRange(viewMode: ViewMode, currentDate: Date) {
  const dateRange = useMemo(() => {
    const base = new Date(currentDate);

    if (viewMode === "DAY") {
      const dStr = base.toISOString().slice(0, 10);
      return { start: dStr, end: dStr };
    }

    if (viewMode === "MONTH") {
      const year = base.getFullYear();
      const month = base.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      return {
        start: firstDay.toISOString().slice(0, 10),
        end: lastDay.toISOString().slice(0, 10),
      };
    }

    const dayOfWeek = base.getDay();
    const diffToMonday = (dayOfWeek + 6) % 7;
    const monday = new Date(base);
    monday.setDate(base.getDate() - diffToMonday);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    return {
      start: monday.toISOString().slice(0, 10),
      end: sunday.toISOString().slice(0, 10),
    };
  }, [viewMode, currentDate]);

  const weekDays = useMemo(() => {
    const startObj = new Date(dateRange.start);
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startObj);
      d.setDate(startObj.getDate() + i);
      days.push({
        dateObj: d,
        dateStr: d.toISOString().slice(0, 10),
        dayName: d.toLocaleDateString(undefined, { weekday: "short" }),
        dayNum: d.getDate(),
        isToday:
          d.toISOString().slice(0, 10) ===
          new Date().toISOString().slice(0, 10),
      });
    }
    return days;
  }, [dateRange.start]);

  return { dateRange, weekDays };
}
