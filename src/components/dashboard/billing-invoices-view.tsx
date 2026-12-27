"use client";

import { useState } from "react";
import {
  Receipt,
  Plus,
  Search,
  CreditCard,
  DollarSign,
  CheckCircle2,
  Clock,
  Trash2,
  FileText,
  Printer,
  X,
  Building2,
  Filter,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableRowsSkeleton } from "@/components/ui/loading-skeletons";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useDebouncedValue } from "@/hooks/query/useDebounceSearch";
import { AppPagination } from "@/components/dashboard/_components/AppPagination";
import { useInvoicesQuery, useInvoiceStatsQuery } from "@/hooks/query/invoices";
import { usePatientsQuery } from "@/hooks/query/patient";
import {
  useCreateInvoiceMutation,
  useRecordPaymentMutation,
  useVoidInvoiceMutation,
} from "@/hooks/mutation/invoices";
import type { Invoice } from "@/lib/api/invoices";
import { useTenantSettingsQuery } from "@/hooks/query/operations";
import { TenantLogo } from "@/components/shared/tenant-logo";

function formatCurrency(amount: number | undefined | null, currency: string = "NGN"): string {
  const num = typeof amount === "number" && !isNaN(amount) ? amount : 0;
  const symbol = currency === "USD" ? "$" : currency === "EUR" ? "€" : currency === "GBP" ? "£" : "₦";
  return `${symbol}${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function BillingInvoicesView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const debouncedSearch = useDebouncedValue(searchQuery, 350);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // New Invoice Form
  const [patientId, setPatientId] = useState("");
  const [currency, setCurrency] = useState<"NGN" | "USD" | "EUR" | "GBP">("NGN");
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<Array<{ description: string; itemType: string; quantity: number; unitPrice: number }>>([
    { description: "General Medical Consultation", itemType: "SERVICE", quantity: 1, unitPrice: 15000 },
    { description: "Full Blood Count (FBC) Lab Test", itemType: "LAB", quantity: 1, unitPrice: 8500 },
  ]);

  // Payment Form
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CARD" | "POS" | "TRANSFER" | "INSURANCE">("POS");
  const [paymentRef, setPaymentRef] = useState("");

  // Backend query with debounced search, status, and pagination directly passed to the API
  const { data: paginatedData, isLoading } = useInvoicesQuery({
    search: debouncedSearch.trim() || undefined,
    status: statusFilter === "ALL" ? undefined : statusFilter,
    page,
    limit,
  });

  const invoices = paginatedData?.data?.result ?? [];
  const total = paginatedData?.data?.total ?? 0;
  const totalPages = paginatedData?.data?.totalPages ?? 1;

  const { data: stats } = useInvoiceStatsQuery();
  const { data: patients = [] } = usePatientsQuery();
  const { data: tenantSettings } = useTenantSettingsQuery();

  const createMutation = useCreateInvoiceMutation();
  const paymentMutation = useRecordPaymentMutation();
  const voidMutation = useVoidInvoiceMutation(selectedInvoice?.id ?? "");

  const totalCalculated = items.reduce((acc, item) => acc + (item.quantity * item.unitPrice || 0), 0);

  function handleAddItem() {
    setItems([...items, { description: "", itemType: "SERVICE", quantity: 1, unitPrice: 0 }]);
  }

  function handleRemoveItem(index: number) {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  }

  function handleItemChange(index: number, field: string, value: any) {
    const updated = [...items];
    (updated[index] as any)[field] = value;
    setItems(updated);
  }

  function handleCreateInvoice(e: React.FormEvent) {
    e.preventDefault();
    if (!patientId) {
      toast.error("Please select a patient");
      return;
    }
    const validItems = items.filter((i) => i.description.trim().length > 0 && i.unitPrice > 0);
    if (validItems.length === 0) {
      toast.error("Please add at least one line item with valid description and price");
      return;
    }

    createMutation.mutate(
      {
        patientId,
        currency,
        dueAt: dueDate ? new Date(dueDate).toISOString() : undefined,
        notes,
        items: validItems.map((item) => ({
          description: item.description.trim(),
          itemType: item.itemType,
          quantity: Number(item.quantity) || 1,
          unitPrice: Number(item.unitPrice) || 0,
        })),
      },
      {
        onSuccess: (newInv) => {
          setIsCreateModalOpen(false);
          setPatientId("");
          setNotes("");
          setItems([
            { description: "General Medical Consultation", itemType: "SERVICE", quantity: 1, unitPrice: 15000 },
          ]);
        },
      }
    );
  }

  function handleRecordPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedInvoice) return;
    if (paymentAmount <= 0) {
      toast.error("Payment amount must be greater than 0");
      return;
    }

    paymentMutation.mutate(
      {
        invoiceId: selectedInvoice.id,
        amount: Number(paymentAmount),
        paymentMethod,
        reference: paymentRef || undefined,
      },
      {
        onSuccess: () => {
          setIsPaymentModalOpen(false);
          // Show official receipt right after payment
          const updatedBalance = Math.max(0, (selectedInvoice.balanceDue || 0) - paymentAmount);
          const updatedInv: Invoice = {
            ...selectedInvoice,
            balanceDue: updatedBalance,
            status: updatedBalance === 0 ? "PAID" : "PARTIALLY_PAID",
          };
          setSelectedInvoice(updatedInv);
          setIsReceiptModalOpen(true);
          setPaymentAmount(0);
          setPaymentRef("");
        },
      }
    );
  }

  function handleVoid(invoice: Invoice) {
    const invNum = invoice.invoiceNo || invoice.invoiceNumber || invoice.id;
    if (confirm(`Are you sure you want to void invoice ${invNum}?`)) {
      voidMutation.mutate("Cancelled by billing administrator");
    }
  }

  function handlePrintReceipt() {
    window.print();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Receipt className="h-6 w-6 text-primary" />
            Billing & Receipts
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Generate itemized patient invoices, collect payments, and issue official payment receipts.
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" />
          Create Invoice
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Total Invoices</span>
              <Receipt className="h-4 w-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold">
              {stats?.totalInvoices ?? total}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">Generated across clinical services</div>
          </CardContent>
        </Card>

        <Card className="border-success bg-success-subtle shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-success dark:text-success">
              <span>Total Collected Revenue</span>
              <DollarSign className="h-4 w-4 text-success" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-success dark:text-success">
              {formatCurrency(stats?.totalRevenue ?? 0, stats?.currency || "NGN")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-success/80">Confirmed payment receipts</div>
          </CardContent>
        </Card>

        <Card className="border-warning bg-warning-subtle shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-warning dark:text-warning">
              <span>Pending Receivables</span>
              <Clock className="h-4 w-4 text-warning" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-warning dark:text-warning">
              {formatCurrency(stats?.totalPending ?? 0, stats?.currency || "NGN")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-warning/80">Outstanding patient balances</div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Settled Invoices</span>
              <CheckCircle2 className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold">
              {stats?.paidCount ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">Fully paid accounts</div>
          </CardContent>
        </Card>
      </div>

      {/* Filter & Invoices Table */}
      <Card className="border-border shadow-xs">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search invoice #, patient, MRN..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                className="pl-9 h-9"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Select
                value={statusFilter}
                onValueChange={(val) => {
                  setStatusFilter(val);
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-9 w-full sm:w-48 text-xs">
                  <SelectValue placeholder="Filter status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  <SelectItem value="PAID">Paid / Receipts</SelectItem>
                  <SelectItem value="PARTIALLY_PAID">Partially Paid</SelectItem>
                  <SelectItem value="PENDING">Pending / Awaiting Pay</SelectItem>
                  <SelectItem value="OVERDUE">Overdue</SelectItem>
                  <SelectItem value="VOID">Voided</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 border-y border-border text-xs uppercase text-muted-foreground font-semibold">
                <tr>
                  <th className="px-4 py-3">Invoice / Ref #</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Date Issued</th>
                  <th className="px-4 py-3 text-right">Total Bill</th>
                  <th className="px-4 py-3 text-right">Amount Paid</th>
                  <th className="px-4 py-3 text-right">Balance Due</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <TableRowsSkeleton rows={5} columns={8} />
                ) : invoices.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      No invoices found. Click &quot;Create Invoice&quot; to generate a new patient bill.
                    </td>
                  </tr>
                ) : (
                  invoices.map((inv) => {
                    const invNumber = inv.invoiceNo || inv.invoiceNumber || inv.id.slice(0, 8);
                    const grand = inv.grandTotal ?? inv.totalAmount ?? 0;
                    const balance = inv.balanceDue ?? 0;
                    const paid = Math.max(0, grand - balance);
                    const isPaid = inv.status === "PAID" || balance <= 0;
                    const isPartial = (inv.status === "PARTIALLY_PAID" || inv.status === "PARTIAL") && !isPaid;

                    return (
                      <tr key={inv.id} className="hover:bg-muted transition-colors">
                        <td className="px-4 py-3 font-semibold text-foreground">
                          {invNumber}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-foreground">
                            {inv.patient
                              ? `${inv.patient.firstName} ${inv.patient.lastName}`
                              : "Outpatient / General"}
                          </div>
                          {inv.patient?.medicalRecordNo && (
                            <div className="text-xs text-muted-foreground">
                              MRN: {inv.patient.medicalRecordNo}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {new Date(inv.issuedAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-foreground">
                          {formatCurrency(grand, inv.currency)}
                        </td>
                        <td className="px-4 py-3 text-right text-success dark:text-success font-medium">
                          {formatCurrency(paid, inv.currency)}
                        </td>
                        <td className="px-4 py-3 text-right font-medium">
                          {balance > 0 ? (
                            <span className="text-warning dark:text-warning">
                              {formatCurrency(balance, inv.currency)}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">₦0.00</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {isPaid ? (
                            <Badge className="bg-success-subtle text-success dark:text-success border-success">
                              Paid
                            </Badge>
                          ) : isPartial ? (
                            <Badge className="bg-info-subtle text-info dark:text-info border-info">
                              Partial
                            </Badge>
                          ) : inv.status === "VOID" ? (
                            <Badge variant="outline" className="text-muted-foreground border-border">
                              Void
                            </Badge>
                          ) : inv.status === "OVERDUE" ? (
                            <Badge variant="destructive">Overdue</Badge>
                          ) : (
                            <Badge className="bg-warning-subtle text-warning dark:text-warning border-warning">
                              Pending
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Receipt Button for paid or partial invoices */}
                            {(isPaid || paid > 0) && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs gap-1 border-success text-success dark:text-success hover:bg-success-subtle"
                                onClick={() => {
                                  setSelectedInvoice(inv);
                                  setIsReceiptModalOpen(true);
                                }}
                              >
                                <Printer className="h-3 w-3" />
                                Receipt
                              </Button>
                            )}

                            {/* Collect Payment Button if balance due */}
                            {!isPaid && inv.status !== "VOID" && (
                              <Button
                                size="sm"
                                className="h-7 text-xs gap-1"
                                onClick={() => {
                                  setSelectedInvoice(inv);
                                  setPaymentAmount(balance);
                                  setIsPaymentModalOpen(true);
                                }}
                              >
                                <CreditCard className="h-3 w-3" />
                                Pay
                              </Button>
                            )}

                            {/* View Invoice Detail */}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs gap-1 text-muted-foreground hover:text-foreground"
                              onClick={() => {
                                setSelectedInvoice(inv);
                                setIsDetailModalOpen(true);
                              }}
                            >
                              <FileText className="h-3 w-3" />
                              View
                            </Button>

                            {/* Void Button */}
                            {inv.status !== "VOID" && !isPaid && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 text-xs text-destructive hover:bg-destructive/10"
                                onClick={() => handleVoid(inv)}
                              >
                                Void
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="p-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-muted-foreground">
              {total > 0 ? (
                <>
                  Showing{" "}
                  <span className="font-semibold text-foreground">
                    {Math.min((page - 1) * limit + 1, total)}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold text-foreground">
                    {Math.min(page * limit, total)}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-foreground">{total}</span>{" "}
                  invoices
                </>
              ) : (
                "No invoices to display"
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Rows per page:</span>
                <Select
                  value={String(limit)}
                  onValueChange={(val) => {
                    setLimit(Number(val));
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="h-8 w-18 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <AppPagination
                page={page}
                limit={limit}
                total={total}
                onPageChange={setPage}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Create Invoice Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Generate Patient Invoice</DialogTitle>
            <DialogDescription>
              Create an itemized billing invoice for consultations, procedures, lab tests, and medications.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateInvoice} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="patientSelect">Select Patient</Label>
                <Select value={patientId} onValueChange={setPatientId}>
                  <SelectTrigger id="patientSelect">
                    <SelectValue placeholder="Choose patient..." />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.firstName} {p.lastName} {p.medicalRecordNo ? `(${p.medicalRecordNo})` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="currencySelect">Currency</Label>
                <Select value={currency} onValueChange={(val: any) => setCurrency(val)}>
                  <SelectTrigger id="currencySelect">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NGN">NGN (₦)</SelectItem>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            {/* Line Items Builder */}
            <div className="space-y-2 border rounded-md p-3 bg-muted/20">
              <div className="flex items-center justify-between">
                <Label className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                  Itemized Charges
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddItem}
                  className="h-7 text-xs gap-1"
                >
                  <Plus className="h-3 w-3" />
                  Add Line Item
                </Button>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input
                      placeholder="Service / medication description..."
                      value={item.description}
                      onChange={(e) => handleItemChange(idx, "description", e.target.value)}
                      className="h-8 text-xs flex-1"
                      required
                    />
                    <Select
                      value={item.itemType}
                      onValueChange={(val) => handleItemChange(idx, "itemType", val)}
                    >
                      <SelectTrigger className="h-8 text-xs w-28">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SERVICE">Service</SelectItem>
                        <SelectItem value="MEDICATION">Pharmacy</SelectItem>
                        <SelectItem value="LAB">Lab Test</SelectItem>
                        <SelectItem value="PROCEDURE">Procedure</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      type="number"
                      placeholder="Qty"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => handleItemChange(idx, "quantity", Number(e.target.value))}
                      className="h-8 text-xs w-16"
                    />
                    <Input
                      type="number"
                      placeholder="Price"
                      min={0}
                      value={item.unitPrice}
                      onChange={(e) => handleItemChange(idx, "unitPrice", Number(e.target.value))}
                      className="h-8 text-xs w-28"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
                      onClick={() => handleRemoveItem(idx)}
                      disabled={items.length <= 1}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-2 border-t text-sm font-semibold text-foreground">
                <span>Calculated Total: {formatCurrency(totalCalculated, currency)}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">Billing Remarks (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Payment terms, admission remarks, or billing instructions..."
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={createMutation.isPending}>
                {createMutation.isPending ? "Generating..." : "Generate Invoice"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Record Payment Modal */}
      <Dialog open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Collect Patient Payment</DialogTitle>
            <DialogDescription>
              Record payment for invoice {selectedInvoice?.invoiceNo || selectedInvoice?.invoiceNumber}
              {" "}(Outstanding: {formatCurrency(selectedInvoice?.balanceDue, selectedInvoice?.currency)})
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRecordPayment} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="payAmount">Payment Amount ({selectedInvoice?.currency || "NGN"})</Label>
              <Input
                id="payAmount"
                type="number"
                step="0.01"
                min="0.01"
                max={selectedInvoice?.balanceDue}
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(Number(e.target.value))}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="payMethod">Payment Method / Channel</Label>
              <Select
                value={paymentMethod}
                onValueChange={(val: any) => setPaymentMethod(val)}
              >
                <SelectTrigger id="payMethod">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="POS">Point of Sale (POS) Terminal</SelectItem>
                  <SelectItem value="CARD">Credit / Debit Card Online</SelectItem>
                  <SelectItem value="CASH">Cash Payment at Cashier</SelectItem>
                  <SelectItem value="TRANSFER">Direct Bank Transfer</SelectItem>
                  <SelectItem value="INSURANCE">HMO / Corporate Settlement</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="payRef">Transaction Reference / Receipt Voucher #</Label>
              <Input
                id="payRef"
                placeholder="e.g. POS-TXN-883920 or BANK-REF"
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsPaymentModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={paymentMutation.isPending} className="gap-2">
                {!paymentMutation.isPending && <Check className="h-4 w-4" />}
                {paymentMutation.isPending ? "Recording..." : "Record & Issue Receipt"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Official Payment Receipt Modal */}
      <Dialog open={isReceiptModalOpen} onOpenChange={setIsReceiptModalOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                <Receipt className="h-5 w-5 text-success" />
                Official Payment Receipt
              </DialogTitle>
            </div>
            <DialogDescription>
              Hospital verification receipt for settled patient accounts.
            </DialogDescription>
          </DialogHeader>

          {selectedInvoice && (
            <div className="border border-border rounded-lg p-6 bg-card text-card-foreground space-y-6 print:border-none print:p-0">
              {/* Receipt Header */}
              <div className="flex justify-between items-start border-b pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <TenantLogo src={tenantSettings?.logoUrl} alt={tenantSettings?.facilityName ?? "Facility logo"} width={160} height={48} className="h-12 w-auto max-w-40" />
                    <span className="font-bold text-lg text-foreground">{tenantSettings?.facilityName || "VitalCore Medical Centre"}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Official Revenue & Billing Directorate
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Accredited Healthcare Delivery Systems
                  </p>
                </div>
                <div className="text-right">
                  <Badge className="bg-success-subtle text-success dark:text-success border-success font-bold px-2.5 py-0.5 text-xs">
                    {selectedInvoice.balanceDue <= 0 ? "PAID IN FULL" : "PARTIAL PAYMENT"}
                  </Badge>
                  <div className="text-xs text-muted-foreground mt-1">
                    Date: {new Date().toLocaleDateString()}
                  </div>
                  <div className="text-xs font-mono font-semibold text-foreground">
                    Receipt #{`RCT-${(selectedInvoice.invoiceNo || selectedInvoice.invoiceNumber || selectedInvoice.id).slice(0, 8).toUpperCase()}`}
                  </div>
                </div>
              </div>

              {/* Patient and Bill Info */}
              <div className="grid grid-cols-2 gap-4 text-xs bg-muted p-3.5 rounded-md">
                <div>
                  <span className="text-muted-foreground block">Patient Name:</span>
                  <span className="font-semibold text-sm text-foreground">
                    {selectedInvoice.patient
                      ? `${selectedInvoice.patient.firstName} ${selectedInvoice.patient.lastName}`
                      : "Outpatient Client"}
                  </span>
                  {selectedInvoice.patient?.medicalRecordNo && (
                    <span className="text-muted-foreground block mt-0.5">
                      MRN: <span className="font-mono text-foreground">{selectedInvoice.patient.medicalRecordNo}</span>
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <span className="text-muted-foreground block">Invoice Reference:</span>
                  <span className="font-semibold text-foreground font-mono">
                    {selectedInvoice.invoiceNo || selectedInvoice.invoiceNumber || selectedInvoice.id}
                  </span>
                  <span className="text-muted-foreground block mt-0.5">
                    Issued: {new Date(selectedInvoice.issuedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Itemized Line Items */}
              <div>
                <h4 className="text-xs uppercase font-bold tracking-wider text-muted-foreground mb-2">
                  Receipt Breakdown
                </h4>
                <table className="w-full text-xs">
                  <thead className="border-b text-muted-foreground font-semibold">
                    <tr>
                      <th className="text-left pb-1.5">Description</th>
                      <th className="text-center pb-1.5">Qty</th>
                      <th className="text-right pb-1.5">Rate</th>
                      <th className="text-right pb-1.5">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {selectedInvoice.items && selectedInvoice.items.length > 0 ? (
                      selectedInvoice.items.map((item, idx) => {
                        const lineTot = item.lineTotal ?? item.totalPrice ?? item.quantity * item.unitPrice;
                        return (
                          <tr key={idx} className="py-2">
                            <td className="py-2 font-medium text-foreground">{item.description}</td>
                            <td className="py-2 text-center text-muted-foreground">{item.quantity}</td>
                            <td className="py-2 text-right text-muted-foreground">
                              {formatCurrency(item.unitPrice, selectedInvoice.currency)}
                            </td>
                            <td className="py-2 text-right font-semibold text-foreground">
                              {formatCurrency(lineTot, selectedInvoice.currency)}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={4} className="py-3 text-center text-muted-foreground">
                          Itemized breakdown not available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Financial Totals */}
              <div className="border-t pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Gross Invoice Total:</span>
                  <span className="font-semibold text-foreground">
                    {formatCurrency(selectedInvoice.grandTotal ?? selectedInvoice.totalAmount, selectedInvoice.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-success dark:text-success font-medium">
                  <span>Total Paid / Received:</span>
                  <span className="font-bold">
                    {formatCurrency(
                      (selectedInvoice.grandTotal ?? selectedInvoice.totalAmount ?? 0) - (selectedInvoice.balanceDue ?? 0),
                      selectedInvoice.currency
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold pt-2 border-t text-foreground">
                  <span>Balance Due:</span>
                  <span className={selectedInvoice.balanceDue > 0 ? "text-warning" : "text-success"}>
                    {formatCurrency(selectedInvoice.balanceDue, selectedInvoice.currency)}
                  </span>
                </div>
              </div>

              {/* Footer Acknowledgement */}
              <div className="pt-4 border-t text-center space-y-1">
                <p className="text-xs text-muted-foreground">
                  Thank you for entrusting your medical care to VitalCore.
                </p>
                <p className="text-xs text-muted-foreground/80">
                  This computer-generated receipt is valid with our digital audit stamp.
                </p>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsReceiptModalOpen(false)}>
              Close
            </Button>
            <Button type="button" onClick={handlePrintReceipt} className="gap-2">
              <Printer className="h-4 w-4" />
              Print Receipt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Invoice Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Invoice {selectedInvoice?.invoiceNo || selectedInvoice?.invoiceNumber}</span>
              <Badge variant="outline">{selectedInvoice?.status}</Badge>
            </DialogTitle>
            <DialogDescription>
              Patient: {selectedInvoice?.patient?.firstName} {selectedInvoice?.patient?.lastName}
              {selectedInvoice?.patient?.medicalRecordNo ? ` (${selectedInvoice.patient.medicalRecordNo})` : ""}
            </DialogDescription>
          </DialogHeader>

          {selectedInvoice && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-2 text-xs bg-muted p-3 rounded-md">
                <div>
                  <span className="text-muted-foreground">Issued: </span>
                  {new Date(selectedInvoice.issuedAt).toLocaleDateString()}
                </div>
                <div>
                  <span className="text-muted-foreground">Due: </span>
                  {selectedInvoice.dueDate || selectedInvoice.dueAt
                    ? new Date(selectedInvoice.dueDate || selectedInvoice.dueAt!).toLocaleDateString()
                    : "On Demand"}
                </div>
                <div>
                  <span className="text-muted-foreground">Currency: </span>
                  {selectedInvoice.currency}
                </div>
                <div>
                  <span className="text-muted-foreground">Balance Due: </span>
                  <span className="font-semibold text-primary">
                    {formatCurrency(selectedInvoice.balanceDue, selectedInvoice.currency)}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-xs uppercase font-semibold text-muted-foreground mb-2">
                  Line Items
                </h4>
                <div className="border rounded-md divide-y text-xs max-h-48 overflow-y-auto">
                  {selectedInvoice.items && selectedInvoice.items.length > 0 ? (
                    selectedInvoice.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between items-center p-2.5">
                        <div>
                          <div className="font-medium text-foreground">{it.description}</div>
                          <div className="text-muted-foreground">
                            Qty {it.quantity} × {formatCurrency(it.unitPrice, selectedInvoice.currency)}
                          </div>
                        </div>
                        <div className="font-semibold text-foreground">
                          {formatCurrency(it.lineTotal ?? it.totalPrice ?? it.quantity * it.unitPrice, selectedInvoice.currency)}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 text-center text-muted-foreground">
                      No line item records found.
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t font-semibold text-base">
                <span>Total Amount:</span>
                <span>{formatCurrency(selectedInvoice.grandTotal ?? selectedInvoice.totalAmount, selectedInvoice.currency)}</span>
              </div>
            </div>
          )}

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => setIsDetailModalOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
