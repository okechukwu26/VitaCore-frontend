// src/hooks/mutation/eod.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  CreateEodReportPayload,
  EodApi,
  ShiftEodReport,
  UpdateEodReportPayload,
} from "@/lib/api/eod";
import { eodQueryKeys } from "@/hooks/query/eod";
import { attendanceQueryKeys } from "@/hooks/query/attendance";
import { getApiErrorMessage } from "@/lib/api/client";

export function useCreateEodReportMutation() {
  const queryClient = useQueryClient();
  return useMutation<ShiftEodReport, Error, CreateEodReportPayload>({
    mutationFn: EodApi.createEodReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eodQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.all });
      toast.success("End-of-day handover report submitted.");
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Unable to submit handover report")),
  });
}

export function useUpdateEodReportMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    ShiftEodReport,
    Error,
    { id: string; payload: UpdateEodReportPayload }
  >({
    mutationFn: ({ id, payload }) => EodApi.updateEodReport(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eodQueryKeys.all });
      toast.success("EOD report updated and resubmitted for supervisor review.");
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Failed to update EOD report")),
  });
}

export function useReviewEodReportMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    ShiftEodReport,
    Error,
    {
      id: string;
      status: "APPROVED" | "CHANGES_REQUESTED";
      supervisorFeedback?: string;
    }
  >({
    mutationFn: ({ id, status, supervisorFeedback }) =>
      EodApi.reviewEodReport(id, status, supervisorFeedback),
    onSuccess: (data, vars) => {
      queryClient.invalidateQueries({ queryKey: eodQueryKeys.all });
      toast.success(
        vars.status === "APPROVED"
          ? "EOD report approved successfully."
          : "Changes requested and feedback sent to author.",
      );
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Failed to submit review")),
  });
}

export function useDeleteEodReportMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => EodApi.deleteEodReport(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eodQueryKeys.all });
      toast.success("EOD report removed");
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Failed to delete EOD report")),
  });
}
