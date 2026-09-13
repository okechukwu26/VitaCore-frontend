import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface PurchaseOrder {
  id: string;
  supplier: string;
  requestedBy: string;
  orderDate: string;
  expectedDelivery?: string;
  totalAmount: number;
  currency: string;
  itemCount: number;
  status: "DRAFT" | "PENDING_APPROVAL" | "APPROVED" | "RECEIVED" | "CANCELLED";
  items?: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  notes?: string;
}

export const ProcurementApi = {
  async getPurchaseOrders(): Promise<PurchaseOrder[]> {
    try {
      return await unwrapApiResponse<PurchaseOrder[]>(apiClient.get("/procurement/orders"));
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
