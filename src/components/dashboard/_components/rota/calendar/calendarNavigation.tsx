import { useState } from "react";
import {
    shiftCursor,
    startOfTodayUtc,
    type CalendarViewMode,
} from "./calendar-utils";

export function useCalendarNavigation() {
    const [viewMode, setViewMode] = useState<CalendarViewMode>("MONTH");
    const [cursor, setCursor] = useState(() => startOfTodayUtc());

    return {
        viewMode,
        setViewMode,
        cursor,
        year: cursor.getUTCFullYear(),
        month: cursor.getUTCMonth(),
        prev: () => setCursor((c) => shiftCursor(c, viewMode, -1)),
        next: () => setCursor((c) => shiftCursor(c, viewMode, 1)),
        today: () => setCursor(startOfTodayUtc()),
    };
}