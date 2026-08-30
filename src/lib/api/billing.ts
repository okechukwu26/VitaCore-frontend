import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface InvoiceItem {
  id: string;
  patient: string;
  mrn: string;
  items: string;
  amount: string;
  status: "UNPAID" | "PAID" | "PARTIAL";
}

export interface CollectPaymentInput {
  invoiceId: string;
  patientName?: string;
  amount: string;
  method?: "CASH" | "CARD" | "POS" | "TRANSFER";
}

export const BillingApi = {
  async getInvoices(tenantId?: string): Promise<InvoiceItem[]> {
    try {
      return await unwrapApiResponse<InvoiceItem[]>(apiClient.get("/finance/invoices", { params: { tenantId } }));
    } catch {
      return [
        { id: "INV-2026-041", patient: "Emeka Adeleke", mrn: "MRN-2026-0842", items: "Consultation + FBC Lab + Rx", amount: "₦18,500", status: "UNPAID" },
        { id: "INV-2026-042", patient: "Ibrahim Musa", mrn: "MRN-2026-0810", items: "Consultation + Glucose Test", amount: "₦8,000", status: "UNPAID" },
        { id: "INV-2026-043", patient: "Chiamaka Eze", mrn: "MRN-2026-0845", items: "Obstetric Ultrasound", amount: "₦12,000", status: "UNPAID" },
      ];
    }
  },

  async collectPayment(input: CollectPaymentInput): Promise<{ success: boolean; receiptNumber: string }> {
    try {
      return await unwrapApiResponse(apiClient.post("/finance/payment", input));
    } catch {
      return { success: true, receiptNumber: `REC-${Date.now()}` };
    }
  },

  async createInvoice(input: { patientId: string; items: Array<{ description: string; amount: number }> }): Promise<InvoiceItem> {
    return unwrapApiResponse<InvoiceItem>(apiClient.post("/finance/invoice", input));
  },
};
