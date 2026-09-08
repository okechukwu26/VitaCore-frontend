// hooks/query/membership.ts (or hooks/mutation/membershipRole.ts)
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { MembershipRoleApi } from "@/lib/api/membershipRole";
import { IAssignRole, IChangeRole } from "@/interface/memberRole";
import { AxiosError } from "@/interface/http";
import { MemberShipApi } from "@/lib/api/membership";

interface UseAssignRoleOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: AxiosError) => void;
}

export function useAssignRole(options?: UseAssignRoleOptions) {
  const queryClient = useQueryClient();

  return useMutation<any, AxiosError, IAssignRole>({
    mutationFn: (body: IAssignRole) => MembershipRoleApi.assignRole(body),
    onSuccess: (data) => {
      toast.success(data.message ?? "Role assigned successfully");
      queryClient.invalidateQueries({ queryKey: ["memberships"] });
      options?.onSuccess?.(data);
    },
    onError: (error: AxiosError) => {
      toast.error(error.response.data.message ?? "Failed to assign role");
      options?.onError?.(error);
    },
  });
}

interface UseChangeRoleOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: AxiosError) => void;
}

export function useChangeRole(options?: UseChangeRoleOptions) {
  const queryClient = useQueryClient();

  return useMutation<any, AxiosError, IChangeRole>({
    mutationFn: (body: IChangeRole) => MembershipRoleApi.changeRole(body),
    onSuccess: (data) => {
      toast.success(data.message ?? "Role changed successfully");
      queryClient.invalidateQueries({ queryKey: ["memberships"] });
      options?.onSuccess?.(data);
    },
    onError: (error: AxiosError) => {
      toast.error(error.response.data.message ?? "Failed to change role");
      options?.onError?.(error);
    },
  });
}

interface UseRemoveRoleOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: AxiosError) => void;
}

export function useRemoveRole(options?: UseRemoveRoleOptions) {
  const queryClient = useQueryClient();

  return useMutation<any, AxiosError, IAssignRole>({
    mutationFn: (body: IAssignRole) => MembershipRoleApi.removeRole(body),
    onSuccess: (data) => {
      toast.success(data.message ?? "Role removed successfully");
      queryClient.invalidateQueries({ queryKey: ["memberships"] });
      options?.onSuccess?.(data);
    },
    onError: (error: AxiosError) => {
      toast.error(error.response.data.message ?? "Failed to remove role");
      options?.onError?.(error);
    },
  });
}
export function useSuspendMember(options?: UseRemoveRoleOptions) {
  const queryClient = useQueryClient();

  return useMutation<any, AxiosError, string>({
    mutationFn: MemberShipApi.susependMember,
    onSuccess: (data) => {
      console.log(data);
      toast.success(data.message ?? "member suspended");
      queryClient.invalidateQueries({ queryKey: ["memberships"] });
      options?.onSuccess?.(data);
    },
    onError: (error: AxiosError) => {
      console.log(error);
      toast.error(error.response.data.message ?? "Failed to remove role");
      // options?.onError?.(error);
    },
  });
}
export function useReactivateMember(options?: UseRemoveRoleOptions) {
  const queryClient = useQueryClient();

  return useMutation<any, AxiosError, string>({
    mutationFn: MemberShipApi.reactivateMember,
    onSuccess: (data) => {
      console.log(data);
      toast.success(data.message ?? "member reactivated");
      queryClient.invalidateQueries({ queryKey: ["memberships"] });
      options?.onSuccess?.(data);
    },
    onError: (error: AxiosError) => {
      console.log(error);
      toast.error(error.response.data.message ?? "Failed to remove role");
      // options?.onError?.(error);
    },
  });
}
export function useDeactivateMember(options?: UseRemoveRoleOptions) {
  const queryClient = useQueryClient();

  return useMutation<any, AxiosError, string>({
    mutationFn: MemberShipApi.deactivateMember,
    onSuccess: (data) => {
      console.log(data);
      toast.success(data.message ?? "member deactivated");
      queryClient.invalidateQueries({ queryKey: ["memberships"] });
      options?.onSuccess?.(data);
    },
    onError: (error: AxiosError) => {
      console.log(error);
      toast.error(error.response.data.message ?? "Failed to remove role");
      // options?.onError?.(error);
    },
  });
}
