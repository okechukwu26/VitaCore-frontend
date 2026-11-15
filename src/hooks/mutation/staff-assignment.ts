import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  StaffAssignmentApi,
  CreateStaffAssignmentInput,
} from "@/lib/api/staff-assignment";
import { staffAssignmentKeys } from "../query/staff-assignment";
import { toast } from "sonner";

export function useCreateStaffAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateStaffAssignmentInput) =>
      StaffAssignmentApi.create(input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: staffAssignmentKeys.byStaff(variables.staffProfileId),
      });
      toast.success("Staff assignment created");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to create assignment",
      );
    },
  });
}

export function useUpdateStaffAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...input
    }: { id: string; staffProfileId: string } & Partial<CreateStaffAssignmentInput>) =>
      StaffAssignmentApi.update(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: staffAssignmentKeys.byStaff(variables.staffProfileId),
      });
      toast.success("Staff assignment updated");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to update assignment",
      );
    },
  });
}

export function useEndStaffAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string; staffProfileId: string }) =>
      StaffAssignmentApi.end(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: staffAssignmentKeys.byStaff(variables.staffProfileId),
      });
      toast.success("Staff assignment ended");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to end assignment",
      );
    },
  });
}
