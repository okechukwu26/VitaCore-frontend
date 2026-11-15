import { PaginatedDataRes } from "@/interface/http";
import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface InvoiceItem {
  id?: string;
  description: string;
  itemType?: string;
  quantity: number;
  unitPrice: number;
  totalPrice?: number;
  lineTotal?: number;
}

export interface InvoicePayment {
  id: string;
  amount: number;
  paymentMethod?: string;
  paidAt?: string;
  status?: string;
}

export interface Invoice {
  id: string;
  patientId?: string;
  patient?: {
    id: string;
    firstName: string;
    lastName: string;
    medicalRecordNo: string;
    phone?: string;
  };
  invoiceNumber?: string;
  invoiceNo?: string;
  status:
    | "DRAFT"
    | "ISSUED"
    | "PENDING"
    | "PAID"
    | "PARTIAL"
    | "PARTIALLY_PAID"
    | "VOID"
    | "OVERDUE"
    | "CANCELLED";
  currency: string;
  subtotal?: number;
  subTotal?: number;
  taxAmount?: number;
  taxTotal?: number;
  discountAmount?: number;
  discountTotal?: number;
  totalAmount?: number;
  grandTotal?: number;
  balanceDue: number;
  dueDate?: string;
  dueAt?: string;
  issuedAt: string;
  notes?: string;
  items: InvoiceItem[];
  payments?: InvoicePayment[];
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
  patientId?: string;
  dueDate?: string;
  dueAt?: string;
  currency?: "USD" | "NGN" | "EUR" | "GBP";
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
  paymentMethod?: "CASH" | "CARD" | "POS" | "TRANSFER" | "INSURANCE";
  reference?: string;
}

export interface InvoiceQuery {
  page?: number;
  limit?: number;
  status?: string;
  patientId?: string;
  locationId?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
}

export const InvoicesApi = {
  async getInvoices(params?: InvoiceQuery): Promise<PaginatedDataRes<Invoice>> {
    const cleanParams: Record<string, any> = {};
    if (params) {
      if (params.page) cleanParams.page = params.page;
      if (params.limit) cleanParams.limit = params.limit;
      if (params.status && params.status !== "ALL") cleanParams.status = params.status;
      if (params.patientId && params.patientId !== "ALL") cleanParams.patientId = params.patientId;
      if (params.locationId && params.locationId !== "ALL") cleanParams.locationId = params.locationId;
      if (params.search && params.search.trim()) cleanParams.search = params.search.trim();
      if (params.startDate) cleanParams.startDate = params.startDate;
      if (params.endDate) cleanParams.endDate = params.endDate;
      if (params.minAmount !== undefined) cleanParams.minAmount = params.minAmount;
      if (params.maxAmount !== undefined) cleanParams.maxAmount = params.maxAmount;
    }
    const { data } = await apiClient.get<PaginatedDataRes<Invoice>>("/invoices", {
      params: cleanParams,
    });
    return data;
  },

  async getInvoiceStats(): Promise<InvoiceStats> {
    try {
      return await unwrapApiResponse<InvoiceStats>(
        apiClient.get("/invoices/stats"),
      );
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
        paymentMethod: input.paymentMethod,
      }),
    );
  },

  async voidInvoice(id: string, reason?: string): Promise<Invoice> {
    return unwrapApiResponse<Invoice>(
      apiClient.post(`/invoices/${id}/void`, { reason }),
    );
  },
};
