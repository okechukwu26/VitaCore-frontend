import { useMutation, useQueryClient } from "@tanstack/react-query";

import { inviteApi } from "@/lib/api/invite";
import { SendInviteInput } from "@/components/dashboard/_components/user/InviteUsageDialog";
// import {
//   AcceptInviteResponse,
//   DeclineInviteResponse,
// } from "@/interface/invite"; // adjust path
import { toast } from "sonner";
import { AcceptInvite } from "@/interface/invite";
import { AxiosError } from "@/interface/http";
import { inviteQueryKeys } from "../query/invite";
import { BulkInviteRow } from "@/lib/bulkinvite";
import { MembershipType } from "@/components/dashboard/_components/user/invite.schema";

interface UseCreateInviteOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: AxiosError) => void;
}
export interface BulkInviteEntry {
  firstName: string;
  lastName: string;
  email: string;
  roleId: string;
  type: MembershipType;
}

export function useCreateBulkInvite(options?: UseCreateInviteOptions) {
  const queryClient = useQueryClient();
  return useMutation<any, AxiosError, BulkInviteEntry[]>({
    mutationKey: ["create_bulk_invite"],
    mutationFn: inviteApi.bulkInvite,
    onSuccess: (data) => {
      toast.success(data.message ?? "Invite created successfully");
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      queryClient.invalidateQueries({ queryKey: ["invites"] });
      options?.onSuccess?.(data);
    },
    onError: (error: AxiosError) => {
      toast.error(error.response.data.message ?? "Failed to send invite");
      options?.onError?.(error);
    },
  });
}

export function useCreateInvite(options?: UseCreateInviteOptions) {
  const queryClient = useQueryClient();

  return useMutation<any, AxiosError, SendInviteInput>({
    mutationFn: (invite: SendInviteInput) => inviteApi.createInvite(invite),
    onSuccess: (data) => {
      toast.success(data.message ?? "Invite created successfully");
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      queryClient.invalidateQueries({ queryKey: ["invites"] });
      options?.onSuccess?.(data);
    },
    onError: (error: AxiosError) => {
      toast.error(error.response.data.message ?? "Failed to send invite");
      options?.onError?.(error);
    },
  });
}

interface UseAcceptInviteOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: AxiosError) => void;
}

export function useAcceptInvite(options?: UseAcceptInviteOptions) {
  const queryClient = useQueryClient();

  return useMutation<any, AxiosError, AcceptInvite>({
    mutationFn: inviteApi.acceptInvite,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      queryClient.invalidateQueries({ queryKey: ["invites"] });
      options?.onSuccess?.(data);
    },
    onError: (error: AxiosError) => {
      toast.error(error.response.data.message ?? "Failed to accept invite");
      options?.onError?.(error);
    },
  });
}

interface UseDeclineInviteOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: AxiosError) => void;
}

export function useRevokeInvite(options?: UseDeclineInviteOptions) {
  return useMutation<any, AxiosError, string>({
    mutationFn: (token: string) => inviteApi.revokeInvite(token),
    onSuccess: (data) => {
      options?.onSuccess?.(data);
    },
    onError: (error: AxiosError) => {
      toast.error(error.response.data.message ?? "Failed to revoke invite");
      options?.onError?.(error);
    },
  });
}
interface UseRevokeInviteOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: AxiosError) => void;
}

export function useRejectInvite(options?: UseRevokeInviteOptions) {
  const queryClient = useQueryClient();

  return useMutation<any, AxiosError, string>({
    mutationFn: (id: string) => inviteApi.rejectInvite(id),
    onSuccess: (data) => {
      toast.success(data.message ?? "Invite rejected");
      queryClient.invalidateQueries({ queryKey: ["invites"] });
      options?.onSuccess?.(data);
    },
    onError: (error) => {
      toast.error(error.response.data.message ?? "Failed to revoke invite");
      options?.onError?.(error);
    },
  });
}

interface UseResendInviteOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: AxiosError) => void;
}

export function useResendInvite(options?: UseResendInviteOptions) {
  const queryClient = useQueryClient();

  return useMutation<any, AxiosError, string>({
    mutationFn: (id: string) => inviteApi.resendInvite(id),
    onSuccess: (data) => {
      toast.success(data.message ?? "Invite resent");
      queryClient.invalidateQueries({
        queryKey: inviteQueryKeys.paginated({ page: 1, limit: 10, search: "" }),
      });
      options?.onSuccess?.(data);
    },
    onError: (error) => {
      toast.error(error.response.data.message ?? "Failed to resend invite");
      options?.onError?.(error);
    },
  });
}
