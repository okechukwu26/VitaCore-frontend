import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface PurchaseOrderItem {
  inventoryItemId?: string;
  description: string;
  category?: string;
  unit?: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface PurchaseOrder {
  id: string;
  orderNumber?: string;
  supplier: string;
  category?: string;
  requestedBy: string;
  orderDate: string;
  expectedDelivery?: string;
  totalAmount: number;
  currency: string;
  itemCount: number;
  status: "DRAFT" | "PENDING_APPROVAL" | "APPROVED" | "RECEIVED" | "CANCELLED";
  locationId?: string;
  locationName?: string;
  items?: PurchaseOrderItem[];
  lineItems?: PurchaseOrderItem[];
  notes?: string;
}

export const ProcurementApi = {
  async getPurchaseOrders(params?: { search?: string; status?: string; locationId?: string }): Promise<PurchaseOrder[]> {
    try {
      const queryParams: Record<string, any> = {};
      if (params?.search) queryParams.search = params.search.trim();
      if (params?.status && params.status !== "ALL") queryParams.status = params.status;
      if (params?.locationId && params.locationId !== "ALL") queryParams.locationId = params.locationId;
      return await unwrapApiResponse<PurchaseOrder[]>(apiClient.get("/procurement/orders", { params: queryParams }));
    } catch {
      return [];
    }
  },

  async createPurchaseOrder(input: Partial<PurchaseOrder>): Promise<PurchaseOrder> {
    return unwrapApiResponse<PurchaseOrder>(apiClient.post("/procurement/orders", input));
  },

  async updateOrderStatus(id: string, status: string): Promise<any> {
    return unwrapApiResponse<any>(apiClient.patch(`/procurement/orders/${id}/status`, { status }));
  },
};
