import { apiClient, unwrapApiResponse } from "@/lib/api/client";
import { buildQueryString } from "@/lib/api/queryBuilder";

export interface PrescriptionItemInput {
  medicationId?: string;
  medicationName: string;
  dosage?: string;
  frequency?: string;
  durationDays?: number;
  quantity?: number;
  instructions?: string;
}

export interface CreatePrescriptionInput {
  encounterId: string;
  notes?: string;
  items: PrescriptionItemInput[];
}

export interface PrescriptionRecord {
  id: string;
  encounterId: string;
  prescribedById?: string;
  status: "ACTIVE" | "COMPLETED" | "CANCELLED";
  notes?: string;
  createdAt: string;
  items: Array<{
    id: string;
    medicationId?: string;
    medicationName: string;
    dosage?: string;
    frequency?: string;
    durationDays?: number;
    quantity?: number;
    instructions?: string;
    status?: string;
  }>;
  encounter?: {
    id?: string;
    status: string;
    chiefComplaint?: string;
    patient?: {
      id: string;
      firstName: string;
      lastName: string;
      medicalRecordNo?: string;
    };
    clinician?: {
      firstName: string;
      lastName: string;
    };
  };
}

export const PrescriptionApi = {
  async createPrescription(
    input: CreatePrescriptionInput,
  ): Promise<PrescriptionRecord> {
    return unwrapApiResponse<PrescriptionRecord>(
      apiClient.post("/prescriptions", input),
    );
  },

  async getPrescriptions(query?: {
    encounterId?: string;
    status?: "ACTIVE" | "COMPLETED" | "CANCELLED";
    search?: string;
    page?: number;
    limit?: number;
    tenantId?: string;
  }): Promise<{ items: PrescriptionRecord[]; total: number }> {
    const cleanParams: Record<string, any> = {};
    if (query) {
      if (query.encounterId) cleanParams.encounterId = query.encounterId;
      if (query.status) cleanParams.status = query.status;
      if (query.search?.trim()) cleanParams.search = query.search.trim();
      if (query.page) cleanParams.page = query.page;
      if (query.limit) cleanParams.limit = query.limit;
      if (query.tenantId) cleanParams.tenantId = query.tenantId;
    }
    const queryString = buildQueryString(cleanParams);
    const res = await unwrapApiResponse<any>(
      apiClient.get(`/prescriptions${queryString}`),
    );
    if (Array.isArray(res)) {
      return { items: res, total: res.length };
    }
    if (res && Array.isArray(res.data)) {
      return {
        items: res.data,
        total: res.meta?.total ?? res.total ?? res.data.length,
      };
    }
    if (res && Array.isArray(res.result)) {
      return {
        items: res.result,
        total: res.totalInDb ?? res.total ?? res.result.length,
      };
    }
    return { items: [], total: 0 };
  },

  async updatePrescription(
    id: string,
    action:
      | { type: "COMPLETE" }
      | { type: "CANCEL"; reason?: string }
      | { type: "EDIT_NOTES"; notes: string },
  ): Promise<any> {
    return unwrapApiResponse(apiClient.patch(`/prescriptions/${id}`, action));
  },
};
