"use client";

import { useState } from "react";
import { FileSpreadsheet } from "lucide-react";
import {
  useCurrentPeriodTimesheetQuery,
  useMyTimesheetsQuery,
  useTimesheetsQuery,
} from "@/hooks/query/timesheet";
import { useSubmitTimesheetMutation } from "@/hooks/mutation/timesheet";
import { useGetLocations } from "@/hooks/query/location";
import { useDepartmentsQuery } from "@/hooks/query/department";
import type { TimesheetRecord } from "@/lib/api/timesheet";
import { CurrentPeriodCard } from "./_components/rota/timesheet/currentPeriodCard";
import { ReviewTimesheetDialog } from "./_components/rota/timesheet/reviewTimeSheetDialog";
import { SupervisorKpiCards } from "./_components/rota/timesheet/SupervisorKpiCard";
import { TimesheetDetailsDialog } from "./_components/rota/timesheet/timeSheetDetailDialog";
import { TimesheetFilters } from "./_components/rota/timesheet/timeSheetFilters";
import { TimesheetList } from "./_components/rota/timesheet/timeSheetList";
import { useTimesheetFilters } from "./_components/rota/timesheet/useTimeSheetFilters";

export function TimesheetsView({ mine = false }: { mine?: boolean }) {
  const f = useTimesheetFilters();
  const [reviewing, setReviewing] = useState<TimesheetRecord | null>(null);
  const [viewing, setViewing] = useState<TimesheetRecord | null>(null);

  const { data: locations = [] } = useGetLocations();
  const { data: departments = [] } = useDepartmentsQuery();

  const { data: currentPeriod } = useCurrentPeriodTimesheetQuery(undefined, {
    enabled: mine,
  });

  const myQuery = useMyTimesheetsQuery(f.params, { enabled: mine });
  const allQuery = useTimesheetsQuery(f.params, { enabled: !mine });
  const { data, isLoading } = mine ? myQuery : allQuery;
  const timesheets = data?.items ?? [];
  const total = data?.total ?? 0;

  const submit = useSubmitTimesheetMutation();
  const handleSubmit = (id: string) => submit.mutate({ id });

  // Counts of the rows on the current page
  const count = (s: TimesheetRecord["status"]) =>
    timesheets.filter((t) => t.status === s).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
          <FileSpreadsheet className="h-6 w-6 text-primary" />
          {mine ? "My Timesheets & Working Hours" : "Staff Timesheet Management"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {mine
            ? "Track your cumulative shift hours, break durations (calculated to the second), and submit pay period timesheets."
            : "Review and approve biometric and rostered timesheets, overtime logs, and exception hours for payroll clearance."}
        </p>
      </div>

      {mine && currentPeriod && (
        <CurrentPeriodCard
          timesheet={currentPeriod}
          submitting={submit.isPending}
          onSubmit={handleSubmit}
        />
      )}

      {!mine && (
        <SupervisorKpiCards
          counts={{
            total,
            submitted: count("SUBMITTED"),
            approved: count("APPROVED"),
            attention: count("OPEN") + count("REJECTED"),
          }}
        />
      )}

      <TimesheetFilters
        mine={mine}
        filters={f.filters}
        onChange={f.setFilter}
        onReset={f.reset}
        hasActiveFilters={f.hasActiveFilters}
        locations={locations}
        departments={departments}
      />

      <TimesheetList
        mine={mine}
        timesheets={timesheets}
        total={total}
        isLoading={isLoading}
        page={f.page}
        pageSize={f.pageSize}
        onPageChange={f.setPage}
        onPageSizeChange={f.changePageSize}
        submitting={submit.isPending}
        onSubmit={handleSubmit}
        onReview={setReviewing}
        onDetails={setViewing}
      />

      {reviewing && (
        <ReviewTimesheetDialog
          timesheet={reviewing}
          onClose={() => setReviewing(null)}
        />
      )}
      {viewing && (
        <TimesheetDetailsDialog
          timesheet={viewing}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  );
}