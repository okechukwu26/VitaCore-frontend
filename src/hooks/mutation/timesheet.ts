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

export function useCalculateContainerTotalsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (containerId: string) =>
      TimesheetApi.calculateContainerTotals(containerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timesheet-containers"] });
      toast.success("Period timesheet totals recalculated successfully.");
    },
    onError: (error) =>
      toast.error(
        getApiErrorMessage(error, "Failed to calculate container totals"),
      ),
  });
}

export function useCreateManualTimesheetEntryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: import("@/lib/api/timesheet").CreateManualEntryPayload) =>
      TimesheetApi.createManualEntry(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timesheet-containers"] });
      toast.success(
        "Manual timesheet entry recorded. Pending supervisor approval.",
      );
    },
    onError: (error) =>
      toast.error(
        getApiErrorMessage(error, "Failed to record manual timesheet entry"),
      ),
  });
}

export function useReviewTimesheetEntryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      entryId,
      decision,
      notes,
    }: {
      entryId: string;
      decision: "APPROVE" | "REJECT";
      notes?: string;
    }) => TimesheetApi.reviewEntry(entryId, decision, notes),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["timesheet-containers"] });
      toast.success(`Timesheet entry ${vars.decision.toLowerCase()}d.`);
    },
    onError: (error) =>
      toast.error(
        getApiErrorMessage(error, "Failed to review timesheet entry"),
      ),
  });
}
