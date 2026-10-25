import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface Invoice {
  id: string;
  patientId: string;
  patient?: {
    id: string;
    firstName: string;
    lastName: string;
    medicalRecordNo: string;
  };
  invoiceNumber: string;
  status: "DRAFT" | "ISSUED" | "PAID" | "PARTIAL" | "VOID" | "CANCELLED";
  currency: string;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  balanceDue: number;
  dueDate?: string;
  issuedAt: string;
  items: Array<{
    id: string;
    description: string;
    itemType?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
}

export interface InvoiceStats {
  totalInvoices: number;
  totalRevenue: number;
  totalPending: number;
  paidCount: number;
  unpaidCount: number;
  currency: string;
}

export interface CreateInvoiceInput {
  patientId: string;
  dueDate?: string;
  notes?: string;
  items: Array<{
    description: string;
    itemType?: string;
    quantity: number;
    unitPrice: number;
  }>;
}

export interface RecordPaymentInput {
  invoiceId: string;
  amount: number;
  paymentMethod: "CASH" | "CARD" | "POS" | "TRANSFER" | "INSURANCE";
  reference?: string;
}

export const InvoicesApi = {
  async getInvoices(params?: { status?: string; patientId?: string; page?: number; limit?: number }): Promise<Invoice[]> {
    try {
      const res = await unwrapApiResponse<any>(apiClient.get("/invoices", { params }));
      return Array.isArray(res) ? res : res.data || [];
    } catch {
      return [];
    }
  },

  async getInvoiceStats(): Promise<InvoiceStats> {
    try {
      return await unwrapApiResponse<InvoiceStats>(apiClient.get("/invoices/stats"));
    } catch {
      return {
        totalInvoices: 0,
        totalRevenue: 0,
        totalPending: 0,
        paidCount: 0,
        unpaidCount: 0,
        currency: "NGN",
      };
    }
  },

  async getInvoiceById(id: string): Promise<Invoice> {
    return unwrapApiResponse<Invoice>(apiClient.get(`/invoices/${id}`));
  },

  async createInvoice(input: CreateInvoiceInput): Promise<Invoice> {
    return unwrapApiResponse<Invoice>(apiClient.post("/invoices", input));
  },

  async recordPayment(input: RecordPaymentInput): Promise<any> {
    return unwrapApiResponse<any>(
      apiClient.post(`/invoices/${input.invoiceId}/record-payment`, {
        amount: input.amount,
      }),
    );
  },

  async voidInvoice(id: string, reason?: string): Promise<Invoice> {
    return unwrapApiResponse<Invoice>(
      apiClient.post(`/invoices/${id}/void`, { reason }),
    );
  },
};
