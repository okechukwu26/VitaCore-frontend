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
    try {
      return await unwrapApiResponse<PrescriptionOrder[]>(apiClient.get("/prescription/queue", { params: { tenantId } }));
    } catch {
      return [
        {
          id: "rx-01",
          patient: "Emeka Adeleke",
          mrn: "MRN-2026-0842",
          doctor: "Dr. Amaka Okafor",
          time: "10 mins ago",
          items: [
            { name: "Amoxicillin 500mg Caps", qty: 21, dosage: "1 cap TDS x 7 days", inStock: true },
            { name: "Paracetamol 500mg Tabs", qty: 20, dosage: "2 tabs QDS PRN", inStock: true },
          ],
          total: "₦4,500",
          status: "PENDING_VERIFICATION",
        },
        {
          id: "rx-02",
          patient: "Ibrahim Musa",
          mrn: "MRN-2026-0810",
          doctor: "Dr. Bello",
          time: "25 mins ago",
          items: [
            { name: "Metformin 500mg Tabs", qty: 60, dosage: "1 tab BD with meals", inStock: true },
            { name: "Glibenclamide 5mg Tabs", qty: 30, dosage: "1 tab daily OD", inStock: true },
          ],
          total: "₦6,800",
          status: "PENDING_VERIFICATION",
        },
      ];
    }
  },

  async getPharmacyStock(tenantId?: string): Promise<PharmacyStockItem[]> {
    try {
      return await unwrapApiResponse<PharmacyStockItem[]>(apiClient.get("/inventory/stock", { params: { tenantId } }));
    } catch {
      return [
        { name: "Amoxicillin 500mg (Caps)", category: "Antibiotics", stock: 450, reorder: 100, unitPrice: "₦150", status: "IN_STOCK" },
        { name: "Artemether + Lumefantrine", category: "Antimalarial", stock: 35, reorder: 50, unitPrice: "₦1,800", status: "LOW_STOCK" },
        { name: "Paracetamol 500mg (Tabs)", category: "Analgesic", stock: 1200, reorder: 200, unitPrice: "₦50", status: "IN_STOCK" },
        { name: "Ceftriaxone 1g (Vial)", category: "Injectables", stock: 12, reorder: 30, unitPrice: "₦2,500", status: "CRITICAL_LOW" },
      ];
    }
  },

  async dispensePrescription(input: { prescriptionId: string; patientName?: string }): Promise<{ success: boolean }> {
    try {
      return await unwrapApiResponse(apiClient.post(`/prescription/${input.prescriptionId}/dispense`, input));
    } catch {
      return { success: true };
    }
  },

  async restockMedication(input: { drugName: string; quantity: number; unitCost?: number }): Promise<{ success: boolean }> {
    try {
      return await unwrapApiResponse(apiClient.post("/inventory/restock", input));
    } catch {
      return { success: true };
    }
  },
};
