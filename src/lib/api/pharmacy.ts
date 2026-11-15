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
  id?: string;
  name: string;
  category: string;
  stock: number;
  reorder: number;
  unitPrice: string;
  status: "IN_STOCK" | "LOW_STOCK" | "CRITICAL_LOW";
}

export const PharmacyApi = {
  async getPharmacyQueue(params?: { status?: string; search?: string; page?: number; limit?: number } | string): Promise<PrescriptionOrder[]> {
    try {
      const queryParams: Record<string, any> = {
        page: 1,
        limit: 50,
      };

      if (typeof params === "string") {
        if (params && params !== "ALL") queryParams.status = params;
      } else if (params) {
        if (params.status && params.status !== "ALL") queryParams.status = params.status;
        if (params.search) queryParams.search = params.search.trim();
        if (params.page) queryParams.page = params.page;
        if (params.limit) queryParams.limit = params.limit;
      }

      const { data } = await apiClient.get<any>("/prescriptions", {
        params: queryParams,
      });
      const list = Array.isArray(data?.data)
        ? data.data
        : data?.data?.items || data?.data?.results || [];

      return list.map((rx: any) => {
        const patientName = rx.encounter?.patient
          ? `${rx.encounter.patient.firstName} ${rx.encounter.patient.lastName}`
          : "Registered Patient";
        const doctorName = rx.encounter?.clinician
          ? `Dr. ${rx.encounter.clinician.firstName} ${rx.encounter.clinician.lastName}`
          : "Consulting Physician";

        const items = (rx.items || []).map((it: any) => ({
          name: it.medicationName || "Prescribed Medication",
          qty: it.quantity || 1,
          dosage: it.dosage
            ? `${it.dosage}${it.frequency ? ` • ${it.frequency}` : ""}`
            : it.instructions || "As directed",
          inStock: true,
        }));

        return {
          id: rx.id,
          patient: patientName,
          mrn: rx.encounter?.patient?.medicalRecordNo
            ? `MRN-${rx.encounter.patient.medicalRecordNo}`
            : rx.encounter?.patient?.id
            ? `MRN-${rx.encounter.patient.id.slice(0, 6).toUpperCase()}`
            : "MRN-ACTIVE",
          doctor: doctorName,
          time: new Date(rx.createdAt || Date.now()).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          items:
            items.length > 0
              ? items
              : [
                  {
                    name: "Prescription medication",
                    qty: 1,
                    dosage: "1 tab daily",
                    inStock: true,
                  },
                ],
          total: "₦0.00",
          status: rx.status || "ACTIVE",
        };
      });
    } catch {
      return [];
    }
  },

  async getPharmacyStock(params?: { search?: string; page?: number; limit?: number } | string): Promise<PharmacyStockItem[]> {
    try {
      const queryParams: Record<string, any> = {
        type: "MEDICINE",
        page: 1,
        limit: 50,
      };

      if (typeof params === "object" && params !== null) {
        if (params.search) queryParams.search = params.search.trim();
        if (params.page) queryParams.page = params.page;
        if (params.limit) queryParams.limit = params.limit;
      }

      const { data } = await apiClient.get<any>("/inventory", {
        params: queryParams,
      });

      const list = Array.isArray(data?.data)
        ? data.data
        : data?.data?.items || data?.data?.results || [];

      return list.map((item: any) => {
        const stock = Number(item.currentStock ?? item.quantityOnHand ?? 0);
        const reorder = Number(item.reorderLevel ?? 10);
        let status: "IN_STOCK" | "LOW_STOCK" | "CRITICAL_LOW" = "IN_STOCK";
        if (stock <= 0) status = "CRITICAL_LOW";
        else if (stock <= reorder) status = "LOW_STOCK";

        return {
          id: item.id,
          name: item.name,
          category: item.type || item.category || "MEDICINE",
          stock,
          reorder,
          unitPrice: `₦${Number(item.unitCost || 0).toLocaleString()}`,
          status,
        };
      });
    } catch {
      return [];
    }
  },

  async dispensePrescription(input: {
    prescriptionId: string;
    patientName?: string;
  }): Promise<{ success: boolean }> {
    await apiClient.patch(`/prescriptions/${input.prescriptionId}`, {
      type: "COMPLETE",
    });
    return { success: true };
  },

  async cancelPrescription(input: {
    prescriptionId: string;
    reason?: string;
  }): Promise<{ success: boolean }> {
    await apiClient.patch(`/prescriptions/${input.prescriptionId}`, {
      type: "CANCEL",
      reason: input.reason || "Cancelled by pharmacy",
    });
    return { success: true };
  },

  async restockMedication(input: {
    inventoryItemId: string;
    quantity: number;
    reason?: string;
  }): Promise<{ success: boolean }> {
    await apiClient.post(`/inventory/${input.inventoryItemId}/movements`, {
      type: "IN",
      quantity: Number(input.quantity),
      notes: input.reason || "Dispensary Restock Intake",
    });
    return { success: true };
  },

  async directDispense(input: {
    inventoryItemId: string;
    quantity: number;
    notes?: string;
  }): Promise<{ success: boolean }> {
    await apiClient.post(`/inventory/${input.inventoryItemId}/movements`, {
      type: "OUT",
      quantity: Number(input.quantity),
      notes: input.notes || "Direct Over-the-counter Dispensary",
    });
    return { success: true };
  },
};
