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

export interface GetInventoryParams {
  category?: string;
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
  locationId?: string;
}

export const InventoryApi = {
  async getInventoryItems(params?: GetInventoryParams): Promise<InventoryItem[]> {
    try {
      const typeMapping: Record<string, string> = {
        PHARMACEUTICALS: "MEDICINE",
        MEDICINE: "MEDICINE",
        CONSUMABLES: "CONSUMABLE",
        CONSUMABLE: "CONSUMABLE",
        SURGICAL: "CONSUMABLE",
        LABORATORY: "CONSUMABLE",
        EQUIPMENT: "EQUIPMENT",
        ASSET: "ASSET",
        SPARE_PART: "SPARE_PART",
        OTHER: "OTHER",
      };

      const mappedType =
        params?.category && params.category !== "ALL"
          ? typeMapping[params.category.toUpperCase()] || params.category
          : undefined;

      const { data } = await apiClient.get<any>("/inventory", {
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 100,
          search: params?.search ? params.search.trim() : undefined,
          type: mappedType,
          locationId: params?.locationId && params.locationId !== "ALL" ? params.locationId : undefined,
        },
      });

      const list = Array.isArray(data?.data)
        ? data.data
        : data?.data?.result || data?.data?.items || data?.data?.results || [];

      return list.map((item: any) => {
        const stock = Number(item.currentStock ?? item.quantityOnHand ?? 0);
        const reorder = Number(item.reorderLevel ?? 10);
        const cost = Number(item.unitCost ?? 0);

        let status: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" = "IN_STOCK";
        if (stock <= 0) status = "OUT_OF_STOCK";
        else if (stock <= reorder) status = "LOW_STOCK";

        return {
          id: item.id,
          sku: item.code || item.sku || `SKU-${item.id.slice(0, 6).toUpperCase()}`,
          name: item.name,
          category: item.type || item.category || "MEDICINE",
          unit: item.unitOfMeasure || item.unit || "PACK",
          quantityOnHand: stock,
          reorderLevel: reorder,
          unitCost: cost,
          unitPrice: Number(item.unitPrice ?? (cost > 0 ? Math.round(cost * 1.3) : 1500)),
          locationId: item.locationId,
          status,
        };
      });
    } catch {
      return [];
    }
  },


  async createInventoryItem(input: Partial<InventoryItem>): Promise<InventoryItem> {
    const typeMapping: Record<string, string> = {
      PHARMACEUTICALS: "MEDICINE",
      MEDICINE: "MEDICINE",
      CONSUMABLES: "CONSUMABLE",
      CONSUMABLE: "CONSUMABLE",
      EQUIPMENT: "EQUIPMENT",
      ASSET: "ASSET",
      SPARE_PART: "SPARE_PART",
      OTHER: "OTHER",
    };

    const payload = {
      name: input.name,
      type: typeMapping[input.category || "MEDICINE"] || "MEDICINE",
      unitOfMeasure: input.unit || "PACK",
      reorderLevel: Number(input.reorderLevel ?? 10),
      currentStock: 0, // Initial stock is 0; stock increases via procurement goods receipts
      unitCost: Number(input.unitCost ?? 0),
      locationId: input.locationId,
      isActive: true,
    };

    return unwrapApiResponse<InventoryItem>(
      apiClient.post("/inventory", payload),
    );
  },

  async recordStockAdjustment(input: StockAdjustmentInput): Promise<any> {
    const movementTypeMapping: Record<string, string> = {
      INTAKE: "IN",
      IN: "IN",
      DISPENSE: "OUT",
      OUT: "OUT",
      ADJUSTMENT: "ADJUSTMENT",
      TRANSFER: "TRANSFER",
      WASTE: "DAMAGE",
      DAMAGE: "DAMAGE",
      EXPIRY: "EXPIRY",
      RETURN: "RETURN",
    };

    const mappedType = movementTypeMapping[input.movementType] || "ADJUSTMENT";
    const payload = {
      type: mappedType,
      quantity: Number(input.quantity),
      notes: input.reason || "Manual Stock Adjustment",
    };

    return unwrapApiResponse<any>(
      apiClient.post(`/inventory/${input.inventoryItemId}/movements`, payload),
    );
  },
};
