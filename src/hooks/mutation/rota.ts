// src/hooks/mutation/rota.ts
import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AutoGenerateRotaPayload,
  AutoGenerateRotaResult,
  CreateShiftPayload,
  CreateShiftTemplatePayload,
  RotaApi,
  ShiftTemplate,
  StaffShift,
  UpdateShiftTemplatePayload,
  CreateEodReportPayload,
  ExtraShiftPayload,
  ShiftEodReport,
} from "@/lib/api/rota";
import { rotaQueryKeys } from "@/hooks/query/rota";
import { getApiErrorMessage } from "@/lib/api/client";

export const rotaMutationKeys = {
  createTemplate: ["rota", "templates", "create"] as const,
  updateTemplate: (id: string) => ["rota", "templates", "update", id] as const,
  deleteTemplate: (id: string) => ["rota", "templates", "delete", id] as const,
  schedule: ["rota", "schedule"] as const,
  autoGenerate: ["rota", "generate"] as const,
  update: (id: string) => ["rota", "update", id] as const,
  delete: (id: string) => ["rota", "delete", id] as const,
  notify: ["rota", "notify"] as const,
};

export function useCreateShiftTemplateMutation(
  options?: UseMutationOptions<ShiftTemplate, Error, CreateShiftTemplatePayload>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: rotaMutationKeys.createTemplate,
    mutationFn: RotaApi.createShiftTemplate,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: rotaQueryKeys.templates() });
      toast.success(`Shift definition "${data.name}" created (${data.startTime} - ${data.endTime})`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      const message = getApiErrorMessage(error, "Failed to create shift definition");
      toast.error(message);
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useUpdateShiftTemplateMutation(
  id: string,
  options?: UseMutationOptions<ShiftTemplate, Error, UpdateShiftTemplatePayload>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: rotaMutationKeys.updateTemplate(id),
    mutationFn: (input: UpdateShiftTemplatePayload) => RotaApi.updateShiftTemplate(id, input),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: rotaQueryKeys.templates() });
      toast.success(`Shift definition "${data.name}" updated successfully`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      const message = getApiErrorMessage(error, "Failed to update shift definition");
      toast.error(message);
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useDeleteShiftTemplateMutation(
  options?: UseMutationOptions<void, Error, string>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => RotaApi.deleteShiftTemplate(id),
    ...options,
    onSuccess: (_, variables, context) => {
      queryClient.invalidateQueries({ queryKey: rotaQueryKeys.templates() });
      toast.success("Shift definition removed");
      if (options?.onSuccess) {
        (options.onSuccess as any)(_, variables, context);
      }
    },
    onError: (error, variables, context) => {
      const message = getApiErrorMessage(error, "Failed to remove shift definition");
      toast.error(message);
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useScheduleShiftMutation(
  options?: UseMutationOptions<StaffShift, Error, CreateShiftPayload>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: rotaMutationKeys.schedule,
    mutationFn: RotaApi.scheduleShift,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: rotaQueryKeys.all });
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

export function useAutoGenerateRotaMutation(
  options?: UseMutationOptions<AutoGenerateRotaResult, Error, AutoGenerateRotaPayload>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: rotaMutationKeys.autoGenerate,
    mutationFn: RotaApi.autoGenerateRota,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: rotaQueryKeys.all });
      toast.success(
        `Duty rota successfully generated: ${data.totalShiftsCreated} shifts assigned across ${data.staffCount} staff members!`,
      );
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      const message = getApiErrorMessage(error, "Failed to auto-generate duty rota");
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
    mutationKey: rotaMutationKeys.update(id),
    mutationFn: (input: Partial<StaffShift>) => RotaApi.updateShift(id, input),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: rotaQueryKeys.all });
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
    mutationFn: (id: string) => RotaApi.deleteShift(id),
    ...options,
    onSuccess: (_, variables, context) => {
      queryClient.invalidateQueries({ queryKey: rotaQueryKeys.all });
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

export function useNotifyStaffMutation(
  options?: UseMutationOptions<
    { sentCount: number },
    Error,
    { startDate?: string; endDate?: string; departmentId?: string; shiftIds?: string[] }
  >,
) {
  return useMutation({
    mutationKey: rotaMutationKeys.notify,
    mutationFn: RotaApi.notifyStaff,
    ...options,
    onSuccess: (data, variables, context) => {
      toast.success(`Published roster emailed to ${data.sentCount} staff members`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      const message = getApiErrorMessage(error, "Failed to send email notifications");
      toast.error(message);
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useClockInForShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: RotaApi.clockIn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rotaQueryKeys.all });
      toast.success("You are clocked in for duty.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error, "Unable to clock in")),
  });
}

export function useClockOutOfShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: RotaApi.clockOut,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rotaQueryKeys.all });
      toast.success("Clocked out. Complete your end-of-day handover.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error, "Unable to clock out")),
  });
}

export function useStartAttendanceBreakMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ attendanceId, reason }: { attendanceId: string; reason?: string }) => RotaApi.startBreak(attendanceId, reason),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: rotaQueryKeys.all }); toast.success("Break started. Your shift timer is paused."); },
    onError: (error) => toast.error(getApiErrorMessage(error, "Unable to start break")),
  });
}

export function useEndAttendanceBreakMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (attendanceId: string) => RotaApi.endBreak(attendanceId),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: rotaQueryKeys.all }); toast.success("Break ended. Your shift timer has resumed."); },
    onError: (error) => toast.error(getApiErrorMessage(error, "Unable to resume shift")),
  });
}

export function useCreateEodReportMutation() {
  const queryClient = useQueryClient();
  return useMutation<ShiftEodReport, Error, CreateEodReportPayload>({
    mutationFn: RotaApi.createEodReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rotaQueryKeys.all });
      toast.success("End-of-day handover submitted.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error, "Unable to submit handover")),
  });
}

export function useClaimOpenShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: RotaApi.claimOpenShift,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rotaQueryKeys.all });
      toast.success("Extra shift claimed and added to your schedule.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error, "Unable to claim this shift")),
  });
}

export function useRequestExtraShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ExtraShiftPayload) => RotaApi.requestExtraShift(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rotaQueryKeys.all });
      toast.success("Extra shift added to your schedule.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error, "Unable to request an extra shift")),
  });
}
