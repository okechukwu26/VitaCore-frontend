"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { LocationApi } from "@/lib/api/location";
import {
  CreateLocationInput,
  Location,
  LocationStatus,
  UpdateLocationInput,
} from "@/interface/location";
import { getApiErrorMessage } from "@/lib/api/client";
import { locationQueryKeys } from "../query/location";
// adjust path to your query file

export const locationMutationKeys = {
  create: ["create_location"] as const,
  update: ["update_location"] as const,
  deactivate: ["deactivate_location"] as const,
  deleteImage: ["delete_image"] as const,
};

export function useCreateLocation(
  options?: UseMutationOptions<Location, Error, FormData>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: LocationApi.createLocation,
    mutationKey: locationMutationKeys.create,
    ...options,
    onSuccess: (data, variables, context) => {
      toast.success("Location created successfully");
      if (options?.onSuccess)
        (options.onSuccess as any)(data, variables, context);
      queryClient.invalidateQueries({ queryKey: locationQueryKeys.all });
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Couldn't create location"));
      if (options?.onError) (options.onError as any)(error, variables, context);
    },
  });
}

export function useUpdateLocation(
  options?: UseMutationOptions<
    Location,
    Error,
    { id: string; input: FormData }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }) => LocationApi.updateLocation(id, input),
    mutationKey: locationMutationKeys.update,
    ...options,
    onSuccess: (data, variables, context) => {
      toast.success("location updated");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }

      queryClient.invalidateQueries({
        queryKey: locationQueryKeys.all,
      });
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Couldn't update location"));

      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useUpdateLocationStatus(
  status: LocationStatus,
  options?: UseMutationOptions<void, Error, string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => LocationApi.updateLocatioStatus(id, status),
    mutationKey: locationMutationKeys.deactivate,
    ...options,
    onSuccess: (data, variables, context) => {
      toast.success("location status updated");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }

      queryClient.invalidateQueries({
        queryKey: locationQueryKeys.all,
      });
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Couldn't deactivate location"));

      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
export function useDeleteLocationImages(
  options?: UseMutationOptions<
    void,
    Error,
    { locationId: string; imageId: string }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ locationId, imageId }) =>
      LocationApi.DeleteLocationImage(locationId, imageId),
    mutationKey: locationMutationKeys.deleteImage,
    ...options,
    onSuccess: (data, variables, context) => {
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }

      queryClient.invalidateQueries({
        queryKey: locationQueryKeys.all,
      });
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Couldn't delete location image"));

      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export const LocationMutations = {
  useCreateLocation,
  useUpdateLocation,
  useUpdateLocationStatus,
  useDeleteLocationImages,
};
