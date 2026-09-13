import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface BloodGroupStock {
  bloodGroup: string;
  availableUnits: number;
  reservedUnits: number;
  criticalThreshold: number;
  status: "ADEQUATE" | "MODERATE" | "LOW" | "CRITICAL_LOW";
}

export interface BloodUnit {
  unitNumber: string;
  bloodGroup: string;
  donorName: string;
  collectionDate: string;
  expiryDate: string;
  screenedTests: string;
  storageLocation: string;
  status: "AVAILABLE" | "RESERVED" | "TRANSFUSED" | "EXPIRED" | "DISCARDED";
}

export interface CrossmatchRequest {
  id: string;
  patientId?: string;
  patientName: string;
  mrn: string;
  bloodGroup: string;
  requiredUnits: number;
  urgency: "ROUTINE" | "URGENT" | "EMERGENCY_STAT";
  indication: string;
  status: "PENDING_CROSSMATCH" | "COMPATIBLE_RESERVED" | "ISSUED" | "CANCELLED";
}

export const BloodBankApi = {
  async getInventory(): Promise<BloodGroupStock[]> {
    try {
      return await unwrapApiResponse<BloodGroupStock[]>(apiClient.get("/blood-bank/inventory"));
    } catch {
      return [];
    }
  },

  async getUnits(): Promise<BloodUnit[]> {
    try {
      return await unwrapApiResponse<BloodUnit[]>(apiClient.get("/blood-bank/units"));
    } catch {
      return [];
    }
  },

  async logBloodUnit(input: Partial<BloodUnit>): Promise<BloodUnit> {
    return unwrapApiResponse<BloodUnit>(apiClient.post("/blood-bank/units", input));
  },

  async requestCrossmatch(input: Partial<CrossmatchRequest>): Promise<CrossmatchRequest> {
    return unwrapApiResponse<CrossmatchRequest>(apiClient.post("/blood-bank/crossmatch", input));
  },
};
