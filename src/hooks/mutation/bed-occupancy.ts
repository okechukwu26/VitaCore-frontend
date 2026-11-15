"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  BedOccupancyApi,
  type BedOccupancy,
  type CheckInBedInput,
  type CheckOutBedInput,
  type TransferBedInput,
} from "@/lib/api/bed-occupancy";
import { getApiErrorMessage } from "@/lib/api/client";

export function useCheckInBedMutation(
  options?: UseMutationOptions<BedOccupancy, Error, CheckInBedInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: BedOccupancyApi.checkIn,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["bed-occupancies"] });
      queryClient.invalidateQueries({ queryKey: ["beds"] });
      queryClient.invalidateQueries({ queryKey: ["admissions"] });
      toast.success("Patient checked into bed");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to check in bed"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useCheckOutBedMutation(
  options?: UseMutationOptions<BedOccupancy, Error, CheckOutBedInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: BedOccupancyApi.checkOut,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["bed-occupancies"] });
      queryClient.invalidateQueries({ queryKey: ["beds"] });
      queryClient.invalidateQueries({ queryKey: ["admissions"] });
      toast.success("Patient checked out from bed");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to check out bed"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useTransferBedMutation(
  options?: UseMutationOptions<BedOccupancy, Error, TransferBedInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: BedOccupancyApi.transferBed,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["bed-occupancies"] });
      queryClient.invalidateQueries({ queryKey: ["beds"] });
      queryClient.invalidateQueries({ queryKey: ["admissions"] });
      toast.success("Bed transfer completed");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to transfer bed"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
