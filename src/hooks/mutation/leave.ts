// src/hooks/mutation/leave.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  CreateLeaveRequestPayload,
  LeaveApi,
  ReviewLeaveRequestPayload,
} from "@/lib/api/leave";
import { leaveQueryKeys } from "@/hooks/query/leave";
import { calendarQueryKeys } from "@/hooks/query/calendar";
import { getApiErrorMessage } from "@/lib/api/client";

export function useRequestLeaveMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateLeaveRequestPayload) =>
      LeaveApi.requestLeave(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: leaveQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: calendarQueryKeys.all });
      toast.success("Leave request submitted for supervisor approval.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Failed to submit leave request"),
      );
    },
  });
}

export function useReviewLeaveMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ReviewLeaveRequestPayload;
    }) => LeaveApi.reviewLeave(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: leaveQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: calendarQueryKeys.all });
      toast.success(
        variables.payload.status === "APPROVED"
          ? "Leave request approved successfully."
          : "Leave request rejected with notes.",
      );
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Failed to review leave request"),
      );
    },
  });
}

export function useCancelLeaveMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => LeaveApi.cancelLeave(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: leaveQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: calendarQueryKeys.all });
      toast.success("Leave request cancelled.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Failed to cancel leave request"),
      );
    },
  });
}
