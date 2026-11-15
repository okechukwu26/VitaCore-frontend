import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface BiomedicalAsset {
  id: string;
  assetTag: string;
  name: string;
  category: string;
  department: string;
  location: string;
  serialNumber: string;
  manufacturer: string;
  model: string;
  purchaseDate?: string;
  warrantyExpiry?: string;
  status: "OPERATIONAL" | "UNDER_MAINTENANCE" | "CALIBRATION_DUE" | "DECOMMISSIONED" | "FAULTY";
  lastServiceDate?: string;
  nextServiceDue?: string;
  purchaseCost?: number;
}

export const AssetsApi = {
  async getAssets(params?: { search?: string; status?: string }): Promise<BiomedicalAsset[]> {
    try {
      const queryParams: Record<string, any> = {};
      if (params?.search) queryParams.search = params.search.trim();
      if (params?.status && params.status !== "ALL") queryParams.status = params.status;
      return await unwrapApiResponse<BiomedicalAsset[]>(apiClient.get("/assets", { params: queryParams }));
    } catch {
      return [];
    }
  },

  async registerAsset(input: Partial<BiomedicalAsset>): Promise<BiomedicalAsset> {
    return unwrapApiResponse<BiomedicalAsset>(apiClient.post("/assets", input));
  },

  async logMaintenance(id: string, input: { serviceType: string; technician: string; notes?: string; nextServiceDue?: string; cost?: number }): Promise<any> {
    return unwrapApiResponse<any>(apiClient.post(`/assets/${id}/maintenance`, input));
  },

  async updateAssetStatus(id: string, status: string): Promise<BiomedicalAsset> {
    return unwrapApiResponse<BiomedicalAsset>(apiClient.patch(`/assets/${id}/status`, { status }));
  },
};

