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
    const response = await unwrapApiResponse<{
      result?: Array<{
        id: string;
        invoiceNumber: string;
        patient?: { firstName: string; lastName: string; medicalRecordNo: string };
        items?: Array<{ description: string }>;
        totalAmount: number;
        status: "DRAFT" | "ISSUED" | "PAID" | "PARTIAL" | "VOID" | "CANCELLED";
      }>;
    }>(apiClient.get("/invoices", { params: { tenantId } }));

    return (response.result ?? []).map((invoice) => ({
      id: invoice.id,
      patient: invoice.patient
        ? `${invoice.patient.firstName} ${invoice.patient.lastName}`
        : "Unknown patient",
      mrn: invoice.patient?.medicalRecordNo ?? "—",
      items: invoice.items?.map((item) => item.description).join(", ") ?? "—",
      amount: new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 0,
      }).format(invoice.totalAmount),
      status: invoice.status === "PAID" ? "PAID" : invoice.status === "PARTIAL" ? "PARTIAL" : "UNPAID",
    }));
  },

  async collectPayment(input: CollectPaymentInput): Promise<{ success: boolean; receiptNumber: string }> {
    const amount = Number(input.amount.replace(/[^0-9.-]/g, ""));
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Payment amount must be greater than zero");
    }
    const invoice = await unwrapApiResponse<{ invoiceNumber: string }>(
      apiClient.post(`/invoices/${input.invoiceId}/record-payment`, { amount }),
    );
    return { success: true, receiptNumber: invoice.invoiceNumber };
  },

  async createInvoice(input: { patientId: string; items: Array<{ description: string; amount: number }> }): Promise<InvoiceItem> {
    const invoice = await unwrapApiResponse<{ id: string; invoiceNumber: string }>(
      apiClient.post("/invoices", {
        patientId: input.patientId,
        items: input.items.map((item) => ({
          description: item.description,
          quantity: 1,
          unitPrice: item.amount,
        })),
      }),
    );
    return {
      id: invoice.id,
      patient: "",
      mrn: "",
      items: input.items.map((item) => item.description).join(", "),
      amount: input.items.reduce((total, item) => total + item.amount, 0).toString(),
      status: "UNPAID",
    };
  },
};
