"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  Clock,
  Filter,
  PackagePlus,
  Pill,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  TrendingDown,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { useAuthStore } from "@/stores/auth-store";
import { usePharmacyQueueQuery, usePharmacyStockQuery } from "@/hooks/query/pharmacy";
import {
  useDispensePrescriptionMutation,
  useCancelPrescriptionMutation,
  useRestockMedicationMutation,
  useDirectDispenseMutation,
} from "@/hooks/mutation/pharmacy";
import {
  PharmacySupplyTabsNav,
  type PharmacySupplyTabKey,
} from "@/components/dashboard/_components/pharmacy/pharmacy-supply-nav";
import type { PrescriptionOrder, PharmacyStockItem } from "@/lib/api/pharmacy";

interface PharmacistDashboardViewProps {
  onSelectTab?: (tab: PharmacySupplyTabKey) => void;
}

export function PharmacistDashboardView({
  onSelectTab,
}: PharmacistDashboardViewProps) {
  const user = useAuthStore((state) => state.user);
  const tenant = useAuthStore((state) => state.tenant);
  const currencySymbol = tenant?.defaultCurrency === "NGN" ? "₦" : "$";

  // Search & Filter State
  const [searchRxQuery, setSearchRxQuery] = useState("");
  const [searchStockQuery, setSearchStockQuery] = useState("");
  const [rxStatusFilter, setRxStatusFilter] = useState<"ALL" | "ACTIVE" | "COMPLETED">("ALL");

  // Data Queries
  const { data: dispenseQueue = [], isLoading: isQueueLoading } = usePharmacyQueueQuery({
    search: searchRxQuery.trim() || undefined,
    status: rxStatusFilter === "ALL" ? undefined : rxStatusFilter,
  });
  const { data: stockInventory = [], isLoading: isStockLoading } = usePharmacyStockQuery({
    search: searchStockQuery.trim() || undefined,
  });

  // Mutations
  const dispenseMutation = useDispensePrescriptionMutation();
  const cancelMutation = useCancelPrescriptionMutation();
  const restockMutation = useRestockMedicationMutation();
  const directDispenseMutation = useDirectDispenseMutation();

  // Dialog States
  const [selectedRx, setSelectedRx] = useState<PrescriptionOrder | null>(null);
  const [isDispenseDialogOpen, setIsDispenseDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [confirmedSafety, setConfirmedSafety] = useState(false);

  // Quick Restock Dialog State
  const [isRestockOpen, setIsRestockOpen] = useState(false);
  const [restockForm, setRestockForm] = useState({
    inventoryItemId: "",
    quantity: 50,
    batchNumber: "",
    expiryDate: "",
    reason: "Routine Dispensary Replenishment",
  });

  // OTC Direct Dispense Dialog State
  const [isOtcOpen, setIsOtcOpen] = useState(false);
  const [otcForm, setOtcForm] = useState({
    inventoryItemId: "",
    quantity: 1,
    notes: "",
  });

  // Backend queries provide filtered search and status results
  const filteredQueue = dispenseQueue;
  const filteredStock = stockInventory;

  // Metric Computations
  const pendingRxCount = dispenseQueue.filter((q) => q.status !== "COMPLETED" && q.status !== "CANCELLED").length;
  const lowStockCount = stockInventory.filter((s) => s.status === "LOW_STOCK" || s.status === "CRITICAL_LOW").length;

  // Handlers
  function handleOpenDispenseModal(rx: PrescriptionOrder) {
    setSelectedRx(rx);
    setConfirmedSafety(false);
    setIsDispenseDialogOpen(true);
  }

  function handleConfirmDispense() {
    if (!selectedRx) return;
    if (!confirmedSafety) {
      toast.error("Please confirm that clinical dosage checks and allergies were reviewed.");
      return;
    }

    dispenseMutation.mutate(
      {
        prescriptionId: selectedRx.id,
        patientName: selectedRx.patient,
      },
      {
        onSuccess: () => {
          setIsDispenseDialogOpen(false);
          setSelectedRx(null);
        },
      }
    );
  }

  function handleConfirmCancel() {
    if (!selectedRx) return;
    if (!cancelReason.trim()) {
      toast.error("Please provide a cancellation reason");
      return;
    }

    cancelMutation.mutate(
      {
        prescriptionId: selectedRx.id,
        reason: cancelReason,
      },
      {
        onSuccess: () => {
          setIsCancelDialogOpen(false);
          setIsDispenseDialogOpen(false);
          setSelectedRx(null);
          setCancelReason("");
        },
      }
    );
  }

  function handleRestockSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!restockForm.inventoryItemId) {
      toast.error("Please select a medication to restock");
      return;
    }
    if (restockForm.quantity <= 0) {
      toast.error("Quantity must be greater than zero");
      return;
    }

    restockMutation.mutate(
      {
        inventoryItemId: restockForm.inventoryItemId,
        quantity: Number(restockForm.quantity),
        reason: `${restockForm.reason}${restockForm.batchNumber ? ` (Batch #${restockForm.batchNumber})` : ""}`,
      },
      {
        onSuccess: () => {
          setIsRestockOpen(false);
          setRestockForm({
            inventoryItemId: "",
            quantity: 50,
            batchNumber: "",
            expiryDate: "",
            reason: "Routine Dispensary Replenishment",
          });
        },
      }
    );
  }

  function handleOtcSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!otcForm.inventoryItemId) {
      toast.error("Please select a medication for direct dispensing");
      return;
    }
    if (otcForm.quantity <= 0) {
      toast.error("Quantity must be greater than zero");
      return;
    }

    directDispenseMutation.mutate(
      {
        inventoryItemId: otcForm.inventoryItemId,
        quantity: Number(otcForm.quantity),
        notes: otcForm.notes || "Over-the-counter outpatient direct purchase",
      },
      {
        onSuccess: () => {
          setIsOtcOpen(false);
          setOtcForm({
            inventoryItemId: "",
            quantity: 1,
            notes: "",
          });
        },
      }
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* 4-Tab Unified Navigation Switcher */}
      <PharmacySupplyTabsNav activeTab="pharmacy" onSelectTab={onSelectTab} />

      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-violet-500/40 bg-info-subtle text-info dark:text-info">
              <Pill className="size-3.5 mr-1" />
              Tab 1: Pharmacy & Dispensary
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold">
              Location: Main Pharmacy Wing
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl text-foreground">
            Pharm. {user?.lastName ?? "Pharmacist"}&apos;s Dispensary Desk
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Verify physician prescriptions, dispense medications, and manage pharmacy stock depletion in real time.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            size="sm"
            variant="outline"
            className="rounded-lg border-border hover:bg-muted text-xs font-semibold"
            onClick={() => setIsOtcOpen(true)}
          >
            <ShoppingBag className="size-3.5 mr-1.5 text-primary" />
            <span>Direct OTC Dispense</span>
          </Button>

          <Button
            size="sm"
            className="rounded-lg bg-primary text-primary-foreground font-semibold text-xs"
            onClick={() => setIsRestockOpen(true)}
          >
            <Plus className="size-3.5 mr-1.5" />
            <span>Receive New Stock</span>
          </Button>
        </div>
      </div>

      {/* Pharmacy Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Doctor Prescriptions in Queue",
            value: `${pendingRxCount} Orders`,
            sub: "Physician consultations ready for dispense",
            icon: Pill,
            color: "from-violet-500/20 to-purple-500/10 text-info dark:text-info",
          },
          {
            title: "Total Orders Filled",
            value: `${dispenseQueue.filter((q) => q.status === "COMPLETED").length} Filled`,
            sub: "100% verified accuracy & logged",
            icon: CheckCircle2,
            color: "from-emerald-500/20 to-teal-500/10 text-success dark:text-success",
          },
          {
            title: "Low Stock Formulations",
            value: `${lowStockCount} Items`,
            sub: "Below minimum reorder threshold",
            icon: AlertTriangle,
            color: "from-amber-500/20 to-orange-500/10 text-warning dark:text-warning",
          },
          {
            title: "Total Catalogued Stock",
            value: `${stockInventory.length} SKUs`,
            sub: "Active dispensary medications",
            icon: Clock,
            color: "from-sky-500/20 to-blue-500/10 text-info dark:text-info",
          },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.title} className="border-border bg-card shadow-xs">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground">{m.title}</CardTitle>
                <div className="flex size-8 items-center justify-center rounded-md bg-muted">
                  <Icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold text-foreground">{m.value}</div>
                <p className="mt-1 text-xs text-muted-foreground">{m.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Grid: Prescription Dispense Queue & Stock Depletion Monitor */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Prescription Dispense Queue */}
        <Card className="border-border bg-card lg:col-span-2">
          <CardHeader className="space-y-3 pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <CardTitle className="text-base font-bold text-foreground">Doctor Prescription Dispense Queue</CardTitle>
                <CardDescription className="text-xs">
                  Electronic orders submitted directly from clinician consultation rooms
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs font-mono">
                  {filteredQueue.length} Orders
                </Badge>
              </div>
            </div>

            {/* Filter and Search Controls */}
            <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search patient name, MRN, medication..."
                  value={searchRxQuery}
                  onChange={(e) => setSearchRxQuery(e.target.value)}
                  className="pl-9 h-8 text-xs bg-background"
                />
              </div>
              <div className="flex items-center gap-1.5 w-full sm:w-auto shrink-0">
                <Filter className="size-3.5 text-muted-foreground" />
                <Select
                  value={rxStatusFilter}
                  onValueChange={(val: any) => setRxStatusFilter(val)}
                >
                  <SelectTrigger className="h-8 text-xs w-[140px] bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Statuses</SelectItem>
                    <SelectItem value="ACTIVE">Pending Dispense</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4 pt-2">
            {isQueueLoading ? (
              <div className="py-16 text-center text-xs text-muted-foreground">
                <RefreshCw className="size-6 mx-auto animate-spin text-muted-foreground mb-2" />
                Loading physician prescriptions...
              </div>
            ) : filteredQueue.length === 0 ? (
              <div className="py-14 text-center text-xs text-muted-foreground border border-dashed rounded-lg border-border p-6">
                <CheckCircle2 className="size-8 mx-auto text-success mb-2 opacity-80" />
                <p className="font-semibold text-foreground text-sm">Dispensary queue is clear!</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  No pending prescriptions match your search criteria.
                </p>
              </div>
            ) : (
              filteredQueue.map((rx) => {
                const isCompleted = rx.status === "COMPLETED";
                const isCancelled = rx.status === "CANCELLED";

                return (
                  <div
                    key={rx.id}
                    className="rounded-lg border border-border bg-background p-4 space-y-3 hover:border-primary transition-all shadow-2xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border pb-2.5">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-sm text-foreground">{rx.patient}</p>
                          <span className="text-xs text-muted-foreground">({rx.mrn})</span>
                          <span className="rounded-md bg-info-subtle px-2 py-0.5 text-xs font-mono font-bold text-info dark:text-info">
                            {rx.id}
                          </span>
                          {isCompleted ? (
                            <Badge className="bg-success-subtle text-success border-success text-xs">
                              Dispensed
                            </Badge>
                          ) : isCancelled ? (
                            <Badge variant="destructive" className="text-xs">
                              Cancelled
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-warning-subtle text-warning border-warning text-xs">
                              Awaiting Dispense
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Prescribed by <span className="font-medium text-foreground">{rx.doctor}</span> • Ordered at {rx.time}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Medication Bill</p>
                        <p className="text-sm font-semibold text-foreground">{rx.total}</p>
                      </div>
                    </div>

                    {/* Rx Medication Items */}
                    <div className="space-y-1.5">
                      {rx.items.map((item, idx) => (
                        <div
                          key={`${item.name}-${idx}`}
                          className="flex items-center justify-between text-xs rounded-lg bg-muted p-2.5 border border-border"
                        >
                          <div>
                            <p className="font-semibold text-foreground flex items-center gap-1.5">
                              <Pill className="size-3 text-primary" />
                              {item.name}
                            </p>
                            <p className="text-xs text-muted-foreground pl-4.5">{item.dosage}</p>
                          </div>
                          <div className="text-right">
                            <span className="rounded-md bg-success-subtle px-2 py-0.5 text-xs font-bold text-success dark:text-success border border-success">
                              Qty: {item.qty} units
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Action buttons */}
                    <div className="flex justify-end gap-2 pt-1 border-t border-border">
                      {!isCompleted && !isCancelled && (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-xs text-destructive hover:text-destructive hover:bg-destructive-subtle h-8"
                            onClick={() => {
                              setSelectedRx(rx);
                              setIsCancelDialogOpen(true);
                            }}
                          >
                            <X className="size-3.5 mr-1" />
                            Cancel / Query
                          </Button>

                          <Button
                            size="sm"
                            className="h-8 rounded-lg bg-primary text-primary-foreground font-semibold shadow-xs text-xs"
                            onClick={() => handleOpenDispenseModal(rx)}
                          >
                            <ShieldCheck className="size-3.5 mr-1.5" />
                            <span>Verify & Dispense</span>
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Stock Inventory Monitor */}
        <Card className="border-border bg-card lg:col-span-1">
          <CardHeader className="space-y-3 pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold text-foreground">Dispensary Stock Levels</CardTitle>
                <CardDescription className="text-xs">
                  Live inventory balance & reorder triggers
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="size-7"
                onClick={() => onSelectTab?.("inventory")}
                title="Go to full Inventory & Supply tab"
              >
                <ArrowRightLeft className="size-3.5 text-muted-foreground" />
              </Button>
            </div>

            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3 text-muted-foreground" />
              <Input
                placeholder="Filter stock..."
                value={searchStockQuery}
                onChange={(e) => setSearchStockQuery(e.target.value)}
                className="pl-7 h-7 text-xs bg-background"
              />
            </div>
          </CardHeader>

          <CardContent className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
            {isStockLoading ? (
              <div className="py-12 text-center text-xs text-muted-foreground">
                Loading stock...
              </div>
            ) : filteredStock.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                No medication stock found.
              </div>
            ) : (
              filteredStock.map((drug) => {
                const isCritical = drug.status === "CRITICAL_LOW";
                const isLow = drug.status === "LOW_STOCK";

                return (
                  <div
                    key={drug.name}
                    className="rounded-lg border border-border bg-background p-3 space-y-1.5 hover:border-primary transition-colors"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <p className="font-semibold text-xs text-foreground truncate max-w-[170px]" title={drug.name}>
                        {drug.name}
                      </p>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-xs font-semibold ${
                          isCritical
                            ? "bg-destructive-subtle text-destructive animate-pulse"
                            : isLow
                            ? "bg-warning-subtle text-warning"
                            : "bg-success-subtle text-success dark:text-success"
                        }`}
                      >
                        {drug.stock} In Stock
                      </span>
                    </div>

                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{drug.category}</span>
                      <span>Min: {drug.reorder}</span>
                    </div>

                    {(isCritical || isLow) && (
                      <div className="pt-1 border-t border-border flex justify-between items-center text-xs">
                        <span className="text-warning dark:text-warning font-bold">
                          {isCritical ? "Stock Depleted" : "Low Stock Alert"}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (drug.id) {
                              setRestockForm((prev) => ({
                                ...prev,
                                inventoryItemId: drug.id!,
                                reason: `Urgent reorder for ${drug.name}`,
                              }));
                              setIsRestockOpen(true);
                            } else {
                              onSelectTab?.("procurement");
                            }
                          }}
                          className="font-bold text-primary hover:underline cursor-pointer"
                        >
                          Quick Restock →
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* Verify & Dispense Modal */}
      <Dialog open={isDispenseDialogOpen} onOpenChange={setIsDispenseDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-success" />
              <span>Verify & Dispense Electronic Prescription</span>
            </DialogTitle>
            <DialogDescription>
              Confirm dosage calculations, allergy contraindications, and patient identity before final dispensing.
            </DialogDescription>
          </DialogHeader>

          {selectedRx && (
            <div className="space-y-4 py-2">
              <div className="rounded-lg bg-muted p-3 text-xs space-y-1.5 border border-border">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Patient:</span>
                  <span className="font-bold text-foreground">{selectedRx.patient} ({selectedRx.mrn})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Prescribing Physician:</span>
                  <span className="font-medium text-foreground">{selectedRx.doctor}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order Identifier:</span>
                  <span className="font-mono text-primary font-bold">{selectedRx.id}</span>
                </div>
              </div>

              <div>
                <Label className="text-xs font-bold text-foreground">Prescription Items to Dispense:</Label>
                <div className="mt-1.5 space-y-2">
                  {selectedRx.items.map((item, i) => (
                    <div key={i} className="p-2.5 rounded-lg border border-border bg-background text-xs flex justify-between items-center">
                      <div>
                        <p className="font-bold text-foreground">{item.name}</p>
                        <p className="text-muted-foreground text-xs">{item.dosage}</p>
                      </div>
                      <Badge variant="outline" className="text-xs font-bold">
                        Qty: {item.qty}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-warning-subtle border border-warning flex items-start gap-2.5">
                <ShieldAlert className="size-4 text-warning shrink-0 mt-0.5" />
                <label className="text-xs text-warning dark:text-warning cursor-pointer flex items-center gap-2 select-none">
                  <input
                    type="checkbox"
                    checked={confirmedSafety}
                    onChange={(e) => setConfirmedSafety(e.target.checked)}
                    className="rounded border-warning text-warning focus:ring-amber-500 size-4"
                  />
                  <span>
                    I confirm that I have reviewed patient allergy profiles and verified drug safety.
                  </span>
                </label>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDispenseDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-success-subtle hover:bg-success-subtle text-success font-semibold"
              onClick={handleConfirmDispense}
              disabled={dispenseMutation.isPending || !confirmedSafety}
            >
              {dispenseMutation.isPending ? "Dispensing..." : "Confirm & Dispense Medication"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Prescription Modal */}
      <Dialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <ShieldAlert className="size-5" />
              <span>Cancel / Reject Prescription</span>
            </DialogTitle>
            <DialogDescription>
              Provide the clinical or inventory reason for rejecting or cancelling this order.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <Label className="text-xs">Reason for Cancellation *</Label>
            <Textarea
              placeholder="e.g. Drug out of stock, dosage discrepancy with physician, patient allergic..."
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              rows={3}
              className="text-xs"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCancelDialogOpen(false)}
            >
              Back
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={cancelMutation.isPending}
              onClick={handleConfirmCancel}
            >
              {cancelMutation.isPending ? "Cancelling..." : "Reject Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Receive Stock / Restock Modal */}
      <Dialog open={isRestockOpen} onOpenChange={setIsRestockOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleRestockSubmit}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <PackagePlus className="size-5 text-primary" />
                <span>Receive Medication Stock</span>
              </DialogTitle>
              <DialogDescription>
                Record inventory intake into the main pharmacy dispensary.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3.5 py-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Medication SKU / Formulation *</Label>
                <Select
                  value={restockForm.inventoryItemId}
                  onValueChange={(val) => setRestockForm({ ...restockForm, inventoryItemId: val })}
                >
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder="Select medication item..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {stockInventory.map((item) => (
                      <SelectItem key={item.id ?? item.name} value={item.id ?? item.name}>
                        {item.name} ({item.stock} in stock)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Quantity Received *</Label>
                  <Input
                    type="number"
                    min={1}
                    value={restockForm.quantity}
                    onChange={(e) => setRestockForm({ ...restockForm, quantity: Number(e.target.value) })}
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Batch / Lot #</Label>
                  <Input
                    placeholder="e.g. LOT-2026-X"
                    value={restockForm.batchNumber}
                    onChange={(e) => setRestockForm({ ...restockForm, batchNumber: e.target.value })}
                    className="text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Intake Reason / Vendor Delivery Ref</Label>
                <Input
                  placeholder="e.g. PO-2026-004 Delivery from MedSupply"
                  value={restockForm.reason}
                  onChange={(e) => setRestockForm({ ...restockForm, reason: e.target.value })}
                  className="text-xs"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsRestockOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={restockMutation.isPending} className="bg-primary text-primary-foreground">
                {restockMutation.isPending ? "Recording Intake..." : "Receive Stock"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Direct OTC Dispense Modal */}
      <Dialog open={isOtcOpen} onOpenChange={setIsOtcOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleOtcSubmit}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ShoppingBag className="size-5 text-primary" />
                <span>Direct OTC / Outpatient Dispense</span>
              </DialogTitle>
              <DialogDescription>
                Dispense over-the-counter medicine directly to a walk-in patient or department.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3.5 py-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Medication Formulation *</Label>
                <Select
                  value={otcForm.inventoryItemId}
                  onValueChange={(val) => setOtcForm({ ...otcForm, inventoryItemId: val })}
                >
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder="Select item to dispense..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {stockInventory.map((item) => (
                      <SelectItem key={item.id ?? item.name} value={item.id ?? item.name}>
                        {item.name} ({item.stock} available)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Quantity to Dispense *</Label>
                <Input
                  type="number"
                  min={1}
                  value={otcForm.quantity}
                  onChange={(e) => setOtcForm({ ...otcForm, quantity: Number(e.target.value) })}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Notes / Outpatient Receipt Ref</Label>
                <Input
                  placeholder="e.g. Walk-in client, emergency department emergency tray"
                  value={otcForm.notes}
                  onChange={(e) => setOtcForm({ ...otcForm, notes: e.target.value })}
                  className="text-xs"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOtcOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={directDispenseMutation.isPending} className="bg-primary text-primary-foreground">
                {directDispenseMutation.isPending ? "Dispensing..." : "Dispense Item"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
