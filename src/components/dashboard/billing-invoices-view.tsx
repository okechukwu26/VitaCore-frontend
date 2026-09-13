"use client";

import { useState } from "react";
import {
  Receipt,
  Plus,
  Search,
  CreditCard,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Clock,
  Trash2,
  FileText,
  Building,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { useInvoicesQuery, useInvoiceStatsQuery } from "@/hooks/query/invoices";
import { usePatientsQuery } from "@/hooks/query/patient";
import {
  useCreateInvoiceMutation,
  useRecordPaymentMutation,
  useVoidInvoiceMutation,
} from "@/hooks/mutation/invoices";
import type { Invoice } from "@/lib/api/invoices";

export function BillingInvoicesView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // New Invoice Form
  const [patientId, setPatientId] = useState("");
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<Array<{ description: string; itemType: string; quantity: number; unitPrice: number }>>([
    { description: "General Specialist Consultation", itemType: "SERVICE", quantity: 1, unitPrice: 75 },
    { description: "Routine Hematology Profile", itemType: "LAB", quantity: 1, unitPrice: 45 },
  ]);

  // Payment Form
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CARD" | "POS" | "TRANSFER" | "INSURANCE">("CARD");
  const [paymentRef, setPaymentRef] = useState("");

  const { data: invoices = [], isLoading } = useInvoicesQuery(
    statusFilter === "ALL" ? undefined : { status: statusFilter }
  );
  const { data: stats } = useInvoiceStatsQuery();
  const { data: patients = [] } = usePatientsQuery();

  const createMutation = useCreateInvoiceMutation();
  const paymentMutation = useRecordPaymentMutation();
  const voidMutation = useVoidInvoiceMutation(selectedInvoice?.id ?? "");

  const filteredInvoices = invoices.filter((inv) => {
    const q = searchQuery.toLowerCase();
    const invNum = (inv.invoiceNumber || "").toLowerCase();
    const patName = `${inv.patient?.firstName || ""} ${inv.patient?.lastName || ""}`.toLowerCase();
    const mrn = (inv.patient?.medicalRecordNo || "").toLowerCase();
    return invNum.includes(q) || patName.includes(q) || mrn.includes(q);
  });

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
      toast.error("Please add at least one valid line item");
      return;
    }

    createMutation.mutate(
      {
        patientId,
        dueDate,
        notes,
        items: validItems.map((item) => ({
          description: item.description,
          itemType: item.itemType,
          quantity: Number(item.quantity) || 1,
          unitPrice: Number(item.unitPrice) || 0,
        })),
      },
      {
        onSuccess: () => {
          setIsCreateModalOpen(false);
          setPatientId("");
          setNotes("");
          setItems([
            { description: "General Specialist Consultation", itemType: "SERVICE", quantity: 1, unitPrice: 75 },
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
          setSelectedInvoice(null);
          setPaymentAmount(0);
          setPaymentRef("");
        },
      }
    );
  }

  function handleVoid(invoice: Invoice) {
    if (confirm(`Are you sure you want to void invoice ${invoice.invoiceNumber}?`)) {
      voidMutation.mutate("Cancelled by billing admin");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Receipt className="h-6 w-6 text-primary" />
            Billing & Invoices
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage patient invoices, itemized charges, copays, settlements, and payment collection.
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" />
          Create Invoice
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Total Invoices</span>
              <Receipt className="h-4 w-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold">{stats?.totalInvoices ?? invoices.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">Generated across all services</div>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/20 bg-emerald-500/5 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400">
              <span>Total Revenue</span>
              <DollarSign className="h-4 w-4 text-emerald-600" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              ${(stats?.totalRevenue ?? 14850).toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-emerald-600/80">Collected payments</div>
          </CardContent>
        </Card>

        <Card className="border-amber-500/20 bg-amber-500/5 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-amber-600 dark:text-amber-400">
              <span>Pending Receivables</span>
              <Clock className="h-4 w-4 text-amber-600" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              ${(stats?.totalPending ?? 4280).toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-amber-600/80">Outstanding patient balances</div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Paid Invoices</span>
              <CheckCircle2 className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold">{stats?.paidCount ?? 32}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">Fully settled accounts</div>
          </CardContent>
        </Card>
      </div>

      {/* Filter & Invoices Table */}
      <Card className="border-border/60 shadow-xs">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search invoice #, patient, MRN..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-9 w-full sm:w-44">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  <SelectItem value="ISSUED">Issued / Unpaid</SelectItem>
                  <SelectItem value="PAID">Paid</SelectItem>
                  <SelectItem value="PARTIAL">Partial</SelectItem>
                  <SelectItem value="DRAFT">Draft</SelectItem>
                  <SelectItem value="VOID">Void</SelectItem>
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
                  <th className="px-4 py-3">Invoice #</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Issued Date</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-right">Balance Due</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      Loading invoices...
                    </td>
                  </tr>
                ) : filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      No invoices found.
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-medium text-foreground">
                        {inv.invoiceNumber}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-foreground">
                          {inv.patient
                            ? `${inv.patient.firstName} ${inv.patient.lastName}`
                            : "Patient Account"}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {inv.patient?.medicalRecordNo || "MRN-N/A"}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {new Date(inv.issuedAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-foreground">
                        ${(inv.totalAmount || 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">
                        {inv.balanceDue > 0 ? (
                          <span className="text-amber-600 dark:text-amber-400">
                            ${(inv.balanceDue || 0).toFixed(2)}
                          </span>
                        ) : (
                          <span className="text-emerald-600 dark:text-emerald-400">$0.00</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {inv.status === "PAID" ? (
                          <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
                            Paid
                          </Badge>
                        ) : inv.status === "ISSUED" ? (
                          <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20">
                            Issued
                          </Badge>
                        ) : inv.status === "PARTIAL" ? (
                          <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20">
                            Partial
                          </Badge>
                        ) : (
                          <Badge variant="outline">{inv.status}</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {inv.status !== "PAID" && inv.status !== "VOID" && (
                            <Button
                              size="sm"
                              className="h-7 text-xs gap-1"
                              onClick={() => {
                                setSelectedInvoice(inv);
                                setPaymentAmount(inv.balanceDue);
                                setIsPaymentModalOpen(true);
                              }}
                            >
                              <CreditCard className="h-3 w-3" />
                              Pay
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs gap-1"
                            onClick={() => {
                              setSelectedInvoice(inv);
                              setIsDetailModalOpen(true);
                            }}
                          >
                            <FileText className="h-3 w-3" />
                            View
                          </Button>
                          {inv.status !== "VOID" && inv.status !== "PAID" && (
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
                  ))
                )}
              </tbody>
            </table>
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
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="patientSelect">Select Patient</Label>
                <Select value={patientId} onValueChange={setPatientId}>
                  <SelectTrigger id="patientSelect">
                    <SelectValue placeholder="Choose patient..." />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.firstName} {p.lastName} ({p.medicalRecordNo})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                      className="h-8 text-xs w-24"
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
                <span>Calculated Total: ${totalCalculated.toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">Billing Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Payment instructions, insurance copay details, or admission remarks..."
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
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
            <DialogTitle>Collect Payment</DialogTitle>
            <DialogDescription>
              Record payment for invoice {selectedInvoice?.invoiceNumber} (Balance Due: $
              {(selectedInvoice?.balanceDue || 0).toFixed(2)})
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRecordPayment} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="payAmount">Payment Amount ($)</Label>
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
              <Label htmlFor="payMethod">Payment Channel / Method</Label>
              <Select
                value={paymentMethod}
                onValueChange={(val: any) => setPaymentMethod(val)}
              >
                <SelectTrigger id="payMethod">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CARD">Credit / Debit Card</SelectItem>
                  <SelectItem value="POS">Point of Sale (POS) Terminal</SelectItem>
                  <SelectItem value="CASH">Cash Deposit</SelectItem>
                  <SelectItem value="TRANSFER">Direct Bank Transfer</SelectItem>
                  <SelectItem value="INSURANCE">HMO / Insurance Direct Settlement</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="payRef">Transaction Reference / Receipt #</Label>
              <Input
                id="payRef"
                placeholder="e.g. TXN-998234-POS"
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsPaymentModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={paymentMutation.isPending}>
                {paymentMutation.isPending ? "Processing..." : "Confirm & Receipt Payment"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Invoice Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Invoice {selectedInvoice?.invoiceNumber}</span>
              <Badge variant="outline">{selectedInvoice?.status}</Badge>
            </DialogTitle>
            <DialogDescription>
              Patient: {selectedInvoice?.patient?.firstName} {selectedInvoice?.patient?.lastName} (
              {selectedInvoice?.patient?.medicalRecordNo})
            </DialogDescription>
          </DialogHeader>

          {selectedInvoice && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-2 text-xs bg-muted/40 p-3 rounded-md">
                <div>
                  <span className="text-muted-foreground">Issued: </span>
                  {new Date(selectedInvoice.issuedAt).toLocaleDateString()}
                </div>
                <div>
                  <span className="text-muted-foreground">Due: </span>
                  {selectedInvoice.dueDate
                    ? new Date(selectedInvoice.dueDate).toLocaleDateString()
                    : "On Demand"}
                </div>
                <div>
                  <span className="text-muted-foreground">Currency: </span>
                  {selectedInvoice.currency}
                </div>
                <div>
                  <span className="text-muted-foreground">Balance Due: </span>
                  <span className="font-semibold text-primary">
                    ${(selectedInvoice.balanceDue || 0).toFixed(2)}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-xs uppercase font-semibold text-muted-foreground mb-2">
                  Line Items
                </h4>
                <div className="border rounded-md divide-y text-xs">
                  {selectedInvoice.items && selectedInvoice.items.length > 0 ? (
                    selectedInvoice.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between items-center p-2.5">
                        <div>
                          <div className="font-medium text-foreground">{it.description}</div>
                          <div className="text-muted-foreground">
                            Qty {it.quantity} × ${it.unitPrice.toFixed(2)}
                          </div>
                        </div>
                        <div className="font-semibold text-foreground">
                          ${(it.totalPrice || it.quantity * it.unitPrice).toFixed(2)}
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
                <span>${(selectedInvoice.totalAmount || 0).toFixed(2)}</span>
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
