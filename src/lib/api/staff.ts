import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface StaffProfile {
  id: string;
  userId?: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  jobTitle?: string;
  departmentId?: string;
  department: string;
  primaryLocationId?: string;
  primaryLocation?: { id: string; name: string };
  location?: { id: string; name: string };
  licenseNumber: string;
  specialization?: string;
  cadre?: string;
  employmentDate?: string;
  status: "ACTIVE" | "ON_LEAVE" | "SUSPENDED" | "TERMINATED";
  isActive?: boolean;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
  membership?: {
    user?: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      phone?: string;
    };
  };
}

type StaffProfileRow = Omit<Partial<StaffProfile>, "department"> & {
  department?: string | { id: string; name: string };
};

function normalizeStaffProfile(row: StaffProfileRow): StaffProfile {
  const department =
    typeof row.department === "object" && row.department
      ? row.department.name
      : row.department || "";

  return {
    id: row.id || "",
    userId: row.userId || row.user?.id || row.membership?.user?.id,
    fullName:
      row.fullName ||
      [row.user?.firstName ?? row.membership?.user?.firstName, row.user?.lastName ?? row.membership?.user?.lastName]
        .filter(Boolean)
        .join(" ") ||
      "",
    email: row.email || row.user?.email || row.membership?.user?.email || "",
    phone: row.phone || row.user?.phone || row.membership?.user?.phone || "",
    role: row.role || row.jobTitle || "",
    jobTitle: row.jobTitle,
    departmentId: row.departmentId,
    department,
    primaryLocationId: row.primaryLocationId || row.location?.id,
    primaryLocation: row.primaryLocation || row.location,
    licenseNumber: row.licenseNumber || "",
    specialization: row.specialization,
    cadre: row.cadre,
    employmentDate: row.employmentDate,
    status: row.status || "ACTIVE",
    isActive: row.isActive,
    user: row.user,
    membership: row.membership,
  };
}

export const StaffApi = {
  async getStaffProfiles(): Promise<StaffProfile[]> {
    try {
      const res = await unwrapApiResponse<StaffProfileRow[] | { data?: StaffProfileRow[]; result?: StaffProfileRow[] }>(
        apiClient.get("/staff-profile")
      );
      const rows = Array.isArray(res) ? res : res.data || res.result || [];
      return rows.map(normalizeStaffProfile);
    } catch {
      return [];
    }
  },

  async createStaffProfile(input: Partial<StaffProfile>): Promise<StaffProfile> {
    return unwrapApiResponse<StaffProfile>(apiClient.post("/staff-profile", input));
  },

  async updateStaffProfile(id: string, input: Partial<StaffProfile>): Promise<StaffProfile> {
    return unwrapApiResponse<StaffProfile>(apiClient.patch(`/staff-profile/${id}`, input));
  },
};
