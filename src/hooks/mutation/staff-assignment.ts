import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  StaffAssignmentApi,
  CreateStaffAssignmentInput,
} from "@/lib/api/staff-assignment";
import { staffAssignmentKeys } from "../query/staff-assignment";
import { getApiErrorMessage } from "@/lib/api/client";
import { toast } from "sonner";

export function useCreateStaffAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateStaffAssignmentInput) =>
      StaffAssignmentApi.create(input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: staffAssignmentKeys.all });
      queryClient.invalidateQueries({
        queryKey: staffAssignmentKeys.byStaff(variables.staffProfileId),
      });
      queryClient.invalidateQueries({ queryKey: ["staff-profiles"] });
      toast.success("Staff assignment created");
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Failed to create assignment"));
    },
  });
}

export function useEndStaffAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string; staffProfileId?: string }) =>
      StaffAssignmentApi.end(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: staffAssignmentKeys.all });
      if (variables.staffProfileId) {
        queryClient.invalidateQueries({
          queryKey: staffAssignmentKeys.byStaff(variables.staffProfileId),
        });
      }
      queryClient.invalidateQueries({ queryKey: ["staff-profiles"] });
      toast.success("Staff assignment ended");
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Failed to end assignment"));
    },
  });
}

export function useMakePrimaryAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string; staffProfileId?: string }) =>
      StaffAssignmentApi.makePrimary(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: staffAssignmentKeys.all });
      if (variables.staffProfileId) {
        queryClient.invalidateQueries({
          queryKey: staffAssignmentKeys.byStaff(variables.staffProfileId),
        });
      }
      queryClient.invalidateQueries({ queryKey: ["staff-profiles"] });
      toast.success("Primary location updated");
    },
    onError: (error: unknown) => {
      toast.error(
        getApiErrorMessage(error, "Failed to set primary assignment"),
      );
    },
  });
}

export function useMakeSecondaryAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string; staffProfileId?: string }) =>
      StaffAssignmentApi.makeSecondary(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: staffAssignmentKeys.all });
      if (variables.staffProfileId) {
        queryClient.invalidateQueries({
          queryKey: staffAssignmentKeys.byStaff(variables.staffProfileId),
        });
      }
      queryClient.invalidateQueries({ queryKey: ["staff-profiles"] });
      toast.success("Assignment set to secondary");
    },
    onError: (error: unknown) => {
      toast.error(
        getApiErrorMessage(error, "Failed to update assignment priority"),
      );
    },
  });
}
