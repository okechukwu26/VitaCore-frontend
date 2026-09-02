import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export type TenantSummary = {
  membershipId: string;
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  role: string;
};

export type PublicTenant = {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  defaultCurrency?: string;
  status: string;
};

export type IdentifyUserResult = {
  userId: string;
  firstName: string;
  lastName: string;
  tenants: TenantSummary[];
};

export interface RolePermission {
  permission: Permission[];
  id: string;
  code: string;
  name: string;
  module: string;
  resource: string;
  action: string;
  group: string;
}
export interface Permission {
  action: string;
  description: string;
  group: string;
  id: string;
  module: string;
  name: string;
  resource: string;
  code: string;
}
export interface Role {
  id: string;
  code: string;
  name: string;
  description: string;
  isSystem: boolean;
  rolePermission: RolePermission[];
}

export interface MembershipRole {
  id: string;
  membershipId: string;
  roleId: string;
  createdAt: string;
  role: Role;
  permissions: RolePermission[];
}

export interface Membership {
  id?: string;
  userId?: string;
  type?: string;
  status?: string;
  primaryDepartmentId?: string;
  primaryLocationId?: string;
  role: MembershipRole[];
}

export type LoginResult = {
  token: string;
  refreshToken: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  tenant: {
    id: string;
    name: string;
    slug: string;
    defaultCurrency?: string;
    defaultCountry?: string;
    defaultTimezone?: string;
    logoUrl?: string | null;
  };
  member: {
    id: string;
    userId: string;
    type: string;
    status: string;
  };
  role: MembershipRole[];
  staff: any;
};

export type SignupTenantResult = {
  tenant: {
    id: string;
    name: string;
    slug: string;
  };
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
};

export type PatientRegisterInput = {
  tenantId: string;
  firstName: string;
  lastName: string;
  otherNames?: string;
  email: string;
  password: string;
  dateOfBirth: string;
  gender: "MALE" | "FEMALE" | "OTHER" | "UNDISCLOSED";
  phone?: string;
  address?: string;
  city?: string;
  stateProvince?: string;
  country?: string;
  bloodGroup?: string;
  genotype?: string;
};

export type PatientRegisterResult = {
  accessToken: string;
  refreshToken: string;
  patient: {
    id: string;
    medicalRecordNo: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    tenantId: string;
    tenantName?: string;
    bloodGroup?: string;
    genotype?: string;
  };
  account: {
    id: string;
    email: string;
    status: string;
  };
};

export type PatientLoginResult = {
  accessToken: string;
  refreshToken: string;
  account: {
    id: string;
    email: string;
    status: string;
    patientId: string;
    tenantId: string;
  };
  patient?: {
    id: string;
    medicalRecordNo: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    tenantId: string;
    bloodGroup?: string;
    genotype?: string;
  };
};

export async function identifyUser(input: {
  email: string;
  password: string;
}): Promise<IdentifyUserResult> {
  return unwrapApiResponse(apiClient.post("/auth/identify", input));
}

export async function loginUser(input: {
  tenantId: string;
  email: string;
  password: string;
}): Promise<LoginResult> {
  return unwrapApiResponse(apiClient.post("/auth/login", input));
}

export async function signupTenant(input: {
  tenantName: string;
  ownerFirstName: string;
  ownerLastName: string;
  ownerEmail: string;
  ownerPassword: string;
  currency?: string;
  country?: string;
  timezone?: string;
}): Promise<SignupTenantResult> {
  const { data } = await apiClient.post<SignupTenantResult>(
    "/tenant/signup",
    input,
  );
  return data;
}

export async function fetchPublicTenants(): Promise<PublicTenant[]> {
  try {
    const tenants = await unwrapApiResponse<PublicTenant[]>(
      apiClient.get("/tenant/public"),
    );
    return tenants ?? [];
  } catch {
    try {
      const fallback = await unwrapApiResponse<PublicTenant[]>(
        apiClient.get("/patient-auth/tenants"),
      );
      return fallback ?? [];
    } catch {
      return [];
    }
  }
}

export async function registerPatient(
  input: PatientRegisterInput,
): Promise<PatientRegisterResult> {
  return unwrapApiResponse(apiClient.post("/patient-auth/register", input));
}

export async function loginPatient(input: {
  tenantId: string;
  email: string;
  password: string;
}): Promise<PatientLoginResult> {
  return unwrapApiResponse(apiClient.post("/patient-auth/login", input));
}

export const AuthApi = {
  identifyUser,
  loginUser,
  signupTenant,
  fetchPublicTenants,
  registerPatient,
  loginPatient,
};
