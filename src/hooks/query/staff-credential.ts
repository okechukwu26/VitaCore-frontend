import { useQuery } from "@tanstack/react-query";
import { StaffCredentialApi } from "@/lib/api/staff-credential";

export const staffCredentialKeys = {
  all: ["staff-credentials"] as const,
  byStaff: (staffProfileId: string) =>
    [...staffCredentialKeys.all, "staff", staffProfileId] as const,
  pending: (page: number) =>
    [...staffCredentialKeys.all, "pending", page] as const,
};

export function useStaffCredentials(staffProfileId: string | undefined) {
  return useQuery({
    queryKey: staffCredentialKeys.byStaff(staffProfileId!),
    queryFn: () => StaffCredentialApi.getByStaff(staffProfileId!),
    enabled: !!staffProfileId,
  });
}

export function usePendingCredentials(page = 1, limit = 20) {
  return useQuery({
    queryKey: staffCredentialKeys.pending(page),
    queryFn: () => StaffCredentialApi.getPending(page, limit),
  });
}
