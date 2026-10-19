"use client";

import {
  useMutation,
  useQueryClient,
  type MutationFunctionContext,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AppointmentsApi,
  type Appointment,
  type BookAppointmentInput,
  type WalkInQueueInput,
} from "@/lib/api/appointments";
import { getApiErrorMessage } from "@/lib/api/client";

export function useBookAppointmentMutation(
  options?: UseMutationOptions<Appointment, Error, BookAppointmentInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: AppointmentsApi.bookAppointment,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      toast.success("Appointment booked successfully");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to book appointment"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useWalkInQueueMutation(
  options?: UseMutationOptions<Appointment, Error, WalkInQueueInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: AppointmentsApi.walkInQueue,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      toast.success("Walk-in ticket generated and added to queue");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to generate walk-in ticket"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useUpdateAppointmentStatusMutation(
  id: string,
  options?: UseMutationOptions<Appointment, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (status: string) => AppointmentsApi.updateStatus(id, status),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      toast.success("Appointment status updated");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to update appointment status"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useUpdateAppointmentStatusActionMutation(
  options?: UseMutationOptions<Appointment, Error, { id: string; status: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      AppointmentsApi.updateStatus(id, status),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      toast.success("Appointment status updated");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to update appointment status"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useRescheduleAppointmentMutation(
  id: string,
  options?: UseMutationOptions<Appointment, Error, { scheduledAt: string; durationMinutes?: number }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input) => AppointmentsApi.rescheduleAppointment(id, input),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      toast.success("Appointment rescheduled successfully");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to reschedule appointment"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useCancelAppointmentMutation(
  id: string,
  options?: UseMutationOptions<Appointment, Error, string | undefined>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reason?: string) => AppointmentsApi.cancelAppointment(id, reason),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      toast.success("Appointment cancelled");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to cancel appointment"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useRespondToAppointmentChangeRequestMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ appointmentId, requestId, ...input }: {
      appointmentId: string;
      requestId: string;
      accept: boolean;
      message?: string;
    }) => AppointmentsApi.respondToChangeRequest(appointmentId, requestId, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      toast.success(variables.accept ? "New appointment time accepted" : "New appointment time declined");
    },
    onError: (error) => toast.error(getApiErrorMessage(error, "Unable to respond to this appointment request")),
  });
}

export function useRequestAppointmentChangeMutation(
  id: string,
  options?: UseMutationOptions<unknown, Error, {
    proposedAt: string;
    durationMinutes?: number;
    message?: string;
  }>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input) => AppointmentsApi.requestAppointmentChange(id, input),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      toast.success("New appointment time sent to the patient for approval");
      options?.onSuccess?.(data, variables, undefined, context as MutationFunctionContext);
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Unable to send the appointment request"));
      options?.onError?.(error, variables, undefined, context as MutationFunctionContext);
    },
  });
}
