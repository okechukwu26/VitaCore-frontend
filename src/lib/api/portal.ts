import { PortalUserQuery } from "@/hooks";
import { PaginatedDataRes } from "@/interface/http";
import { PatientPortalAccount } from "@/interface/patient";
import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface PatientPortalUser {
  id: string;
  patientId: string;
  patientName: string;
  mrn: string;
  email: string;
  phone?: string;
  portalAccessStatus: "ACTIVE" | "INVITED" | "DISABLED" | "LOCKED";
  lastLogin?: string;
  emailVerified: boolean;
}

export const PortalApi = {
  async getPortalUsers(): Promise<PatientPortalUser[]> {
    try {
      const res = await unwrapApiResponse<any>(
        apiClient.get("/patient-accounts"),
      );
      return Array.isArray(res) ? res : res.data || [];
    } catch {
      return [
        {
          id: "PA-01",
          patientId: "pat-1",
          patientName: "Emeka Adeleke",
          mrn: "MRN-2026-0842",
          email: "emeka.adeleke@gmail.com",
          phone: "+234 803 112 3344",
          portalAccessStatus: "ACTIVE",
          lastLogin: new Date(Date.now() - 3600000).toISOString(),
          emailVerified: true,
        },
        {
          id: "PA-02",
          patientId: "pat-2",
          patientName: "Chiamaka Eze",
          mrn: "MRN-2026-0845",
          email: "chiamaka.eze@yahoo.com",
          phone: "+234 802 445 6677",
          portalAccessStatus: "INVITED",
          emailVerified: false,
        },
      ];
    }
  },
  async getPaginatedPortalUsers(
    query: PortalUserQuery,
  ): Promise<PaginatedDataRes<PatientPortalAccount>> {
    // return await unwrapApiResponse<PaginatedDataRes<PatientPortalUser>>(
    const { data } = await apiClient.get("/patient-accounts", {
      params: query,
    });
    return data;
    // );
  },

  async getPortalUserById(id: string): Promise<PatientPortalAccount> {
    return unwrapApiResponse<PatientPortalAccount>(
      apiClient.get(`/patient-accounts/${id}`),
    );
  },
  async changePassword(payload: { oldPassword: string; newPassword: string }) {
    const data = await apiClient.post(
      "/patient-portal/change-password",
      payload,
    );
    return data.data;
  },

  async invitePatient(input: {
    patientId: string;
    email: string;
  }): Promise<any> {
    return unwrapApiResponse<any>(
      apiClient.post("/patient-accounts/invite", input),
    );
  },

  async updateAccountStatus(
    id: string,
    payload: {
      action?: "suspend" | "reactivate" | "unlock" | "disable";
      status?: string;
    },
  ): Promise<any> {
    return unwrapApiResponse<any>(
      apiClient.patch(`/patient-accounts/${id}/status`, payload),
    );
  },

  async toggleAccess(id: string, statusOrAction: string): Promise<any> {
    const isAction = ["suspend", "reactivate", "unlock", "disable"].includes(
      statusOrAction.toLowerCase(),
    );
    const payload = isAction
      ? { action: statusOrAction.toLowerCase() }
      : { status: statusOrAction };
    return unwrapApiResponse<any>(
      apiClient.patch(`/patient-accounts/${id}/status`, payload),
    );
  },

  async deletePortalUser(id: string): Promise<{ success: boolean }> {
    return unwrapApiResponse<{ success: boolean }>(
      apiClient.delete(`/patient-accounts/${id}`),
    );
  },

  async resendInvite(accountId: string): Promise<any> {
    return unwrapApiResponse<any>(
      apiClient.post(`/patient-accounts/${accountId}/resend-invite`),
    );
  },
};
