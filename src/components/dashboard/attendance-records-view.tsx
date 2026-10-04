// src/components/dashboard/attendance-records-view.tsx
"use client";

import { useState } from "react";
import {
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  Coffee,
  Filter,
  MapPin,
  RefreshCw,
  Search,
  TimerReset,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useAttendancesQuery,
  useMyAttendanceQuery,
} from "@/hooks/query/attendance";
import { useAutoClockOutMutation } from "@/hooks/mutation/attendance";
import { useGetLocations } from "@/hooks/query/location";
import { useDepartmentsQuery } from "@/hooks/query/department";
import { ShiftAttendanceView } from "./_components/rota/shift/ShiftAttendanceView";
import { AttendanceRecordCard } from "./_components/rota/attendance/AttendanceRecordCard";
import type { AttendanceStatus } from "@/lib/api/attendance";

const PAGE_SIZE_OPTIONS = [10, 20, 50];

export function AttendanceRecordsView({ mine = false }: { mine?: boolean }) {
  const [search, setSearch] = useState("");
  const [locationId, setLocationId] = useState<string>("all");
  const [departmentId, setDepartmentId] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);

  // Fetch locations and departments for filtering
  const { data: locations = [] } = useGetLocations();
  const { data: departments = [] } = useDepartmentsQuery();

  const filterParams = {
    search: search.trim() || undefined,
    locationId: locationId !== "all" ? locationId : undefined,
    departmentId: departmentId !== "all" ? departmentId : undefined,
    status:
      status !== "all" ? (status as AttendanceStatus) : undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    page,
    pageSize,
  };

  const myQuery = useMyAttendanceQuery(filterParams, { enabled: mine });
  const allQuery = useAttendancesQuery(filterParams, { enabled: !mine });

  const query = mine ? myQuery : allQuery;
  const data = query.data;
  const isLoading = query.isLoading;
  const records = data?.items || [];
  const total = data?.total || 0;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  const autoClockOutMutation = useAutoClockOutMutation();

  function resetFilters() {
    setSearch("");
    setLocationId("all");
    setDepartmentId("all");
    setStatus("all");
    setStartDate("");
    setEndDate("");
    setPage(1);
  }

  const hasActiveFilters =
    search !== "" ||
    locationId !== "all" ||
    departmentId !== "all" ||
    status !== "all" ||
    startDate !== "" ||
    endDate !== "";

  // Summary counts for all-staff view
  const activeCount = records.filter(
    (r) => r.status === "CLOCKED_IN" || r.status === "ON_BREAK",
  ).length;
  const breakCount = records.filter((r) => r.breakStartedAt || r.status === "ON_BREAK").length;
  const autoClockedCount = records.filter(
    (r) => r.status === "AUTO_CLOCKED_OUT",
  ).length;

  return (
    <div className="space-y-6">
      {/* If looking at personal attendance, show live clock-in / clock-out widget */}
      {mine && <ShiftAttendanceView />}

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
            <ClipboardList className="h-6 w-6 text-primary" />
            {mine ? "My Attendance History" : "Staff Attendance Records"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mine
              ? "Detailed record of all your duty clock-ins, breaks measured in seconds, and handover logs."
              : "Track live clock-in status, break durations, attendance logs, and automated shift completions across all locations."}
          </p>
        </div>

        {!mine && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => autoClockOutMutation.mutate()}
              disabled={autoClockOutMutation.isPending}
            >
              <RefreshCw
                className={`h-4 w-4 ${autoClockOutMutation.isPending ? "animate-spin" : ""}`}
              />
              {autoClockOutMutation.isPending
                ? "Checking…"
                : "Run Auto-Clockout"}
            </Button>
          </div>
        )}
      </div>

      {/* Overview Stat Cards for Staff View */}
      {!mine && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="p-4 pb-2">
              <CardDescription className="flex items-center justify-between text-xs font-medium">
                <span>Total Filtered</span>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardDescription>
              <CardTitle className="text-2xl font-bold text-foreground">
                {total}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-xs text-muted-foreground">Logged sessions</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardHeader className="p-4 pb-2">
              <CardDescription className="flex items-center justify-between text-xs font-medium">
                <span>On Duty Now</span>
                <Clock3 className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {activeCount}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-xs text-muted-foreground">Active in page</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardHeader className="p-4 pb-2">
              <CardDescription className="flex items-center justify-between text-xs font-medium">
                <span>On Break</span>
                <Coffee className="h-4 w-4 text-amber-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                {breakCount}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-xs text-muted-foreground">Timer running</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardHeader className="p-4 pb-2">
              <CardDescription className="flex items-center justify-between text-xs font-medium">
                <span>Auto-Clocked Out</span>
                <TimerReset className="h-4 w-4 text-rose-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-bold text-rose-600 dark:text-rose-400">
                {autoClockedCount}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-xs text-muted-foreground">Expired shifts</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters Bar */}
      <Card className="border-border/60 shadow-xs">
        <CardContent className="p-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={
                  mine
                    ? "Search notes, date, or details…"
                    : "Search staff, email, notes…"
                }
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9 h-9 text-xs"
              />
            </div>

            {/* Location Filter */}
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
              <Select
                value={locationId}
                onValueChange={(val) => {
                  setLocationId(val);
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-9 text-xs w-full">
                  <SelectValue placeholder="All Locations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {locations.map((loc) => (
                    <SelectItem key={loc.id} value={loc.id}>
                      {loc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Department Filter */}
            <div className="flex items-center gap-1.5">
              <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
              <Select
                value={departmentId}
                onValueChange={(val) => {
                  setDepartmentId(val);
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-9 text-xs w-full">
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1.5">
              <Filter className="h-4 w-4 shrink-0 text-muted-foreground" />
              <Select
                value={status}
                onValueChange={(val) => {
                  setStatus(val);
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-9 text-xs w-full">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="CLOCKED_IN">Clocked In</SelectItem>
                  <SelectItem value="ON_BREAK">On Break</SelectItem>
                  <SelectItem value="CLOCKED_OUT">Clocked Out</SelectItem>
                  <SelectItem value="AUTO_CLOCKED_OUT">
                    Auto-Clocked Out
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Date range row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/40 pt-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-muted-foreground font-medium">Date range:</span>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
                className="h-8 w-36 text-xs"
              />
              <span className="text-muted-foreground">to</span>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                className="h-8 w-36 text-xs"
              />
            </div>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs text-muted-foreground hover:text-foreground"
                onClick={resetFilters}
              >
                Clear all filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Records List */}
      <Card className="border-border/60 shadow-xs">
        <CardHeader className="p-4 pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-bold text-foreground">
            {mine ? "Personal Attendance Log" : "Facility Attendance Log"}
          </CardTitle>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Rows per page:</span>
            <Select
              value={String(pageSize)}
              onValueChange={(val) => {
                setPageSize(Number(val));
                setPage(1);
              }}
            >
              <SelectTrigger className="h-8 w-20 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAGE_SIZE_OPTIONS.map((opt) => (
                  <SelectItem key={opt} value={String(opt)}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="p-4 pt-0 space-y-3">
          {isLoading ? (
            <div className="py-16 text-center text-sm text-muted-foreground animate-pulse">
              Loading attendance records…
            </div>
          ) : records.length === 0 ? (
            <div className="py-16 text-center text-sm text-muted-foreground rounded-xl border border-dashed p-8">
              <ClipboardList className="mx-auto h-8 w-8 text-muted-foreground/60" />
              <p className="mt-3 font-semibold text-foreground">
                No attendance sessions found
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try adjusting your search query, location, or department filters.
              </p>
            </div>
          ) : (
            records.map((record) => (
              <AttendanceRecordCard
                key={record.id}
                record={record}
                showStaff={!mine}
              />
            ))
          )}

          {/* Pagination Footer */}
          {total > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border/60 pt-4 text-xs text-muted-foreground">
              <span>
                Showing{" "}
                <span className="font-semibold text-foreground">
                  {(page - 1) * pageSize + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-foreground">
                  {Math.min(page * pageSize, total)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-foreground">{total}</span>{" "}
                records
              </span>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1 || isLoading}
                  className="h-8 px-2.5 gap-1 text-xs"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </Button>

                <div className="px-2 font-medium">
                  Page {page} of {pageCount}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                  disabled={page >= pageCount || isLoading}
                  className="h-8 px-2.5 gap-1 text-xs"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
