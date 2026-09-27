// components/rota/RotaControlsBar.tsx
"use client";

import {
  Calendar as CalendarIcon,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between bg-card p-4 rounded-2xl border shadow-xs">
      {/* Tabs: horizontally scrollable strip on small screens instead of a
          fixed 5-column grid, so triggers keep their natural width and
          never get squeezed. Labels collapse to icon-only below sm. */}
      <Tabs
        value={viewMode}
        onValueChange={(val) => onViewModeChange(val as ViewMode)}
        className="w-full lg:w-auto min-w-0"
      >
        <TabsList className="flex w-full lg:w-auto overflow-x-auto no-scrollbar gap-1 lg:grid lg:grid-cols-5">
          <TabsTrigger
            value="WEEK"
            className="gap-1.5 sm:gap-2 font-medium shrink-0 px-2.5 sm:px-3"
          >
            <CalendarDays className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Weekly Rota</span>
          </TabsTrigger>
          <TabsTrigger
            value="DAY"
            className="gap-1.5 sm:gap-2 font-medium shrink-0 px-2.5 sm:px-3"
          >
            <Clock className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Daily Timeline</span>
          </TabsTrigger>
          <TabsTrigger
            value="MONTH"
            className="gap-1.5 sm:gap-2 font-medium shrink-0 px-2.5 sm:px-3"
          >
            <CalendarIcon className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Monthly Calendar</span>
          </TabsTrigger>
          <TabsTrigger
            value="TEMPLATES"
            className="gap-1.5 sm:gap-2 font-medium shrink-0 px-2.5 sm:px-3"
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Shift Definitions</span>
          </TabsTrigger>
          <TabsTrigger
            value="MY_SHIFTS"
            className="gap-1.5 sm:gap-2 font-medium shrink-0 px-2.5 sm:px-3"
          >
            <UserCheck className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">
              My Shifts ({myShiftsCount})
            </span>
            <span className="sm:hidden">({myShiftsCount})</span>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {viewMode !== "TEMPLATES" && (
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <Button
            variant="outline"
            size="icon"
            onClick={onPrev}
            className="h-8 w-8 rounded-lg shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onToday}
            className="h-8 text-xs font-semibold px-3 rounded-lg shrink-0"
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={onNext}
            className="h-8 w-8 rounded-lg shrink-0"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>

          <div className="sm:ml-2 font-semibold text-xs sm:text-sm px-3 py-1 bg-muted/60 rounded-lg border text-foreground min-w-0 truncate max-w-full">
            {viewMode === "DAY" &&
              currentDate.toLocaleDateString(undefined, {
                weekday: "short",
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            {viewMode === "WEEK" && (
              <span>
                {new Date(dateRange.start).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}{" "}
                –{" "}
                {new Date(dateRange.end).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            )}
            {viewMode === "MONTH" &&
              currentDate.toLocaleDateString(undefined, {
                month: "long",
                year: "numeric",
              })}
            {viewMode === "MY_SHIFTS" && "My Assigned Duty Schedule"}
          </div>
        </div>
      )}
    </div>
  );
}
