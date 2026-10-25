import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface PrescriptionOrder {
  id: string;
  patient: string;
  mrn: string;
  doctor: string;
  time: string;
  items: Array<{
    name: string;
    qty: number;
    dosage: string;
    inStock: boolean;
  }>;
  total: string;
  status: string;
}

export interface PharmacyStockItem {
  name: string;
  category: string;
  stock: number;
  reorder: number;
  unitPrice: string;
  status: "IN_STOCK" | "LOW_STOCK" | "CRITICAL_LOW";
}

export const PharmacyApi = {
  async getPharmacyQueue(tenantId?: string): Promise<PrescriptionOrder[]> {
    return unwrapApiResponse<PrescriptionOrder[]>(
      apiClient.get("/prescriptions", { params: { tenantId } }),
    );
  },

  async getPharmacyStock(tenantId?: string): Promise<PharmacyStockItem[]> {
    return unwrapApiResponse<PharmacyStockItem[]>(
      apiClient.get("/inventory/stock", { params: { tenantId } }),
    );
  },

  async dispensePrescription(input: { prescriptionId: string; patientName?: string }): Promise<{ success: boolean }> {
    await unwrapApiResponse(
      apiClient.patch(`/prescriptions/${input.prescriptionId}`, { type: "COMPLETE" }),
    );
    return { success: true };
  },

  async restockMedication(input: { inventoryItemId: string; quantity: number; reason?: string }): Promise<{ success: boolean }> {
    await unwrapApiResponse(
      apiClient.post(`/inventory/${input.inventoryItemId}/movements`, {
        movementType: "INTAKE",
        quantity: input.quantity,
        notes: input.reason,
      }),
    );
    return { success: true };
  },
};
