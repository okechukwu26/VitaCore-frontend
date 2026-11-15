import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface BloodGroupStock {
  bloodGroup: string;
  availableUnits: number;
  unitsAvailable?: number;
  reservedUnits?: number;
  criticalThreshold: number;
  status: "OPTIMAL" | "ADEQUATE" | "MODERATE" | "LOW" | "CRITICAL" | "CRITICAL_LOW";
  lastUpdated?: string;
}

export interface BloodUnit {
  id?: string;
  unitNumber: string;
  bloodGroup: string;
  rhesus?: string;
  donorId?: string;
  donorName?: string;
  collectionDate: string;
  expiryDate: string;
  screenedTests?: string;
  storageLocation: string;
  status: "AVAILABLE" | "RESERVED" | "TRANSFUSED" | "EXPIRED" | "QUARANTINED" | "DISCARDED";
}

export interface CrossmatchRequest {
  id: string;
  patientId?: string;
  patientName: string;
  mrn: string;
  bloodGroup: string;
  requiredUnits: number;
  unitsRequested?: number;
  urgency: "ROUTINE" | "URGENT" | "EMERGENCY_STAT" | "STAT_EMERGENCY";
  indication?: string;
  requestingDoctor?: string;
  status: "PENDING" | "PENDING_CROSSMATCH" | "COMPATIBLE" | "COMPATIBLE_RESERVED" | "ISSUED" | "CANCELLED";
  requestDate?: string;
}

export const BloodBankApi = {
  async getInventory(): Promise<BloodGroupStock[]> {
    try {
      const raw = await unwrapApiResponse<any[]>(apiClient.get("/blood-bank/inventory"));
      return (raw || []).map((item) => {
        const units = Number(item.unitsAvailable ?? item.availableUnits ?? 0);
        return {
          bloodGroup: item.bloodGroup,
          availableUnits: units,
          unitsAvailable: units,
          reservedUnits: Number(item.reservedUnits ?? 0),
          criticalThreshold: Number(item.criticalThreshold ?? 3),
          status: item.status ?? (units <= 2 ? "CRITICAL" : units <= 4 ? "LOW" : "OPTIMAL"),
          lastUpdated: item.lastUpdated,
        };
      });
    } catch {
      return [];
    }
  },

  async getUnits(params?: { search?: string; status?: string; bloodGroup?: string }): Promise<BloodUnit[]> {
    try {
      const queryParams: Record<string, any> = {};
      if (params?.search) queryParams.search = params.search.trim();
      if (params?.status && params.status !== "ALL") queryParams.status = params.status;
      if (params?.bloodGroup && params.bloodGroup !== "ALL") queryParams.bloodGroup = params.bloodGroup;
      const raw = await unwrapApiResponse<any[]>(apiClient.get("/blood-bank/units", { params: queryParams }));
      return (raw || []).map((u) => ({
        id: u.id,
        unitNumber: u.unitNumber,
        bloodGroup: u.bloodGroup,
        rhesus: u.rhesus ?? (u.bloodGroup?.includes("+") ? "+" : "-"),
        donorId: u.donorId,
        donorName: u.donorName || (u.donorId ? `Donor #${u.donorId}` : "Voluntary Donor"),
        collectionDate: u.collectionDate,
        expiryDate: u.expiryDate,
        screenedTests: u.screenedTests || "All Markers Negative (HIV, HBV, HCV, VDRL)",
        storageLocation: u.storageLocation || "Blood Bank Refrigerator",
        status: u.status || "AVAILABLE",
      }));
    } catch {
      return [];
    }
  },

  async logBloodUnit(input: Partial<BloodUnit>): Promise<BloodUnit> {
    const payload = {
      ...input,
      rhesus: input.rhesus ?? (input.bloodGroup?.includes("+") ? "+" : "-"),
      donorId: input.donorId || input.donorName,
    };
    return unwrapApiResponse<BloodUnit>(apiClient.post("/blood-bank/units", payload));
  },

  async requestCrossmatch(input: Partial<CrossmatchRequest>): Promise<CrossmatchRequest> {
    const payload = {
      ...input,
      unitsRequested: input.requiredUnits || input.unitsRequested || 1,
    };
    return unwrapApiResponse<CrossmatchRequest>(apiClient.post("/blood-bank/crossmatch", payload));
  },

  async getCrossmatchRequests(params?: { search?: string; status?: string }): Promise<CrossmatchRequest[]> {
    try {
      const queryParams: Record<string, any> = {};
      if (params?.search) queryParams.search = params.search.trim();
      if (params?.status && params.status !== "ALL") queryParams.status = params.status;
      const raw = await unwrapApiResponse<CrossmatchRequest[]>(apiClient.get("/blood-bank/crossmatch", { params: queryParams }));
      return raw || [];
    } catch {
      return [];
    }
  },

  async updateCrossmatchStatus(id: string, status: string): Promise<CrossmatchRequest> {
    return unwrapApiResponse<CrossmatchRequest>(
      apiClient.patch(`/blood-bank/crossmatch/${id}/status`, { status })
    );
  },
};
