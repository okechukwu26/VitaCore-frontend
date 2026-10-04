// components/rota/RotaControlsBar.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeftRight,
  CalendarDays,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import type { ViewMode } from "./types";

interface RotaControlsBarProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  myShiftsCount: number;
  currentDate: Date;
  dateRange: { start: string; end: string };
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

interface ViewItem {
  value: ViewMode;
  icon: LucideIcon;
  label: string;
}

const CALENDAR_VIEWS: ViewItem[] = [
  { value: "WEEK", icon: CalendarDays, label: "Week" },
  { value: "DAY", icon: Clock, label: "Day" },
  { value: "MONTH", icon: CalendarIcon, label: "Month" },
];

const PAGE_VIEWS: ViewItem[] = [
  { value: "TEMPLATES", icon: Layers, label: "Shift Definitions" },
  { value: "MY_SHIFTS", icon: UserCheck, label: "My Shifts" },
  { value: "SWAPS", icon: ArrowLeftRight, label: "Shift Swaps" },
];

const EYEBROW: Record<ViewMode, string> = {
  WEEK: "Weekly rota",
  DAY: "Daily timeline",
  MONTH: "Monthly calendar",
  MY_SHIFTS: "Personal schedule",
  TEMPLATES: "Library",
  SWAPS: "Peer exchanges",
};

const dateFmt = (date: Date | string, options: Intl.DateTimeFormatOptions) =>
  new Date(date).toLocaleDateString(undefined, options);

export function RotaControlsBar({
  viewMode,
  onViewModeChange,
  myShiftsCount,
  currentDate,
  dateRange,
  onPrev,
  onNext,
  onToday,
}: RotaControlsBarProps) {
  const title = (() => {
    switch (viewMode) {
      case "DAY":
        return dateFmt(currentDate, {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        });
      case "WEEK":
        return `${dateFmt(dateRange.start, {
          month: "short",
          day: "numeric",
        })} – ${dateFmt(dateRange.end, {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}`;
      case "MONTH":
        return dateFmt(currentDate, { month: "long", year: "numeric" });
      case "MY_SHIFTS":
        return "My Assigned Duty Schedule";
      case "TEMPLATES":
        return "Shift Definitions";
      case "SWAPS":
        return "Shift Swap Requests & Peer Exchanges";
    }
  })();

  return (
    <Tabs
      value={viewMode}
      onValueChange={(val) => onViewModeChange(val as ViewMode)}
      className="w-full min-w-0"
    >
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-xs">
        {/* Header: current period + navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {EYEBROW[viewMode]}
            </p>
            <h2 className="truncate text-lg font-semibold leading-tight text-foreground sm:text-xl">
              {title}
            </h2>
          </div>

          {viewMode !== "TEMPLATES" && (
            <div className="inline-flex shrink-0 items-center rounded-lg border bg-background p-0.5">
              <Button
                variant="ghost"
                size="icon"
                onClick={onPrev}
                aria-label="Previous"
                className="h-8 w-8 rounded-md"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onToday}
                className="h-8 rounded-md px-3 text-xs font-semibold"
              >
                Today
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={onNext}
                aria-label="Next"
                className="h-8 w-8 rounded-md"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        <div className="h-px bg-border" />

        {/* Toolbar: calendar views + pages */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList className="inline-flex h-auto shrink-0 gap-0.5 rounded-xl p-1">
            {CALENDAR_VIEWS.map(({ value, icon: Icon, label }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="flex-none gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium"
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsList className="flex h-auto flex-wrap gap-2 bg-transparent p-0">
            {PAGE_VIEWS.map(({ value, icon: Icon, label }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="flex-none gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium data-[state=active]:border-foreground data-[state=active]:bg-foreground data-[state=active]:text-background data-[state=active]:shadow-none"
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
                {value === "MY_SHIFTS" && (
                  <span className="rounded-full bg-muted px-1.5 text-[11px] font-semibold leading-5 text-muted-foreground group-data-[state=active]:bg-background/20">
                    {myShiftsCount}
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </div>
    </Tabs>
  );
}
