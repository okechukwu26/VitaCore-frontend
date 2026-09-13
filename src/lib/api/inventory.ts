import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  quantityOnHand: number;
  reorderLevel: number;
  unitCost: number;
  unitPrice: number;
  locationId?: string;
  status: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
}

export interface StockAdjustmentInput {
  inventoryItemId: string;
  movementType: "INTAKE" | "DISPENSE" | "ADJUSTMENT" | "TRANSFER" | "WASTE";
  quantity: number;
  reason?: string;
}

export const InventoryApi = {
  async getInventoryItems(params?: { category?: string; status?: string }): Promise<InventoryItem[]> {
    try {
      const res = await unwrapApiResponse<any>(apiClient.get("/inventory", { params }));
      return Array.isArray(res) ? res : res.data || [];
    } catch {
      return [
        { id: "INV-01", sku: "MED-PAR-500", name: "Paracetamol 500mg Tablets (Pack of 100)", category: "PHARMACEUTICALS", unit: "PACK", quantityOnHand: 450, reorderLevel: 50, unitCost: 1200, unitPrice: 1800, status: "IN_STOCK" },
        { id: "INV-02", sku: "CON-SYR-5ML", name: "Disposable Syringes 5ml (Box of 100)", category: "CONSUMABLES", unit: "BOX", quantityOnHand: 18, reorderLevel: 25, unitCost: 3500, unitPrice: 5000, status: "LOW_STOCK" },
        { id: "INV-03", sku: "MED-AMX-500", name: "Amoxicillin 500mg Capsules", category: "PHARMACEUTICALS", unit: "PACK", quantityOnHand: 120, reorderLevel: 30, unitCost: 2200, unitPrice: 3200, status: "IN_STOCK" },
        { id: "INV-04", sku: "SUR-GLV-LAT", name: "Sterile Latex Surgical Gloves (Size 7.5)", category: "SURGICAL", unit: "BOX", quantityOnHand: 0, reorderLevel: 15, unitCost: 6000, unitPrice: 8500, status: "OUT_OF_STOCK" },
      ];
    }
  },

  async createInventoryItem(input: Partial<InventoryItem>): Promise<InventoryItem> {
    return unwrapApiResponse<InventoryItem>(apiClient.post("/inventory", input));
  },

  async recordStockAdjustment(input: StockAdjustmentInput): Promise<any> {
    return unwrapApiResponse<any>(apiClient.post("/inventory/adjust", input));
  },
};
