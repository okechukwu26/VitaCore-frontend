// Replace the StaffProfile in "@/lib/api/staff" with this shape (or re-export it from there).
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

// Sent to the backend; the server does the searching/filtering.
export interface StaffQueryParams {
  search?: string | undefined;
  locationId?: string | undefined;
  departmentId?: string | undefined;
  isActive?: boolean | undefined;
}

// Radix <SelectItem> can't have an empty value, so these stand in for "no value".
export const ALL = "all";
export const NONE = "none";

// Adjust to match your Prisma enum
export const EMPLOYMENT_TYPES: { value: EmploymentType; label: string }[] = [
  { value: "FULL_TIME", label: "Full time" },
  { value: "PART_TIME", label: "Part time" },
  { value: "CONTRACT", label: "Contract" },
  { value: "LOCUM", label: "Locum" },
];

export const staffFullName = (s: StaffProfile) =>
  `${s.membership.user.firstName} ${s.membership.user.lastName}`.trim();

export const staffInitials = (s: StaffProfile) =>
  `${s.membership.user.firstName[0] ?? ""}${s.membership.user.lastName[0] ?? ""}`.toUpperCase();

// profile's own location/department wins; fall back to the membership's primary ones
export const staffLocation = (s: StaffProfile) =>
  s.location ?? s.membership.primaryLocation;
export const staffDepartment = (s: StaffProfile) =>
  s.department ?? s.membership.primaryDepartment;

export const formatDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "—";