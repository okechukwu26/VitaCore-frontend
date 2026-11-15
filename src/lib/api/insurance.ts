import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface HmoProvider {
  id: string;
  name: string;
  code: string;
  phone: string;
  email: string;
  status: string;
  activeEnrollees: number;
}

export interface InsuranceClaim {
  id: string;
  claimNumber: string;
  providerName: string;
  patientName: string;
  policyNumber: string;
  diagnosis: string;
  amountClaimed: number;
  amountApproved?: number | null;
  currency: string;
  submissionDate: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "SETTLED";
  preAuthCode?: string;
}

export const InsuranceApi = {
  async getProviders(params?: { search?: string }): Promise<HmoProvider[]> {
    try {
      const queryParams: Record<string, any> = {};
      if (params?.search) queryParams.search = params.search.trim();
      return await unwrapApiResponse<HmoProvider[]>(apiClient.get("/insurance/providers", { params: queryParams }));
    } catch {
      return [];
    }
  },

  async getClaims(params?: { search?: string; status?: string }): Promise<InsuranceClaim[]> {
    try {
      const queryParams: Record<string, any> = {};
      if (params?.search) queryParams.search = params.search.trim();
      if (params?.status && params.status !== "ALL") queryParams.status = params.status;
      return await unwrapApiResponse<InsuranceClaim[]>(apiClient.get("/insurance/claims", { params: queryParams }));
    } catch {
      return [];
    }
  },

  async submitClaim(input: Partial<InsuranceClaim>): Promise<InsuranceClaim> {
    return unwrapApiResponse<InsuranceClaim>(apiClient.post("/insurance/claims", input));
  },

  async updateClaimStatus(id: string, input: { status: string; amountApproved?: number }): Promise<any> {
    return unwrapApiResponse<any>(apiClient.patch(`/insurance/claims/${id}/status`, input));
  },
};
