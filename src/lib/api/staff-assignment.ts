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
  location?: { id: string; name: string; code?: string | null; city?: string | null };
  department?: { id: string; name: string; code?: string | null } | null;
  staffProfile?: {
    id: string;
    membership?: {
      id: string;
      user?: {
        firstName: string;
        lastName: string;
        email: string;
      };
    };
  };
}

export interface CreateStaffAssignmentInput {
  staffProfileId: string;
  locationId: string;
  departmentId?: string;
  isPrimary?: boolean;
  startDate?: string;
}

export interface StaffAssignmentsQueryParams {
  page?: number;
  limit?: number;
  locationId?: string;
  departmentId?: string;
  isPrimary?: "true" | "false";
  isActive?: "true" | "false";
}

export const StaffAssignmentApi = {
  getAll: (params?: StaffAssignmentsQueryParams) =>
    apiClient
      .get<{
        data: {
          result: StaffAssignment[];
          total: number;
          totalInDb: number;
          totalPages: number;
        };
      }>("/staff-assignment", { params })
      .then((r) => r.data),

  getMine: () =>
    apiClient
      .get<{ data: StaffAssignment[] }>("/staff-assignment/me")
      .then((r) => r.data),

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

  end: (id: string, endDate?: string) =>
    apiClient
      .patch<{ data: StaffAssignment }>(
        `/staff-assignment/${id}/end`,
        endDate ? { endDate } : {},
      )
      .then((r) => r.data),

  makePrimary: (id: string) =>
    apiClient
      .patch<{ data: StaffAssignment }>(
        `/staff-assignment/make/primary/${id}`,
        {},
      )
      .then((r) => r.data),

  makeSecondary: (id: string) =>
    apiClient
      .patch<{ data: StaffAssignment }>(
        `/staff-assignment/make/secondary/${id}`,
        {},
      )
      .then((r) => r.data),
};
