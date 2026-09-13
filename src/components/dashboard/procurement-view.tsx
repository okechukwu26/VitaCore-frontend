"use client";

import { useState } from "react";
import {
  ShoppingCart,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Building2,
  FileText,
  DollarSign,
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
import { Textarea } from "@/components/ui/textarea";
import { usePurchaseOrdersQuery } from "@/hooks/query/operations";
import {
  useCreatePurchaseOrderMutation,
  useUpdatePOStatusMutation,
} from "@/hooks/mutation/operations";
import type { PurchaseOrder } from "@/lib/api/procurement";

export function ProcurementView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);

  const [form, setForm] = useState({
    supplier: "",
    expectedDelivery: "",
    notes: "",
    itemDescription: "",
    quantity: 10,
    unitPrice: 5000,
  });

  const { data: orders = [], isLoading } = usePurchaseOrdersQuery();
  const createMutation = useCreatePurchaseOrderMutation();
  const updateStatusMutation = useUpdatePOStatusMutation(selectedPO?.id ?? "");

  const filteredOrders = orders.filter((po) => {
    const q = searchQuery.toLowerCase();
    return po.supplier.toLowerCase().includes(q) || po.id.toLowerCase().includes(q);
  });

  function handleCreatePO(e: React.FormEvent) {
    e.preventDefault();
    if (!form.supplier || !form.itemDescription) {
      toast.error("Please specify supplier and item description");
      return;
    }

    createMutation.mutate(
      {
        supplier: form.supplier,
        expectedDelivery: form.expectedDelivery || undefined,
        notes: form.notes,
        items: [
          {
            description: form.itemDescription,
            quantity: Number(form.quantity),
            unitPrice: Number(form.unitPrice),
            total: Number(form.quantity) * Number(form.unitPrice),
          },
        ],
      },
      {
        onSuccess: () => {
          setIsCreateOpen(false);
          setForm({
            supplier: "",
            expectedDelivery: "",
            notes: "",
            itemDescription: "",
            quantity: 10,
            unitPrice: 5000,
          });
        },
      }
    );
  }

  function handleApprove(po: PurchaseOrder) {
    setSelectedPO(po);
    updateStatusMutation.mutate("APPROVED");
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <ShoppingCart className="size-6 text-primary" />
            Procurement & Purchase Orders
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage vendor purchasing, requisition approvals, delivery tracking, and supplier invoices.
          </p>
        </div>

        <Button
          onClick={() => setIsCreateOpen(true)}
          className="gap-2 bg-gradient-to-r from-primary to-sky-600 text-white shadow-md shadow-primary/20"
        >
          <Plus className="size-4" />
          Create Purchase Order
        </Button>
      </div>

      {/* Table */}
      <Card className="glass-card border-border/60 bg-card/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Purchase Orders</CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {filteredOrders.length} purchase orders logged
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/60 bg-muted/40 text-muted-foreground font-semibold">
                <tr>
                  <th className="px-4 py-3">PO Number</th>
                  <th className="px-4 py-3">Supplier</th>
                  <th className="px-4 py-3">Requested By</th>
                  <th className="px-4 py-3">Order Date</th>
                  <th className="px-4 py-3">Total Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {filteredOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-foreground">{po.id}</td>
                    <td className="px-4 py-3 font-semibold text-foreground">{po.supplier}</td>
                    <td className="px-4 py-3 text-muted-foreground">{po.requestedBy}</td>
                    <td className="px-4 py-3 text-muted-foreground">{new Date(po.orderDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3 font-mono font-bold text-foreground">
                      ₦{po.totalAmount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={
                          po.status === "APPROVED"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                            : po.status === "RECEIVED"
                            ? "bg-sky-500/10 text-sky-600 border-sky-500/30"
                            : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                        }
                      >
                        {po.status.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {po.status === "PENDING_APPROVAL" && (
                        <Button
                          size="sm"
                          className="h-7 px-2.5 text-[11px] gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                          onClick={() => handleApprove(po)}
                        >
                          <CheckCircle2 className="size-3" />
                          Approve
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Create Modal */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleCreatePO}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ShoppingCart className="size-5 text-primary" />
                Create Purchase Order
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Vendor / Supplier *</Label>
                <Input
                  placeholder="e.g. MedSupply Global Ltd"
                  value={form.supplier}
                  onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Item Description *</Label>
                <Input
                  placeholder="e.g. IV Cannula 18G & 20G (Box of 100)"
                  value={form.itemDescription}
                  onChange={(e) => setForm({ ...form, itemDescription: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Quantity</Label>
                  <Input
                    type="number"
                    min={1}
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Unit Price (₦)</Label>
                  <Input
                    type="number"
                    value={form.unitPrice}
                    onChange={(e) => setForm({ ...form, unitPrice: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Notes & Terms</Label>
                <Textarea
                  placeholder="Delivery terms, PO instructions..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={2}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                Submit PO
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
