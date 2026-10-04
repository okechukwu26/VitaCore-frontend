// src/hooks/mutation/timesheet.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  TimesheetApi,
  TimesheetRecord,
  TimesheetStatus,
} from "@/lib/api/timesheet";
import { timesheetQueryKeys } from "@/hooks/query/timesheet";
import { getApiErrorMessage } from "@/lib/api/client";

export function useSubmitTimesheetMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    TimesheetRecord,
    Error,
    { id: string; membershipId?: string }
  >({
    mutationFn: ({ id, membershipId }) =>
      TimesheetApi.submitTimesheet(id, membershipId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: timesheetQueryKeys.all });
      toast.success("Timesheet submitted for supervisor review.");
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Failed to submit timesheet")),
  });
}

export function useReviewTimesheetMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    TimesheetRecord,
    Error,
    {
      id: string;
      status: "APPROVED" | "REJECTED";
      reviewNote?: string;
    }
  >({
    mutationFn: ({ id, status, reviewNote }) =>
      TimesheetApi.reviewTimesheet(id, { status, reviewNote }),
    onSuccess: (data, vars) => {
      queryClient.invalidateQueries({ queryKey: timesheetQueryKeys.all });
      toast.success(
        vars.status === "APPROVED"
          ? "Timesheet approved successfully."
          : "Timesheet rejected and unlocked for adjustment.",
      );
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Failed to review timesheet")),
  });
}
