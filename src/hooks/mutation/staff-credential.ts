import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  StaffCredentialApi,
  UploadCredentialInput,
  UploadMyCredentialInput,
  ReviewCredentialInput,
} from "@/lib/api/staff-credential";
import { staffCredentialKeys } from "../query/staff-credential";
import { getApiErrorMessage } from "@/lib/api/client";
import { toast } from "sonner";

export function useUploadMyCredential() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UploadMyCredentialInput) =>
      StaffCredentialApi.uploadMine(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffCredentialKeys.all });
      toast.success("Credential uploaded and submitted for approval");
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Failed to upload credential"));
    },
  });
}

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
      toast.success("Credential uploaded and submitted for approval");
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Failed to upload credential"));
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
        `Credential ${variables.action === "approve" ? "approved" : "rejected"}`,
      );
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Failed to review credential"));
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
      staffProfileId?: string;
    }) => StaffCredentialApi.delete(id),
    onSuccess: (_, variables) => {
      if (variables.staffProfileId) {
        queryClient.invalidateQueries({
          queryKey: staffCredentialKeys.byStaff(variables.staffProfileId),
        });
      }
      queryClient.invalidateQueries({
        queryKey: staffCredentialKeys.all,
      });
      toast.success("Credential deleted");
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Failed to delete credential"));
    },
  });
}
