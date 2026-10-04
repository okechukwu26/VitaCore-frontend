"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { DepartmentApi } from "@/lib/api/department";
import {
  CreateDepartmentInput,
  Department,
  UpdateDepartmentInput,
} from "@/interface/department";
import { getApiErrorMessage } from "@/lib/api/client";
import { departmentQueryKeys } from "../query/department";
// adjust path to your query file

export const departmentMutationKeys = {
  create: ["create_department"] as const,
  update: ["update_department"] as const,
  deactivate: ["deactivate_department"] as const,
};

export function useCreateDepartment(
  options?: UseMutationOptions<Department, Error, FormData>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: DepartmentApi.createDepartment,
    mutationKey: departmentMutationKeys.create,
    ...options,
    onSuccess: (data, variables, context) => {
      toast.success("department created successfully");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }

      queryClient.invalidateQueries({
        queryKey: departmentQueryKeys.all,
      });
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Couldn't create department"));

      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useUpdateDepartment(
  options?: UseMutationOptions<
    Department,
    Error,
    { id: string; input: FormData }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }) => DepartmentApi.updateDepartment(id, input),
    mutationKey: departmentMutationKeys.update,
    ...options,
    onSuccess: (data, variables, context) => {
      toast.success("update successfuly");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }

      queryClient.invalidateQueries({
        queryKey: departmentQueryKeys.all,
      });
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Couldn't update department"));

      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useDeactivateDepartment(
  options?: UseMutationOptions<void, Error, string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => DepartmentApi.deactivateDepartment(id),
    mutationKey: departmentMutationKeys.deactivate,
    ...options,
    onSuccess: (data, variables, context) => {
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }

      queryClient.invalidateQueries({
        queryKey: departmentQueryKeys.all,
      });
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Couldn't deactivate department"));

      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export const DepartmentMutations = {
  useCreateDepartment,
  useUpdateDepartment,
  useDeactivateDepartment,
};
