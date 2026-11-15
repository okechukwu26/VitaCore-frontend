import { useQuery } from "@tanstack/react-query";
import { StaffAssignmentApi } from "@/lib/api/staff-assignment";

export const staffAssignmentKeys = {
  all: ["staff-assignments"] as const,
  byStaff: (staffProfileId: string) =>
    [...staffAssignmentKeys.all, "staff", staffProfileId] as const,
};

export function useStaffAssignments(staffProfileId: string | undefined) {
  return useQuery({
    queryKey: staffAssignmentKeys.byStaff(staffProfileId!),
    queryFn: () => StaffAssignmentApi.getByStaff(staffProfileId!),
    enabled: !!staffProfileId,
  });
}
