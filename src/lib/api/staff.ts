import { PaginatedDataRes } from "./../../interface/http";
import { apiClient, unwrapApiResponse } from "@/lib/api/client";
import { buildQueryString } from "./queryBuilder";

export type EmploymentType = "FULL_TIME" | "PART_TIME" | "CONTRACT" | "LOCUM";

export interface StaffProfile {
  id: string;
  employeeNo: string;
  locationId: string | null;
  departmentId: string | null;
  jobTitle: string | null;
  specialty: string | null;
  licenseNumber: string | null;
  employmentType: EmploymentType | null;
  hireDate: string | null;
  terminationDate: string | null;
  isActive: boolean;
  location: { id: string; name: string } | null;
  department: { id: string; name: string } | null;
  membership: {
    id: string;
    type: string;
    primaryLocation: { id: string; name: string } | null;
    primaryDepartment: { id: string; name: string } | null;
    roles: { role: { name: string } }[];
    user: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      profileUrl?: string | null;
    };
  };
}

export const StaffApi = {
  async getStaffProfiles(params: any): Promise<PaginatedDataRes<StaffProfile>> {
    const queryString = buildQueryString(params);
    const data = await apiClient.get(`/staff-profile${queryString}`);
    return data?.data;
  },

  async getMyProfile(): Promise<StaffProfile> {
    return unwrapApiResponse<StaffProfile>(apiClient.get("/staff-profile/me"));
  },

  async createStaffProfile(
    input: Partial<StaffProfile>,
  ): Promise<StaffProfile> {
    return unwrapApiResponse<StaffProfile>(
      apiClient.post("/staff-profile", input),
    );
  },

  async updateStaffProfile(
    id: string,
    input: Partial<StaffProfile>,
  ): Promise<StaffProfile> {
    return unwrapApiResponse<StaffProfile>(
      apiClient.patch(`/staff-profile/${id}`, input),
    );
  },
};
