import { MembershipRole } from "@/interface/role";
import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export type TenantSummary = {
  membershipId: string;
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  role: Roles[];
};
type Roles = {
  role: {
    name: string;
  };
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

export type LoginMfaRequiredResult = {
  mfaRequired: true;
  mfaMethod: string | null;
  hasMfaPassword: boolean;
  hasBiometric: boolean;
  hasPasskey: boolean;
  webauthnOptions: import("@/lib/webauthn").WebAuthnRequestOptionsJSON | null;
};

export type LoginResult = {
  token: string;
  refreshToken: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    hasChangePassword: boolean;
    profileUrl?: string | null;
  };
  tenant: {
    id: string;
    name: string;
    slug: string;
    defaultCurrency?: string;
    defaultCountry?: string;
    defaultTimezone?: string;
    logoUrl?: string | null;
    currentSubscription?: {
      id: string;
      planCode?: string;
      status: string;
      trialEndsAt?: string | null;
      currentPeriodEndsAt?: string | null;
    } | null;
  };
  member: {
    id: string;
    userId: string;
    type: string;
    status: string;
  };
  role: MembershipRole[];
  staffProfile: any;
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
    status: string;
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
    hasChangePassword: boolean;
  };
  patient: {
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
  tenant: {
    id: string;
    name: string;
    defaultCurrency: string;
  };
};

export type PatientTenantSummary = {
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  tenantLogoUrl: string | null;
  patientName: string;
  medicalRecordNo: string;
};

export type IdentifyPatientResult = {
  tenants: PatientTenantSummary[];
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
  mfaCode?: string;
  mfaPassword?: string;
  mfaAssertion?: import("@/lib/webauthn").WebAuthnAssertionPayload;
}): Promise<LoginResult | LoginMfaRequiredResult> {
  return unwrapApiResponse(apiClient.post("/auth/login", input));
}

export async function fetchMfaOptions(input: {
  tenantId: string;
  email: string;
  password: string;
}): Promise<{
  mfaEnabled: boolean;
  mfaMethod: string | null;
  hasMfaPassword: boolean;
  hasBiometric: boolean;
  hasPasskey: boolean;
  webauthnOptions: import("@/lib/webauthn").WebAuthnRequestOptionsJSON | null;
}> {
  return unwrapApiResponse(apiClient.post("/auth/mfa/options", input));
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

export async function identifyPatient(input: {
  email: string;
  password: string;
}): Promise<IdentifyPatientResult> {
  return unwrapApiResponse(apiClient.post("/patient-auth/identify", input));
}
export async function forgetPassword(payload: { email: string }) {
  return apiClient.post("/auth/forget-password", payload);
}
export async function resetPassword(payload: {
  code: string;
  password: string;
}) {
  return apiClient.post("/auth/reset-password", payload);
}

export async function ChangeUserPassword(payload: {
  oldPassword: string;
  newPassword: string;
}) {
  return apiClient.post("/auth/change-password", payload);
}

export async function updateProfileImage(
  profileUrl: string,
): Promise<{ profileUrl: string }> {
  return unwrapApiResponse<{ profileUrl: string }>(
    apiClient.patch("/auth/profile-image", { profileUrl }),
  );
}

export const AuthApi = {
  identifyUser,
  loginUser,
  fetchMfaOptions,
  signupTenant,
  fetchPublicTenants,
  registerPatient,
  loginPatient,
  identifyPatient,
  forgetPassword,
  resetPassword,
  ChangeUserPassword,
  updateProfileImage,
};
