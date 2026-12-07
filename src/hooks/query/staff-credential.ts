import { useQuery } from "@tanstack/react-query";
import { StaffCredentialApi } from "@/lib/api/staff-credential";

export const staffCredentialKeys = {
  all: ["staff-credentials"] as const,
  mine: () => [...staffCredentialKeys.all, "mine"] as const,
  byStaff: (staffProfileId: string) =>
    [...staffCredentialKeys.all, "staff", staffProfileId] as const,
  pending: (page: number, status: string) =>
    [...staffCredentialKeys.all, "pending", page, status] as const,
};

export function useMyCredentials() {
  return useQuery({
    queryKey: staffCredentialKeys.mine(),
    queryFn: () => StaffCredentialApi.getMine(),
  });
}

export function useStaffCredentials(staffProfileId: string | undefined) {
  return useQuery({
    queryKey: staffCredentialKeys.byStaff(staffProfileId!),
    queryFn: () => StaffCredentialApi.getByStaff(staffProfileId!),
    enabled: !!staffProfileId,
  });
}

export function usePendingCredentials(
  page = 1,
  limit = 20,
  status: "PENDING" | "APPROVED" | "REJECTED" | "ALL" = "PENDING",
  enabled = true,
) {
  return useQuery({
    queryKey: staffCredentialKeys.pending(page, status),
    queryFn: () => StaffCredentialApi.getPending(page, limit, status),
    enabled,
  });
}
