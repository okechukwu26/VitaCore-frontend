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
    const res = await unwrapApiResponse<any>(apiClient.get("/inventory", { params }));
    return Array.isArray(res) ? res : res.data || [];
  },

  async createInventoryItem(input: Partial<InventoryItem>): Promise<InventoryItem> {
    return unwrapApiResponse<InventoryItem>(apiClient.post("/inventory", input));
  },

  async recordStockAdjustment(input: StockAdjustmentInput): Promise<any> {
    return unwrapApiResponse<any>(apiClient.post("/inventory/adjust", input));
  },
};
