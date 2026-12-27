import { apiClient } from "./client";

export type CredentialType =
  | "DEGREE"
  | "MASTERS"
  | "DOCTORATE"
  | "O_LEVEL"
  | "PROFESSIONAL_CERT"
  | "LICENSE"
  | "FELLOWSHIP"
  | "RESIDENCY_CERT"
  | "OTHER";

export type CredentialStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface StaffCredential {
  id: string;
  tenantId: string;
  staffProfileId: string;
  type: CredentialType;
  title: string;
  description: string | null;
  fileUrl: string;
  fileKey: string | null;
  status: CredentialStatus;
  reviewedById: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  issuedBy: string | null;
  issuedDate: string | null;
  expiryDate: string | null;
  createdAt: string;
  updatedAt: string;
  reviewedBy?: {
    user: { id: string; firstName: string; lastName: string; email: string };
  } | null;
  staffProfile?: {
    id?: string;
    employeeNo?: string;
    jobTitle?: string | null;
    membershipId?: string;
    membership: {
      user: { id: string; firstName: string; lastName: string; email: string };
    };
  };
}

export interface UploadCredentialInput {
  staffProfileId: string;
  type: CredentialType;
  title: string;
  description?: string;
  fileUrl: string;
  fileKey?: string;
  issuedBy?: string;
  issuedDate?: string;
  expiryDate?: string;
}

export type UploadMyCredentialInput = Omit<UploadCredentialInput, "staffProfileId">;

export interface ReviewCredentialInput {
  action: "approve" | "reject";
  rejectionReason?: string;
}

export const CREDENTIAL_TYPE_LABELS: Record<CredentialType, string> = {
  DEGREE: "Degree",
  MASTERS: "Master's degree",
  DOCTORATE: "Doctorate",
  O_LEVEL: "O-Level",
  PROFESSIONAL_CERT: "Professional certificate",
  LICENSE: "License",
  FELLOWSHIP: "Fellowship",
  RESIDENCY_CERT: "Residency certificate",
  OTHER: "Other",
};

export const StaffCredentialApi = {
  getMine: () =>
    apiClient
      .get<{ data: StaffCredential[] }>("/staff-credentials/me")
      .then((r) => r.data),

  uploadMine: (input: UploadMyCredentialInput) =>
    apiClient
      .post<{ data: StaffCredential }>("/staff-credentials/me", input)
      .then((r) => r.data),

  getByStaff: (staffProfileId: string) =>
    apiClient
      .get<{ data: StaffCredential[] }>(
        `/staff-credentials/staff/${staffProfileId}`,
      )
      .then((r) => r.data),

  getPending: (
    page = 1,
    limit = 20,
    status: "PENDING" | "APPROVED" | "REJECTED" | "ALL" = "PENDING",
  ) =>
    apiClient
      .get<{
        data: {
          result: StaffCredential[];
          total: number;
          totalInDb: number;
          totalPages: number;
        };
      }>(`/staff-credentials/pending?page=${page}&limit=${limit}&status=${status}`)
      .then((r) => r.data),

  upload: (input: UploadCredentialInput) =>
    apiClient
      .post<{ data: StaffCredential }>("/staff-credentials", input)
      .then((r) => r.data),

  review: (id: string, input: ReviewCredentialInput) =>
    apiClient
      .patch<{ data: StaffCredential }>(`/staff-credentials/${id}/review`, input)
      .then((r) => r.data),

  delete: (id: string) =>
    apiClient.delete(`/staff-credentials/${id}`).then((r) => r.data),
};
