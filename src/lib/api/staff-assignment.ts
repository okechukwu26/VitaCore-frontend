import { apiClient } from "./client";

export interface StaffAssignment {
  id: string;
  staffProfileId: string;
  locationId: string;
  departmentId?: string | null;
  isPrimary: boolean;
  isActive: boolean;
  startDate: string;
  endDate?: string | null;
  location?: { id: string; name: string };
  department?: { id: string; name: string } | null;
}

export interface CreateStaffAssignmentInput {
  staffProfileId: string;
  locationId: string;
  departmentId?: string;
  isPrimary?: boolean;
  startDate?: string;
}

export const StaffAssignmentApi = {
  getByStaff: (staffProfileId: string) =>
    apiClient
      .get<{ data: StaffAssignment[] }>(
        `/staff-assignment/staff/${staffProfileId}`,
      )
      .then((r) => r.data),

  create: (input: CreateStaffAssignmentInput) =>
    apiClient
      .post<{ data: StaffAssignment }>("/staff-assignment", input)
      .then((r) => r.data),

  update: (
    id: string,
    input: Partial<CreateStaffAssignmentInput & { isActive: boolean }>,
  ) =>
    apiClient
      .patch<{ data: StaffAssignment }>(`/staff-assignment/${id}`, input)
      .then((r) => r.data),

  end: (id: string) =>
    apiClient
      .patch<{ data: StaffAssignment }>(`/staff-assignment/${id}/end`, {})
      .then((r) => r.data),
};
