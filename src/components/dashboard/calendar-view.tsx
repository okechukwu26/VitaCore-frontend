"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { AgendaView } from "./_components/rota/calendar/AgendaView";
import { CalendarHeader } from "./_components/rota/calendar/CalendarHeader";
import { CalendarItemDialog } from "./_components/rota/calendar/calendarItemDialog";
import { CalendarSummaryCards } from "./_components/rota/calendar/calendarSummaryCards";
import { CalendarToolbar } from "./_components/rota/calendar/calendarToolBar";
import { FacilityFilters } from "./_components/rota/calendar/facilityFilters";
import { MonthView } from "./_components/rota/calendar/monthView";
import { WeekView } from "./_components/rota/calendar/weekView";
import {
  INITIAL_FACILITY_FILTERS,
  localTodayKey,
  rangeLabel,
  type FacilityFilterState,
  type SelectedItem,
} from "./_components/rota/calendar/calendar-utils";
import { useCalendarData } from "./_components/rota/calendar/useCalendarData";
import { useCalendarNavigation } from "./_components/rota/calendar/calendarNavigation";

export function CalendarView({ mine = true }: { mine?: boolean }) {
  const nav = useCalendarNavigation();
  const [filters, setFilters] = useState<FacilityFilterState>(
    INITIAL_FACILITY_FILTERS,
  );
  const [selected, setSelected] = useState<SelectedItem | null>(null);
  // TODO: nothing renders an apply-leave dialog yet (same as before the split)
  const [, setApplyLeaveOpen] = useState(false);

  const { shifts, leaves, itemsByDate, summary, isLoading } = useCalendarData({
    mine,
    year: nav.year,
    month: nav.month,
    filters,
  });

  const todayKey = localTodayKey();

  return (
    <div className="space-y-6">
      <CalendarHeader mine={mine} onApplyLeave={() => setApplyLeaveOpen(true)} />

      {summary && <CalendarSummaryCards summary={summary} mine={mine} />}

      <Card className="border-border/70 shadow-xs">
        <CardContent className="space-y-4 p-4">
          <CalendarToolbar
            label={rangeLabel(nav.cursor, nav.viewMode)}
            viewMode={nav.viewMode}
            onViewModeChange={nav.setViewMode}
            onPrev={nav.prev}
            onNext={nav.next}
            onToday={nav.today}
          />
          {!mine && <FacilityFilters value={filters} onChange={setFilters} />}
        </CardContent>
      </Card>

      <div
        aria-busy={isLoading}
        className={isLoading ? "opacity-60 transition-opacity" : "transition-opacity"}
      >
        {nav.viewMode === "MONTH" && (
          <MonthView
            year={nav.year}
            month={nav.month}
            itemsByDate={itemsByDate}
            mine={mine}
            todayKey={todayKey}
            onSelect={setSelected}
          />
        )}
        {nav.viewMode === "WEEK" && (
          <WeekView
            cursor={nav.cursor}
            itemsByDate={itemsByDate}
            mine={mine}
            todayKey={todayKey}
            onSelect={setSelected}
          />
        )}
        {nav.viewMode === "AGENDA" && (
          <AgendaView
            shifts={shifts}
            leaves={leaves}
            year={nav.year}
            month={nav.month}
            mine={mine}
            onSelect={setSelected}
          />
        )}
      </div>

      {selected && (
        <CalendarItemDialog selected={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}