"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { toast } from "sonner";
import {
  WardsBedsApi,
  type Ward,
  type Room,
  type Bed,
} from "@/lib/api/wards-beds";
import { getApiErrorMessage } from "@/lib/api/client";

export function useCreateWardMutation(
  options?: UseMutationOptions<
    Ward,
    Error,
    {
      locationId: string;

      name: string;
      wardType?: string;
      capacity?: number;
    }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: WardsBedsApi.createWard,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["wards"] });
      toast.success(`Ward "${data.name}" created successfully`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to create ward"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useCreateRoomMutation(
  options?: UseMutationOptions<
    Room,
    Error,
    { wardId: string; name: string; roomType?: string }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: WardsBedsApi.createRoom,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["wards"] });
      toast.success(`Room "${data.code}" created successfully`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to create room"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useCreateBedMutation(
  options?: UseMutationOptions<
    Bed,
    Error,
    {
      wardId: string;
      roomId?: string;

      name: string;
      bedType?: string;
      status?: string;
    }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: WardsBedsApi.createBed,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["beds"] });
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["wards"] });
      toast.success(`Bed "${data.code}" added successfully`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to create bed"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useUpdateBedMutation(
  id: string,
  options?: UseMutationOptions<Bed, Error, Partial<Bed>>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: Partial<Bed>) => WardsBedsApi.updateBed(id, input),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["beds"] });
      toast.success("Bed status updated");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to update bed"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
