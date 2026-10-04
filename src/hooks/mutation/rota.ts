// src/hooks/mutation/rota.ts
import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AutoGenerateRotaPayload,
  AutoGenerateRotaResult,
  CreateShiftTemplatePayload,
  RotaApi,
  ShiftTemplate,
  UpdateShiftTemplatePayload,
} from "@/lib/api/rota";
import { rotaQueryKeys } from "@/hooks/query/rota";
import { getApiErrorMessage } from "@/lib/api/client";

export const rotaMutationKeys = {
  createTemplate: ["rota", "templates", "create"] as const,
  updateTemplate: (id: string) => ["rota", "templates", "update", id] as const,
  deleteTemplate: (id: string) => ["rota", "templates", "delete", id] as const,
  autoGenerate: ["rota", "generate"] as const,
  notify: ["rota", "notify"] as const,
};

export function useCreateShiftTemplateMutation(
  options?: UseMutationOptions<
    ShiftTemplate,
    Error,
    CreateShiftTemplatePayload
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: rotaMutationKeys.createTemplate,
    mutationFn: RotaApi.createShiftTemplate,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: rotaQueryKeys.templates() });
      toast.success(
        `Shift definition "${data.name}" created (${data.startTime} - ${data.endTime})`,
      );
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      const message = getApiErrorMessage(
        error,
        "Failed to create shift definition",
      );
      toast.error(message);
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useSeedStandardShiftTemplatesMutation(
  options?: UseMutationOptions<
    ShiftTemplate[],
    Error,
    { locationId: string; departmentId: string }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      locationId,
      departmentId,
    }: {
      locationId: string;
      departmentId: string;
    }) => RotaApi.seedStandardShiftTemplates(locationId, departmentId),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: rotaQueryKeys.templates() });
      toast.success(
        `Successfully seeded ${data.length} standard shifts for selected department and location!`,
      );
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      const message = getApiErrorMessage(
        error,
        "Failed to seed standard shifts",
      );
      toast.error(message);
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useUpdateShiftTemplateMutation(
  id: string,
  options?: UseMutationOptions<
    ShiftTemplate,
    Error,
    UpdateShiftTemplatePayload
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: rotaMutationKeys.updateTemplate(id),
    mutationFn: (input: UpdateShiftTemplatePayload) =>
      RotaApi.updateShiftTemplate(id, input),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: rotaQueryKeys.templates() });
      toast.success(`Shift definition "${data.name}" updated successfully`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      const message = getApiErrorMessage(
        error,
        "Failed to update shift definition",
      );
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
      const message = getApiErrorMessage(
        error,
        "Failed to remove shift definition",
      );
      toast.error(message);
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useAutoGenerateRotaMutation(
  options?: UseMutationOptions<
    AutoGenerateRotaResult,
    Error,
    AutoGenerateRotaPayload
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: rotaMutationKeys.autoGenerate,
    mutationFn: RotaApi.autoGenerateRota,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["shifts"] });
      queryClient.invalidateQueries({ queryKey: rotaQueryKeys.all });
      toast.success(
        `Duty rota successfully generated: ${data.totalShiftsCreated} shifts assigned across ${data.staffCount} staff members!`,
      );
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      const message = getApiErrorMessage(
        error,
        "Failed to auto-generate duty rota",
      );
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
    {
      startDate?: string;
      endDate?: string;
      departmentId?: string;
      shiftIds?: string[];
    }
  >,
) {
  return useMutation({
    mutationKey: rotaMutationKeys.notify,
    mutationFn: RotaApi.notifyStaff,
    ...options,
    onSuccess: (data, variables, context) => {
      toast.success(
        `Published roster emailed to ${data.sentCount} staff members`,
      );
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      const message = getApiErrorMessage(
        error,
        "Failed to send email notifications",
      );
      toast.error(message);
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

// Re-export mutations for backward compatibility
export {
  useScheduleShiftMutation,
  useUpdateShiftMutation,
  useDeleteShiftMutation,
  useClaimOpenShiftMutation,
  useRequestExtraShiftMutation,
  useRequestShiftSwapMutation,
  useAcceptShiftSwapMutation,
  useDecideShiftSwapMutation,
  useCancelShiftSwapMutation,
} from "./shift";

export {
  useClockInForShiftMutation,
  useClockOutOfShiftMutation,
  useStartAttendanceBreakMutation,
  useEndAttendanceBreakMutation,
  useAutoClockOutMutation,
  useManualAdjustAttendanceMutation,
} from "./attendance";

export {
  useCreateEodReportMutation,
  useUpdateEodReportMutation,
  useReviewEodReportMutation,
  useDeleteEodReportMutation,
} from "./eod";

export {
  useSubmitTimesheetMutation,
  useReviewTimesheetMutation,
} from "./timesheet";
