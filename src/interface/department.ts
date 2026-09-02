import { Location } from "./location";

export type DepartmentStatus = "ACTIVE" | "INACTIVE";

export interface Department {
  id: string;
  name: string;
  description?: string | null;
  locationId?: string | null;
  locationName?: string | null;
  location: Location;
  status: DepartmentStatus;
  staffCount?: number;
  createdAt: string;
  isActive: boolean;
  departmentImages: DepartmentImage[];
}
export interface DepartmentImage {
  id: string;
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
}

export interface CreateDepartmentInput {
  name: string;
  description?: string;
  locationId?: string | null;
}

export interface UpdateDepartmentInput extends Partial<CreateDepartmentInput> {
  status?: DepartmentStatus;
}
