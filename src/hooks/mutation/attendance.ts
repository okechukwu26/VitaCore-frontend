// src/hooks/mutation/attendance.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AttendanceApi,
  ManualAdjustAttendancePayload,
} from "@/lib/api/attendance";
import { attendanceQueryKeys } from "@/hooks/query/attendance";
import { eodQueryKeys } from "@/hooks/query/eod";
import { getApiErrorMessage } from "@/lib/api/client";

export function useClockInForShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: AttendanceApi.clockIn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: eodQueryKeys.all });
      toast.success("You are clocked in for duty.");
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Unable to clock in")),
  });
}

export function useClockOutOfShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: AttendanceApi.clockOut,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: eodQueryKeys.all });
      toast.success("Clocked out. Complete your end-of-day handover.");
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Unable to clock out")),
  });
}

export function useStartAttendanceBreakMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      attendanceId,
      reason,
    }: {
      attendanceId: string;
      reason?: string;
    }) => AttendanceApi.startBreak(attendanceId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.all });
      toast.success("Break started. Shift timer paused.");
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Unable to start break")),
  });
}

export function useEndAttendanceBreakMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (attendanceId: string) => AttendanceApi.endBreak(attendanceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.all });
      toast.success("Break ended and recorded in seconds. Live shift timer resumed.");
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Unable to resume shift")),
  });
}

export function useAutoClockOutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: AttendanceApi.autoClockOut,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.all });
      toast.success(
        `Auto-clock-out completed: ${data.autoClockedOutCount} expired sessions closed.`,
      );
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Failed to run auto-clock-out")),
  });
}

export function useManualAdjustAttendanceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ManualAdjustAttendancePayload;
    }) => AttendanceApi.manualAdjust(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.all });
      toast.success("Attendance session manually adjusted.");
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Failed to adjust attendance")),
  });
}

export function useReopenAttendanceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (attendanceId: string) =>
      AttendanceApi.reopenAttendance(attendanceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: eodQueryKeys.all });
      toast.success("Attendance session reopened. Shift resumed.");
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, "Unable to resume attendance session")),
  });
}

