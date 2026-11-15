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
  PackageCheck,
  XCircle,
  Eye,
  Filter,
  Trash2,
  RefreshCw,
  MapPin,
  Sparkles,
  Boxes,
  Info,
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
import { usePurchaseOrdersQuery, useInventoryQuery } from "@/hooks/query/operations";
import { useGetAllLocations } from "@/hooks/query/location";
import { useDebouncedValue } from "@/hooks/query/useDebounceSearch";
import { AppPagination } from "@/components/dashboard/_components/AppPagination";
import {
  useCreatePurchaseOrderMutation,
  useUpdatePOStatusMutation,
} from "@/hooks/mutation/operations";
import {
  PharmacySupplyTabsNav,
  type PharmacySupplyTabKey,
} from "@/components/dashboard/_components/pharmacy/pharmacy-supply-nav";
import type { PurchaseOrder } from "@/lib/api/procurement";

interface ProcurementViewProps {
  onSelectTab?: (tab: PharmacySupplyTabKey) => void;
}

interface FormLineItem {
  isCatalogItem: boolean;
  inventoryItemId?: string;
  description: string;
  category: string;
  unit: string;
  quantity: number;
  unitPrice: number;
}

export function ProcurementView({ onSelectTab }: ProcurementViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedLocationId, setSelectedLocationId] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const debouncedSearch = useDebouncedValue(searchQuery, 350);

  const { data: locations = [] } = useGetAllLocations();

  // Line items state for new PO
  const [form, setForm] = useState({
    supplier: "",
    locationId: "",
    expectedDelivery: "",
    notes: "",
  });

  const [poItems, setPoItems] = useState<FormLineItem[]>([
    {
      isCatalogItem: false,
      inventoryItemId: undefined,
      description: "",
      category: "PHARMACEUTICALS",
      unit: "PACK",
      quantity: 10,
      unitPrice: 5000,
    },
  ]);

  const { data: orders = [], isLoading, refetch } = usePurchaseOrdersQuery({
    search: debouncedSearch || undefined,
    status: statusFilter === "ALL" ? undefined : statusFilter,
    locationId: selectedLocationId === "ALL" ? undefined : selectedLocationId,
  });

  // Fetch catalog items for the location selected in the create form
  const { data: locationCatalog = [] } = useInventoryQuery({
    locationId: form.locationId || (selectedLocationId !== "ALL" ? selectedLocationId : undefined),
    limit: 150,
  });

  const createMutation = useCreatePurchaseOrderMutation();
  const updateStatusMutation = useUpdatePOStatusMutation();

  const totalOrdersCount = orders.length;
  const paginatedOrders = orders.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // KPI Calculations
  const pendingCount = orders.filter((o) => o.status === "PENDING_APPROVAL" || o.status === "DRAFT").length;
  const approvedCount = orders.filter((o) => o.status === "APPROVED").length;
  const receivedCount = orders.filter((o) => o.status === "RECEIVED").length;
  const totalSpend = orders.reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);

  function handleAddLineItem() {
    setPoItems([
      ...poItems,
      {
        isCatalogItem: false,
        inventoryItemId: undefined,
        description: "",
        category: "PHARMACEUTICALS",
        unit: "PACK",
        quantity: 10,
        unitPrice: 1000,
      },
    ]);
  }

  function handleRemoveLineItem(index: number) {
    if (poItems.length <= 1) return;
    setPoItems(poItems.filter((_, i) => i !== index));
  }

  function handleLineItemChange(index: number, field: keyof FormLineItem, value: any) {
    const updated = [...poItems];
    (updated[index] as any)[field] = value;
    setPoItems(updated);
  }

  function handleSelectCatalogItem(index: number, itemId: string) {
    const found = locationCatalog.find((it) => it.id === itemId);
    if (!found) return;

    const updated = [...poItems];
    updated[index] = {
      ...updated[index],
      isCatalogItem: true,
      inventoryItemId: found.id,
      description: found.name,
      category: found.category,
      unit: found.unit,
      unitPrice: found.unitCost || 1000,
    };
    setPoItems(updated);
  }

  const computedTotal = poItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    0
  );

  function handleCreatePO(e: React.FormEvent) {
    e.preventDefault();
    if (!form.supplier.trim()) {
      toast.error("Please specify vendor/supplier name");
      return;
    }

    const validItems = poItems.filter((it) => it.description.trim().length > 0);
    if (validItems.length === 0) {
      toast.error("Please add at least one item description or select an inventory item");
      return;
    }

    const targetLocationId = form.locationId || (selectedLocationId !== "ALL" ? selectedLocationId : locations[0]?.id);

    createMutation.mutate(
      {
        supplier: form.supplier,
        locationId: targetLocationId || undefined,
        status: "PENDING_APPROVAL", // Always starts as pending approval
        expectedDelivery: form.expectedDelivery || undefined,
        notes: form.notes,
        totalAmount: computedTotal,
        items: validItems.map((item) => ({
          inventoryItemId: item.inventoryItemId || undefined,
          description: item.description,
          category: item.category,
          unit: item.unit,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
          total: Number(item.quantity) * Number(item.unitPrice),
        })),
      },
      {
        onSuccess: () => {
          setIsCreateOpen(false);
          setForm({
            supplier: "",
            locationId: "",
            expectedDelivery: "",
            notes: "",
          });
          setPoItems([
            {
              isCatalogItem: false,
              inventoryItemId: undefined,
              description: "",
              category: "PHARMACEUTICALS",
              unit: "PACK",
              quantity: 10,
              unitPrice: 5000,
            },
          ]);
          toast.success("Purchase Order logged! Awaiting administrative approval.");
        },
      }
    );
  }

  function handleUpdateStatus(po: PurchaseOrder, newStatus: string) {
    updateStatusMutation.mutate(
      { id: po.id, status: newStatus },
      {
        onSuccess: () => {
          if (newStatus === "RECEIVED") {
            toast.success("Goods received! Stock counts automatically updated in inventory catalog.");
          } else if (newStatus === "APPROVED") {
            toast.success("Purchase order approved! Ready to receive goods into inventory.");
          }

          if (selectedPO?.id === po.id) {
            setSelectedPO({ ...selectedPO, status: newStatus as any });
          }
        },
      }
    );
  }

  const activeLocationName =
    selectedLocationId === "ALL"
      ? "All Facility Locations"
      : locations.find((l) => l.id === selectedLocationId)?.name || "Central Hospital Store";

  return (
    <div className="space-y-6 pb-12">
      {/* 4-Tab Unified Navigation Switcher */}
      <PharmacySupplyTabsNav activeTab="procurement" onSelectTab={onSelectTab} />

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/40 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-info bg-info-subtle text-info dark:text-info">
              <ShoppingCart className="size-3.5 mr-1" />
              Tab 3: Procurement & Purchase Orders
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold flex items-center gap-1">
              <MapPin className="size-3 text-info" />
              {activeLocationName}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl text-foreground">
            Procurement & Purchase Orders
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Enforce approval workflows before stock intake. Receiving approved POs automatically increments existing inventory counts or registers new SKUs.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => {
            setForm({
              supplier: "",
              locationId: selectedLocationId !== "ALL" ? selectedLocationId : locations[0]?.id || "",
              expectedDelivery: "",
              notes: "",
            });
            setIsCreateOpen(true);
          }}
          className="rounded-lg bg-primary text-white font-semibold text-xs"
        >
          <Plus className="size-3.5 mr-1.5" />
          <span>Create Purchase Order</span>
        </Button>
      </div>

      {/* 4 Procurement Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Total Committed Value",
            value: `₦${totalSpend.toLocaleString()}`,
            sub: activeLocationName,
            icon: DollarSign,
            color: "from-sky-500/20 to-blue-500/10 text-info dark:text-info",
          },
          {
            title: "Pending Approval",
            value: `${pendingCount} Requisitions`,
            sub: "Requires sanction before intake",
            icon: Clock,
            color: "from-amber-500/20 to-orange-500/10 text-warning dark:text-warning",
          },
          {
            title: "Approved • Ready to Receive",
            value: `${approvedCount} Active POs`,
            sub: "Receiving updates inventory count",
            icon: ShoppingCart,
            color: "from-violet-500/20 to-purple-500/10 text-info dark:text-info",
          },
          {
            title: "Goods Received & Stocked",
            value: `${receivedCount} Completed`,
            sub: "Stock confirmed into catalog",
            icon: PackageCheck,
            color: "from-emerald-500/20 to-teal-500/10 text-success dark:text-success",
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

      {/* Filter and Location Selector Toolbar */}
      <Card className="border-border bg-card shadow-xs">
        <CardContent className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by PO number, supplier, or item description..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-9 bg-background h-9 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Location Selector */}
            <div className="flex items-center gap-1.5 bg-background border border-border rounded-lg px-2.5 py-1">
              <MapPin className="size-3.5 text-muted-foreground" />
              <span className="text-xs font-semibold text-muted-foreground">Location:</span>
              <Select
                value={selectedLocationId}
                onValueChange={(val) => {
                  setSelectedLocationId(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-[170px] border-0 h-7 text-xs bg-transparent p-0 focus:ring-0">
                  <SelectValue placeholder="All Locations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Facility Locations</SelectItem>
                  {locations.map((loc) => (
                    <SelectItem key={loc.id} value={loc.id}>
                      {loc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1.5">
              <Filter className="size-3.5 text-muted-foreground" />
              <Select
                value={statusFilter}
                onValueChange={(val) => {
                  setStatusFilter(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-[180px] bg-background h-9 text-xs">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All PO Statuses</SelectItem>
                  <SelectItem value="PENDING_APPROVAL">Pending Approval</SelectItem>
                  <SelectItem value="APPROVED">Approved / In Transit</SelectItem>
                  <SelectItem value="RECEIVED">Goods Received & Stocked</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card className="border-border bg-card shadow-xs">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold">Purchase Order Registry</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              {totalOrdersCount} purchase order{totalOrdersCount === 1 ? "" : "s"} logged for {activeLocationName}
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={() => refetch()} className="h-8 text-xs gap-1">
            <RefreshCw className="size-3.5" />
            Refresh
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                <tr>
                  <th className="px-4 py-3">PO Number</th>
                  <th className="px-4 py-3">Vendor / Supplier</th>
                  <th className="px-4 py-3">Target Location</th>
                  <th className="px-4 py-3">Order Date</th>
                  <th className="px-4 py-3">Total Amount</th>
                  <th className="px-4 py-3">Workflow Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-muted-foreground">
                      Loading purchase orders...
                    </td>
                  </tr>
                ) : paginatedOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-muted-foreground">
                      <ShoppingCart className="mx-auto size-8 text-muted-foreground/40 mb-2" />
                      No purchase orders match your filter.
                    </td>
                  </tr>
                ) : (
                  paginatedOrders.map((po) => {
                    const isPending = po.status === "PENDING_APPROVAL" || po.status === "DRAFT";
                    const isApproved = po.status === "APPROVED";
                    const isReceived = po.status === "RECEIVED";
                    const poLocName =
                      po.locationName ||
                      locations.find((l) => l.id === po.locationId)?.name ||
                      "Central Store";

                    return (
                      <tr key={po.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 font-mono font-bold text-foreground">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPO(po);
                              setIsDetailsOpen(true);
                            }}
                            className="hover:underline text-primary cursor-pointer"
                          >
                            {po.id}
                          </button>
                        </td>
                        <td className="px-4 py-3 font-semibold text-foreground">{po.supplier}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          <span className="inline-flex items-center gap-1 font-medium text-xs bg-muted/50 px-2 py-0.5 rounded-md">
                            <Building2 className="size-3 text-muted-foreground" />
                            {poLocName}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground font-mono">
                          {new Date(po.orderDate).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-foreground">
                          ₦{po.totalAmount.toLocaleString()}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant="outline"
                            className={
                              isApproved
                                ? "bg-info-subtle text-info border-violet-500/30 font-semibold"
                                : isReceived
                                ? "bg-success-subtle text-success border-success font-semibold"
                                : po.status === "CANCELLED"
                                ? "bg-destructive-subtle text-destructive border-destructive"
                                : "bg-warning-subtle text-warning border-warning font-semibold"
                            }
                          >
                            {po.status === "PENDING_APPROVAL"
                              ? "Awaiting Approval"
                              : po.status === "APPROVED"
                              ? "Approved • Ready to Receive"
                              : po.status === "RECEIVED"
                              ? "Received • Stock Updated"
                              : po.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 px-2 text-xs gap-1"
                              onClick={() => {
                                setSelectedPO(po);
                                setIsDetailsOpen(true);
                              }}
                            >
                              <Eye className="size-3" />
                              View
                            </Button>

                            {/* Approval actions */}
                            {isPending && (
                              <>
                                <Button
                                  size="sm"
                                  className="h-7 px-2.5 text-xs gap-1 bg-success-subtle hover:bg-success-subtle text-white font-semibold"
                                  disabled={updateStatusMutation.isPending}
                                  onClick={() => handleUpdateStatus(po, "APPROVED")}
                                >
                                  <CheckCircle2 className="size-3" />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 px-2 text-xs text-destructive hover:bg-destructive/10"
                                  disabled={updateStatusMutation.isPending}
                                  onClick={() => handleUpdateStatus(po, "CANCELLED")}
                                >
                                  <XCircle className="size-3" />
                                </Button>
                              </>
                            )}

                            {/* Goods Receipt action (Strictly after Approval) */}
                            {isApproved && (
                              <Button
                                size="sm"
                                className="h-7 px-2.5 text-xs gap-1 bg-info-subtle hover:bg-info-subtle text-white font-semibold shadow-xs"
                                disabled={updateStatusMutation.isPending}
                                onClick={() => handleUpdateStatus(po, "RECEIVED")}
                              >
                                <PackageCheck className="size-3" />
                                Log Purchase & Receive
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
          {totalOrdersCount > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-border/40 text-xs text-muted-foreground">
              <span>
                Showing {Math.min((currentPage - 1) * pageSize + 1, totalOrdersCount)} to{" "}
                {Math.min(currentPage * pageSize, totalOrdersCount)} of {totalOrdersCount} orders
              </span>
              <AppPagination
                page={currentPage}
                limit={pageSize}
                total={totalOrdersCount}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* PO Details Modal */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="size-5 text-primary" />
              Purchase Order Breakdown: {selectedPO?.id}
            </DialogTitle>
            <DialogDescription>
              Supplier contract, destination location, and line items catalog status.
            </DialogDescription>
          </DialogHeader>

          {selectedPO && (
            <div className="space-y-4 py-2 text-xs">
              <div className="grid grid-cols-2 gap-2 bg-muted/40 p-3 rounded-lg border border-border/40">
                <div>
                  <span className="text-muted-foreground">Supplier / Vendor:</span>
                  <p className="font-bold text-foreground">{selectedPO.supplier}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Destination Facility:</span>
                  <p className="font-bold text-foreground">
                    {selectedPO.locationName ||
                      locations.find((l) => l.id === selectedPO.locationId)?.name ||
                      "Central Store"}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Status:</span>
                  <p className="font-bold text-foreground">{selectedPO.status.replace("_", " ")}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Order Date:</span>
                  <p className="font-mono text-foreground">{new Date(selectedPO.orderDate).toLocaleDateString()}</p>
                </div>
              </div>

              <div>
                <Label className="font-bold text-foreground">Line Items & Stock Impact:</Label>
                <div className="mt-1.5 space-y-2 max-h-52 overflow-y-auto pr-1">
                  {(selectedPO.items || selectedPO.lineItems || [
                    {
                      description: "Pharmaceutical & Clinical Supplies",
                      quantity: selectedPO.itemCount || 1,
                      unitPrice: selectedPO.totalAmount,
                      total: selectedPO.totalAmount,
                    },
                  ]).map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center p-2.5 rounded-lg bg-background border border-border/50">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="font-semibold text-foreground">{item.description}</p>
                          {item.inventoryItemId ? (
                            <Badge variant="outline" className="text-xs bg-accent text-primary border-primary">
                              <Boxes className="size-2.5 mr-0.5" />
                              Existing SKU
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs bg-success-subtle text-success border-success">
                              <Sparkles className="size-2.5 mr-0.5" />
                              New Catalog Item
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {item.quantity} units @ ₦{item.unitPrice?.toLocaleString()}
                        </p>
                      </div>
                      <span className="font-mono font-bold text-foreground">
                        ₦{(item.total || item.quantity * item.unitPrice)?.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {selectedPO.notes && (
                <div className="p-2.5 rounded-lg bg-muted/30 border border-border/40">
                  <span className="text-muted-foreground font-semibold">Delivery & Terms:</span>
                  <p className="text-foreground mt-0.5">{selectedPO.notes}</p>
                </div>
              )}

              <div className="flex justify-between items-center border-t border-border/50 pt-2 text-sm font-bold">
                <span>Grand Total:</span>
                <span className="text-base text-primary font-mono">
                  ₦{selectedPO.totalAmount.toLocaleString()}
                </span>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsDetailsOpen(false)}>
              Close
            </Button>
            {selectedPO?.status === "PENDING_APPROVAL" && (
              <Button
                type="button"
                className="bg-success-subtle hover:bg-success-subtle text-white font-semibold"
                onClick={() => {
                  handleUpdateStatus(selectedPO, "APPROVED");
                  setIsDetailsOpen(false);
                }}
              >
                Approve Requisition
              </Button>
            )}
            {selectedPO?.status === "APPROVED" && (
              <Button
                type="button"
                className="bg-info-subtle hover:bg-info-subtle text-white font-semibold"
                onClick={() => {
                  handleUpdateStatus(selectedPO, "RECEIVED");
                  setIsDetailsOpen(false);
                }}
              >
                Log Purchase & Receive Stock
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Modal */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <form onSubmit={handleCreatePO}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ShoppingCart className="size-5 text-primary" />
                Create Purchase Order Requisition
              </DialogTitle>
              <DialogDescription>
                Purchase existing catalog SKUs to increment stock counts, or purchase new items to auto-create them in inventory.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-3">
              {/* Notice Banner */}
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-info-subtle border border-info text-xs text-info dark:text-info">
                <Info className="size-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Workflow Enforcement:</strong> New orders start as <strong>Pending Approval</strong>. Once approved, the goods receipt action will automatically update inventory stock for the selected location.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Vendor / Supplier *</Label>
                  <Input
                    placeholder="e.g. MedSupply Global Ltd"
                    value={form.supplier}
                    onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                    className="text-xs"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Destination Facility Location *</Label>
                  <Select
                    value={form.locationId || (selectedLocationId !== "ALL" ? selectedLocationId : locations[0]?.id || "")}
                    onValueChange={(val) => setForm({ ...form, locationId: val })}
                  >
                    <SelectTrigger className="text-xs">
                      <SelectValue placeholder="Select facility location" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map((loc) => (
                        <SelectItem key={loc.id} value={loc.id}>
                          {loc.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Expected Delivery Date</Label>
                  <Input
                    type="date"
                    value={form.expectedDelivery}
                    onChange={(e) => setForm({ ...form, expectedDelivery: e.target.value })}
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Notes / Quotation Ref</Label>
                  <Input
                    placeholder="e.g. Standard delivery, quotation #Q-882"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="text-xs"
                  />
                </div>
              </div>

              {/* Line items list with Existing vs New Item Toggle */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold text-foreground">Purchase Order Line Items</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleAddLineItem}
                    className="h-7 text-xs text-primary gap-1"
                  >
                    <Plus className="size-3" />
                    Add Item Line
                  </Button>
                </div>

                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {poItems.map((item, index) => (
                    <div
                      key={index}
                      className="p-3 rounded-lg bg-muted/30 border border-border/50 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        {/* Toggle Mode: Existing vs New */}
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant={item.isCatalogItem ? "secondary" : "ghost"}
                            className="h-6 px-2 text-xs font-semibold"
                            onClick={() => handleLineItemChange(index, "isCatalogItem", true)}
                          >
                            <Boxes className="size-3 mr-1" />
                            Existing SKU
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant={!item.isCatalogItem ? "secondary" : "ghost"}
                            className="h-6 px-2 text-xs font-semibold"
                            onClick={() => {
                              handleLineItemChange(index, "isCatalogItem", false);
                              handleLineItemChange(index, "inventoryItemId", undefined);
                            }}
                          >
                            <Sparkles className="size-3 mr-1" />
                            New Item
                          </Button>
                        </div>

                        {poItems.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-6 text-muted-foreground hover:text-destructive"
                            onClick={() => handleRemoveLineItem(index)}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        )}
                      </div>

                      {item.isCatalogItem ? (
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">Select Catalog Item:</Label>
                          <Select
                            value={item.inventoryItemId || ""}
                            onValueChange={(val) => handleSelectCatalogItem(index, val)}
                          >
                            <SelectTrigger className="h-8 text-xs bg-background">
                              <SelectValue placeholder="Choose SKU from catalog..." />
                            </SelectTrigger>
                            <SelectContent>
                              {locationCatalog.map((cat) => (
                                <SelectItem key={cat.id} value={cat.id}>
                                  [{cat.sku}] {cat.name} (In Stock: {cat.quantityOnHand} {cat.unit}) - ₦{cat.unitCost.toLocaleString()}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <p className="text-xs text-primary">
                            Receiving this order will automatically increment stock count for this SKU.
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-12 gap-2">
                          <div className="col-span-6">
                            <Input
                              placeholder="New item name / formulation..."
                              value={item.description}
                              onChange={(e) => handleLineItemChange(index, "description", e.target.value)}
                              className="h-8 text-xs bg-background"
                              required
                            />
                          </div>
                          <div className="col-span-3">
                            <Select
                              value={item.category}
                              onValueChange={(val) => handleLineItemChange(index, "category", val)}
                            >
                              <SelectTrigger className="h-8 text-xs bg-background">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="PHARMACEUTICALS">Pharmaceuticals</SelectItem>
                                <SelectItem value="CONSUMABLES">Consumables</SelectItem>
                                <SelectItem value="SURGICAL">Surgical</SelectItem>
                                <SelectItem value="LABORATORY">Laboratory</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="col-span-3">
                            <Input
                              placeholder="Unit (PACK, BOX)"
                              value={item.unit}
                              onChange={(e) => handleLineItemChange(index, "unit", e.target.value)}
                              className="h-8 text-xs bg-background"
                            />
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-12 gap-2 items-center pt-1 border-t border-border/30">
                        <div className="col-span-4 flex items-center gap-1.5">
                          <span className="text-xs text-muted-foreground">Qty:</span>
                          <Input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) => handleLineItemChange(index, "quantity", Number(e.target.value))}
                            className="h-8 text-xs font-mono bg-background"
                            required
                          />
                        </div>
                        <div className="col-span-5 flex items-center gap-1.5">
                          <span className="text-xs text-muted-foreground">Unit ₦:</span>
                          <Input
                            type="number"
                            min={0}
                            value={item.unitPrice}
                            onChange={(e) => handleLineItemChange(index, "unitPrice", Number(e.target.value))}
                            className="h-8 text-xs font-mono bg-background"
                            required
                          />
                        </div>
                        <div className="col-span-3 text-right">
                          <span className="text-xs font-mono font-bold text-foreground">
                            ₦{((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0)).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center text-xs font-semibold px-1 pt-2 border-t border-border/50">
                  <span className="text-muted-foreground">Estimated Requisition Spend:</span>
                  <span className="font-mono text-primary font-semibold text-sm">
                    ₦{computedTotal.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending} className="bg-primary text-white font-semibold">
                {createMutation.isPending ? "Submitting..." : "Submit PO for Approval"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
