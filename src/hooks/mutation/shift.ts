// src/hooks/mutation/shift.ts
import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  CreateShiftPayload,
  ExtraShiftPayload,
  ShiftApi,
  ShiftSwapRequest,
  StaffShift,
} from "@/lib/api/shift";
import { shiftQueryKeys } from "@/hooks/query/shift";
import { getApiErrorMessage } from "@/lib/api/client";

export function useScheduleShiftMutation(
  options?: UseMutationOptions<StaffShift, Error, CreateShiftPayload>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ShiftApi.scheduleShift,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: shiftQueryKeys.all });
      toast.success(
        `Duty shift assigned to ${data.staffName || "staff"} (${data.shiftType} on ${data.shiftDate})`,
      );
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      const message = getApiErrorMessage(error, "Failed to schedule duty shift");
      toast.error(message);
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useUpdateShiftMutation(
  id: string,
  options?: UseMutationOptions<StaffShift, Error, Partial<StaffShift>>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: Partial<StaffShift>) => ShiftApi.updateShift(id, input),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: shiftQueryKeys.all });
      toast.success("Duty shift updated successfully");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      const message = getApiErrorMessage(error, "Failed to update shift");
      toast.error(message);
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useDeleteShiftMutation(
  options?: UseMutationOptions<void, Error, string>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => ShiftApi.deleteShift(id),
    ...options,
    onSuccess: (_, variables, context) => {
      queryClient.invalidateQueries({ queryKey: shiftQueryKeys.all });
      toast.success("Shift removed from duty roster");
      if (options?.onSuccess) {
        (options.onSuccess as any)(_, variables, context);
      }
    },
    onError: (error, variables, context) => {
      const message = getApiErrorMessage(error, "Failed to remove shift");
      toast.error(message);
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useClaimOpenShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ShiftApi.claimOpenShift,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: shiftQueryKeys.all });
      toast.success("Extra shift claimed and added to your schedule.");
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Unable to claim this shift")),
  });
}

export function useRequestExtraShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ExtraShiftPayload) => ShiftApi.requestExtraShift(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: shiftQueryKeys.all });
      toast.success("Extra shift added to your schedule.");
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Unable to request an extra shift")),
  });
}

export function useRequestShiftSwapMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      shiftId,
      targetUserId,
      reason,
    }: {
      shiftId: string;
      targetUserId: string;
      reason?: string;
    }) => ShiftApi.requestShiftSwap(shiftId, targetUserId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: shiftQueryKeys.all });
      toast.success("Shift swap request sent to colleague.");
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Failed to request shift swap")),
  });
}

export function useAcceptShiftSwapMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (swapId: string) => ShiftApi.acceptSwapRequest(swapId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: shiftQueryKeys.all });
      toast.success("Shift swap accepted. Pending supervisor decision.");
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Failed to accept shift swap")),
  });
}

export function useDecideShiftSwapMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      swapId,
      decision,
      rejectionReason,
    }: {
      swapId: string;
      decision: "APPROVE" | "REJECT";
      rejectionReason?: string;
    }) => ShiftApi.decideSwapRequest(swapId, decision, rejectionReason),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: shiftQueryKeys.all });
      toast.success(`Shift swap request ${vars.decision.toLowerCase()}d`);
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Failed to decide shift swap")),
  });
}

export function useCancelShiftSwapMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (swapId: string) => ShiftApi.cancelSwapRequest(swapId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: shiftQueryKeys.all });
      toast.success("Shift swap request cancelled");
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Failed to cancel swap request")),
  });
}

export function useTransferShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      shiftId,
      targetUserId,
      transferNotes,
    }: {
      shiftId: string;
      targetUserId: string;
      transferNotes?: string;
    }) => ShiftApi.transferShift(shiftId, targetUserId, transferNotes),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: shiftQueryKeys.all });
      toast.success(
        `Shift successfully transferred to ${data.staffName || "colleague"}.`,
      );
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, "Failed to transfer shift");
      toast.error(message);
    },
  });
}
