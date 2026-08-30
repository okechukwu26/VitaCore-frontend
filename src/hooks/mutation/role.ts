"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  RoleApi,
  type AssignRoleInput,
  type CreateRoleInput,
  type UpdateRoleInput,
} from "@/lib/api/role";
import { Role } from "@/lib/api/auth";
import { roleQueryKeys } from "@/hooks/query/role";
import { getApiErrorMessage } from "@/lib/api/client";

export const roleMutationKeys = {
  create: ["roles", "create"] as const,
  update: (id: string) => ["roles", "update", id] as const,
  assign: ["roles", "assign"] as const,
  delete: (id: string) => ["roles", "delete", id] as const,
};

export function useCreateRoleMutation(
  options?: UseMutationOptions<Role, Error, CreateRoleInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: roleMutationKeys.create,
    mutationFn: RoleApi.createRole,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: roleQueryKeys.all });
      toast.success(`Role "${data.name}" created successfully`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to create role"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useUpdateRoleMutation(
  id: string,
  options?: UseMutationOptions<Role, Error, UpdateRoleInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: roleMutationKeys.update(id),
    mutationFn: (input: UpdateRoleInput) => RoleApi.updateRole(id, input),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: roleQueryKeys.all });
      toast.success(`Role updated successfully`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to update role"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useAssignRoleMutation(
  options?: UseMutationOptions<{ message: string }, Error, AssignRoleInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: roleMutationKeys.assign,
    mutationFn: RoleApi.assignRole,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: roleQueryKeys.all });
      toast.success("Role assigned to member");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to assign role"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useDeleteRoleMutation(
  options?: UseMutationOptions<{ success: boolean }, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["roles", "delete"],
    mutationFn: RoleApi.deleteRole,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: roleQueryKeys.all });
      toast.success("Role deleted successfully");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to delete role"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
