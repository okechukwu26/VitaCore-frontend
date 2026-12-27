import { useQuery } from "@tanstack/react-query";
import {
  StaffAssignmentApi,
  StaffAssignmentsQueryParams,
} from "@/lib/api/staff-assignment";

export const staffAssignmentKeys = {
  all: ["staff-assignments"] as const,
  mine: () => [...staffAssignmentKeys.all, "mine"] as const,
  list: (params?: StaffAssignmentsQueryParams) =>
    [...staffAssignmentKeys.all, "list", params] as const,
  byStaff: (staffProfileId: string) =>
    [...staffAssignmentKeys.all, "staff", staffProfileId] as const,
};

export function useMyStaffAssignments() {
  return useQuery({
    queryKey: staffAssignmentKeys.mine(),
    queryFn: () => StaffAssignmentApi.getMine(),
  });
}

export function useTenantStaffAssignments(
  params?: StaffAssignmentsQueryParams,
  enabled = true,
) {
  return useQuery({
    queryKey: staffAssignmentKeys.list(params),
    queryFn: () => StaffAssignmentApi.getAll(params),
    enabled,
  });
}

export function useStaffAssignments(staffProfileId: string | undefined) {
  return useQuery({
    queryKey: staffAssignmentKeys.byStaff(staffProfileId!),
    queryFn: () => StaffAssignmentApi.getByStaff(staffProfileId!),
    enabled: !!staffProfileId,
  });
}
