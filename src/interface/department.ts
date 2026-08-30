export type DepartmentStatus = "ACTIVE" | "INACTIVE";

export interface Department {
  id: string;
  name: string;
  description?: string | null;
  locationId?: string | null;
  locationName?: string | null;
  status: DepartmentStatus;
  staffCount?: number;
  createdAt: string;
}

export interface CreateDepartmentInput {
  name: string;
  description?: string;
  locationId?: string | null;
}

export interface UpdateDepartmentInput extends Partial<CreateDepartmentInput> {
  status?: DepartmentStatus;
}
