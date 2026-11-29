import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  StaffCredentialApi,
  UploadCredentialInput,
  ReviewCredentialInput,
} from "@/lib/api/staff-credential";
import { staffCredentialKeys } from "../query/staff-credential";
import { toast } from "sonner";

export function useUploadCredential() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UploadCredentialInput) =>
      StaffCredentialApi.upload(input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: staffCredentialKeys.byStaff(variables.staffProfileId),
      });
      queryClient.invalidateQueries({
        queryKey: staffCredentialKeys.all,
      });
      toast.success("Credential uploaded successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to upload credential",
      );
    },
  });
}

export function useReviewCredential() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...input
    }: { id: string; staffProfileId?: string } & ReviewCredentialInput) =>
      StaffCredentialApi.review(id, input),
    onSuccess: (_, variables) => {
      if (variables.staffProfileId) {
        queryClient.invalidateQueries({
          queryKey: staffCredentialKeys.byStaff(variables.staffProfileId),
        });
      }
      queryClient.invalidateQueries({
        queryKey: staffCredentialKeys.all,
      });
      toast.success(
        `Credential ${variables.action === "approve" ? "approved" : "rejected"} successfully`,
      );
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to review credential",
      );
    },
  });
}

export function useDeleteCredential() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
    }: {
      id: string;
      staffProfileId: string;
    }) => StaffCredentialApi.delete(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: staffCredentialKeys.byStaff(variables.staffProfileId),
      });
      queryClient.invalidateQueries({
        queryKey: staffCredentialKeys.all,
      });
      toast.success("Credential deleted");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to delete credential",
      );
    },
  });
}
