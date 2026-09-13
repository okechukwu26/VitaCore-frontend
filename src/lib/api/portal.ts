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
      const res = await unwrapApiResponse<any>(apiClient.get("/patient-accounts"));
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

  async invitePatient(input: { patientId: string; email: string }): Promise<any> {
    return unwrapApiResponse<any>(apiClient.post("/patient-accounts/invite", input));
  },

  async toggleAccess(id: string, status: string): Promise<any> {
    return unwrapApiResponse<any>(apiClient.patch(`/patient-accounts/${id}/status`, { status }));
  },
};
