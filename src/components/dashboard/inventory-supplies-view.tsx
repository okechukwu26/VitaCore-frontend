"use client";

import { useState } from "react";
import {
  Boxes,
  Plus,
  Search,
  AlertTriangle,
  CheckCircle2,
  ArrowRightLeft,
  PackagePlus,
  Filter,
  ShoppingCart,
  RefreshCw,
  MapPin,
  Building2,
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
import { useInventoryQuery } from "@/hooks/query/operations";
import { useGetAllLocations } from "@/hooks/query/location";
import { useDebouncedValue } from "@/hooks/query/useDebounceSearch";
import { AppPagination } from "@/components/dashboard/_components/AppPagination";
import {
  useCreateInventoryItemMutation,
  useStockAdjustmentMutation,
  useCreatePurchaseOrderMutation,
} from "@/hooks/mutation/operations";
import {
  PharmacySupplyTabsNav,
  type PharmacySupplyTabKey,
} from "@/components/dashboard/_components/pharmacy/pharmacy-supply-nav";
import type { InventoryItem } from "@/lib/api/inventory";

interface InventorySuppliesViewProps {
  onSelectTab?: (tab: PharmacySupplyTabKey) => void;
}

export function InventorySuppliesView({ onSelectTab }: InventorySuppliesViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [selectedLocationId, setSelectedLocationId] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);
  const [isReorderOpen, setIsReorderOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  const debouncedSearch = useDebouncedValue(searchQuery, 350);

  const { data: locations = [] } = useGetAllLocations();

  const [itemForm, setItemForm] = useState({
    sku: "",
    name: "",
    category: "PHARMACEUTICALS",
    unit: "PACK",
    locationId: "",
    reorderLevel: 20,
    unitCost: 1000,
    unitPrice: 1500,
  });

  const [adjustForm, setAdjustForm] = useState({
    movementType: "ADJUSTMENT" as "DISPENSE" | "ADJUSTMENT" | "TRANSFER" | "WASTE",
    quantity: 10,
    reason: "",
  });

  const [reorderForm, setReorderForm] = useState({
    supplier: "",
    quantity: 50,
    unitPrice: 1000,
    expectedDelivery: "",
    notes: "",
    locationId: "",
  });

  const { data: items = [], isLoading, refetch } = useInventoryQuery({
    search: debouncedSearch || undefined,
    category: categoryFilter === "ALL" ? undefined : categoryFilter,
    locationId: selectedLocationId === "ALL" ? undefined : selectedLocationId,
    page: 1,
    limit: 100,
  });

  const createItemMutation = useCreateInventoryItemMutation();
  const adjustStockMutation = useStockAdjustmentMutation();
  const createPOMutation = useCreatePurchaseOrderMutation();

  const totalItemsCount = items.length;
  const paginatedItems = items.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const lowStockItems = items.filter((i) => i.quantityOnHand <= i.reorderLevel);

  function handleCreateItem(e: React.FormEvent) {
    e.preventDefault();
    if (!itemForm.name || !itemForm.sku) {
      toast.error("Please provide SKU and item name");
      return;
    }

    const targetLocationId = itemForm.locationId || (selectedLocationId !== "ALL" ? selectedLocationId : locations[0]?.id);

    createItemMutation.mutate(
      {
        ...itemForm,
        locationId: targetLocationId || undefined,
        quantityOnHand: 0, // Initial stock is 0; stock increases via procurement purchase receipts
        reorderLevel: Number(itemForm.reorderLevel),
        unitCost: Number(itemForm.unitCost),
        unitPrice: Number(itemForm.unitPrice),
      },
      {
        onSuccess: () => {
          setIsAddItemOpen(false);
          setItemForm({
            sku: "",
            name: "",
            category: "PHARMACEUTICALS",
            unit: "PACK",
            locationId: "",
            reorderLevel: 20,
            unitCost: 1000,
            unitPrice: 1500,
          });
          toast.success("SKU registered in catalog! To add stock, issue a Purchase Order in Procurement.");
        },
      }
    );
  }

  function handleAdjustStock(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedItem) return;

    if (adjustForm.quantity <= 0) {
      toast.error("Quantity must be greater than zero");
      return;
    }

    if (!adjustForm.reason.trim()) {
      toast.error("Please specify a reason or audit reference for this stock adjustment");
      return;
    }

    adjustStockMutation.mutate(
      {
        inventoryItemId: selectedItem.id,
        movementType: adjustForm.movementType,
        quantity: Number(adjustForm.quantity),
        reason: adjustForm.reason,
      },
      {
        onSuccess: () => {
          setIsAdjustOpen(false);
          setSelectedItem(null);
          setAdjustForm({ movementType: "ADJUSTMENT", quantity: 10, reason: "" });
        },
      }
    );
  }

  function handleOpenReorder(item: InventoryItem) {
    setSelectedItem(item);
    setReorderForm({
      supplier: "",
      quantity: Math.max(20, item.reorderLevel * 2),
      unitPrice: item.unitCost || 1000,
      expectedDelivery: "",
      notes: `Restock requisition for ${item.name} (${item.sku})`,
      locationId: item.locationId || (selectedLocationId !== "ALL" ? selectedLocationId : locations[0]?.id || ""),
    });
    setIsReorderOpen(true);
  }

  function handleCreateReorderPO(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedItem) return;
    if (!reorderForm.supplier.trim()) {
      toast.error("Please specify supplier/vendor name");
      return;
    }

    const qty = Number(reorderForm.quantity) || 1;
    const price = Number(reorderForm.unitPrice) || 0;
    const totalAmount = qty * price;
    const targetLoc = reorderForm.locationId || selectedItem.locationId || (selectedLocationId !== "ALL" ? selectedLocationId : locations[0]?.id);

    createPOMutation.mutate(
      {
        supplier: reorderForm.supplier,
        locationId: targetLoc || undefined,
        status: "PENDING_APPROVAL",
        category: selectedItem.category,
        expectedDelivery: reorderForm.expectedDelivery || undefined,
        notes: reorderForm.notes,
        totalAmount,
        items: [
          {
            inventoryItemId: selectedItem.id,
            description: selectedItem.name,
            category: selectedItem.category,
            unit: selectedItem.unit,
            quantity: qty,
            unitPrice: price,
            total: totalAmount,
          },
        ],
      },
      {
        onSuccess: () => {
          setIsReorderOpen(false);
          setSelectedItem(null);
          toast.success("Purchase Order requisition logged! Once approved, goods receipt will automatically update stock.");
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
      <PharmacySupplyTabsNav activeTab="inventory" onSelectTab={onSelectTab} />

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-warning bg-warning-subtle text-warning dark:text-warning">
              <Boxes className="size-3.5 mr-1" />
              Tab 2: Inventory & Supply Chain
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold flex items-center gap-1">
              <MapPin className="size-3 text-primary" />
              {activeLocationName}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl text-foreground">
            Inventory & Supply Catalog
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Per-location medical supplies, automated reorder thresholds, and strict procurement-driven stock incrementing.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            size="sm"
            variant="outline"
            className="rounded-lg border-border hover:bg-muted text-xs font-semibold"
            onClick={() => onSelectTab?.("procurement")}
          >
            <ShoppingCart className="size-3.5 mr-1.5 text-primary" />
            <span>Procurement & POs</span>
          </Button>

          <Button
            size="sm"
            onClick={() => {
              setItemForm({
                sku: "",
                name: "",
                category: "PHARMACEUTICALS",
                unit: "PACK",
                locationId: selectedLocationId !== "ALL" ? selectedLocationId : locations[0]?.id || "",
                reorderLevel: 20,
                unitCost: 1000,
                unitPrice: 1500,
              });
              setIsAddItemOpen(true);
            }}
            className="rounded-lg bg-primary text-primary-foreground font-semibold text-xs"
          >
            <Plus className="size-3.5 mr-1.5" />
            <span>Add Stock Item</span>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Stock SKUs</p>
              <p className="text-2xl font-semibold text-foreground mt-1">{items.length}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{activeLocationName}</p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
              <Boxes className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Low Stock Alerts</p>
              <p className="text-2xl font-semibold text-warning mt-1">{lowStockItems.length}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Triggers automated email notification</p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-warning-subtle text-warning">
              <AlertTriangle className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Adequate Stock</p>
              <p className="text-2xl font-semibold text-success mt-1">{items.length - lowStockItems.length}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Above reorder threshold</p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-success-subtle text-success">
              <CheckCircle2 className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Location Selector Toolbar */}
      <Card className="border-border bg-card shadow-xs">
        <CardContent className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by SKU or item name..."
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

            {/* Category Filter */}
            <div className="flex items-center gap-1.5">
              <Filter className="size-3.5 text-muted-foreground" />
              <Select
                value={categoryFilter}
                onValueChange={(val) => {
                  setCategoryFilter(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-[160px] bg-background h-9 text-xs">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Categories</SelectItem>
                  <SelectItem value="PHARMACEUTICALS">Pharmaceuticals</SelectItem>
                  <SelectItem value="CONSUMABLES">Consumables</SelectItem>
                  <SelectItem value="SURGICAL">Surgical</SelectItem>
                  <SelectItem value="LABORATORY">Laboratory</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Table */}
      <Card className="border-border bg-card shadow-xs">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold">Inventory Catalog</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              {totalItemsCount} item{totalItemsCount === 1 ? "" : "s"} catalogued for {activeLocationName}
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
              <thead className="border-b border-border bg-muted text-muted-foreground font-semibold">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Item Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">In Stock</th>
                  <th className="px-4 py-3">Reorder Level</th>
                  <th className="px-4 py-3">Unit Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {isLoading ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-muted-foreground">
                      Loading inventory catalog...
                    </td>
                  </tr>
                ) : paginatedItems.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-muted-foreground">
                      <Boxes className="mx-auto size-8 text-muted-foreground/40 mb-2" />
                      No inventory items found for this filter.
                    </td>
                  </tr>
                ) : (
                  paginatedItems.map((item) => {
                    const isLow = item.quantityOnHand <= item.reorderLevel;
                    const itemLocName =
                      locations.find((l) => l.id === item.locationId)?.name || "Central Store";

                    return (
                      <tr key={item.id} className="hover:bg-muted transition-colors">
                        <td className="px-4 py-3 font-mono font-bold text-foreground">{item.sku}</td>
                        <td className="px-4 py-3 font-semibold text-foreground">{item.name}</td>
                        <td className="px-4 py-3 text-muted-foreground">{item.category}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          <span className="inline-flex items-center gap-1 font-medium text-xs bg-muted/50 px-2 py-0.5 rounded-md">
                            <Building2 className="size-3 text-muted-foreground" />
                            {itemLocName}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold text-foreground">
                          {item.quantityOnHand} {item.unit}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground font-mono">{item.reorderLevel}</td>
                        <td className="px-4 py-3 font-mono">₦{item.unitPrice.toLocaleString()}</td>
                        <td className="px-4 py-3">
                          <Badge
                            variant="outline"
                            className={
                              item.quantityOnHand === 0
                                ? "bg-destructive-subtle text-destructive border-destructive font-semibold"
                                : isLow
                                ? "bg-warning-subtle text-warning border-warning font-semibold"
                                : "bg-success-subtle text-success border-success"
                            }
                          >
                            {item.quantityOnHand === 0 ? "Out of Stock" : isLow ? "Low Stock" : "In Stock"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Reorder Button */}
                            <Button
                              size="sm"
                              variant={isLow ? "default" : "outline"}
                              className={`h-7 px-2.5 text-xs gap-1 font-semibold ${
                                isLow
                                  ? "bg-warning-subtle hover:bg-warning-subtle text-warning"
                                  : "border-border hover:bg-muted text-foreground"
                              }`}
                              onClick={() => handleOpenReorder(item)}
                            >
                              <ShoppingCart className="size-3" />
                              Reorder
                            </Button>

                            {/* Audit / Waste Adjustment Button */}
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground"
                              onClick={() => {
                                setSelectedItem(item);
                                setIsAdjustOpen(true);
                              }}
                            >
                              <ArrowRightLeft className="size-3" />
                              Audit / Waste
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          {totalItemsCount > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-border text-xs text-muted-foreground">
              <span>
                Showing {Math.min((currentPage - 1) * pageSize + 1, totalItemsCount)} to{" "}
                {Math.min(currentPage * pageSize, totalItemsCount)} of {totalItemsCount} items
              </span>
              <AppPagination
                page={currentPage}
                limit={pageSize}
                total={totalItemsCount}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Item Modal */}
      <Dialog open={isAddItemOpen} onOpenChange={setIsAddItemOpen}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={handleCreateItem}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <PackagePlus className="size-5 text-primary" />
                Add Inventory SKU
              </DialogTitle>
              <DialogDescription>
                Register a new pharmaceutical SKU into hospital inventory. Stock increases only through purchase receipts.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-3">
              {/* Notice banner */}
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-accent border border-primary text-xs text-primary">
                <Info className="size-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Strict Inventory Rule:</strong> Direct manual stock increments are disabled. Initial stock count is <strong>0</strong>. Stock is added automatically when Purchase Orders are received in Procurement.
                </span>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Facility Location *</Label>
                <Select
                  value={itemForm.locationId || (selectedLocationId !== "ALL" ? selectedLocationId : locations[0]?.id || "")}
                  onValueChange={(val) => setItemForm({ ...itemForm, locationId: val })}
                >
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder="Select location" />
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

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">SKU / Barcode *</Label>
                  <Input
                    placeholder="e.g. MED-PAR-500"
                    value={itemForm.sku}
                    onChange={(e) => setItemForm({ ...itemForm, sku: e.target.value })}
                    className="text-xs font-mono"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Category</Label>
                  <Select
                    value={itemForm.category}
                    onValueChange={(val) => setItemForm({ ...itemForm, category: val })}
                  >
                    <SelectTrigger className="text-xs">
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
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Item Name *</Label>
                  <Input
                    placeholder="e.g. Paracetamol 500mg Tablets"
                    value={itemForm.name}
                    onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                    className="text-xs"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Unit of Measure</Label>
                  <Input
                    placeholder="PACK, VIAL, BOX"
                    value={itemForm.unit}
                    onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })}
                    className="text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Initial Stock</Label>
                  <Input
                    type="number"
                    value={0}
                    disabled
                    className="text-xs bg-muted text-muted-foreground font-mono cursor-not-allowed"
                  />
                  <p className="text-xs text-muted-foreground">Increases upon PO receipt</p>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Reorder Level Threshold *</Label>
                  <Input
                    type="number"
                    min={0}
                    value={itemForm.reorderLevel}
                    onChange={(e) => setItemForm({ ...itemForm, reorderLevel: Number(e.target.value) })}
                    className="text-xs font-mono"
                    required
                  />
                  <p className="text-xs text-muted-foreground">Triggers automatic email alert</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Unit Cost (₦)</Label>
                  <Input
                    type="number"
                    value={itemForm.unitCost}
                    onChange={(e) => setItemForm({ ...itemForm, unitCost: Number(e.target.value) })}
                    className="text-xs font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Unit Selling Price (₦)</Label>
                  <Input
                    type="number"
                    value={itemForm.unitPrice}
                    onChange={(e) => setItemForm({ ...itemForm, unitPrice: Number(e.target.value) })}
                    className="text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddItemOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createItemMutation.isPending} className="bg-primary text-primary-foreground font-semibold">
                {createItemMutation.isPending ? "Saving SKU..." : "Save SKU to Catalog"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Reorder / Procure Modal */}
      <Dialog open={isReorderOpen} onOpenChange={setIsReorderOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleCreateReorderPO}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ShoppingCart className="size-5 text-warning" />
                Reorder Item: {selectedItem?.name}
              </DialogTitle>
              <DialogDescription>
                Log a procurement requisition for this item. Once approved, receiving goods increments the inventory count.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-3 text-xs">
              <div className="p-3 rounded-lg bg-muted border border-border grid grid-cols-2 gap-2">
                <div>
                  <span className="text-muted-foreground">SKU / Code:</span>
                  <p className="font-mono font-bold text-foreground">{selectedItem?.sku}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Current Stock:</span>
                  <p className="font-bold text-foreground">
                    {selectedItem?.quantityOnHand} {selectedItem?.unit}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Reorder Level:</span>
                  <p className="font-mono text-warning font-bold">{selectedItem?.reorderLevel} {selectedItem?.unit}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Target Location:</span>
                  <p className="font-semibold text-foreground">
                    {locations.find((l) => l.id === reorderForm.locationId)?.name || "Central Store"}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Vendor / Supplier *</Label>
                <Input
                  placeholder="e.g. MedSupply Global Ltd"
                  value={reorderForm.supplier}
                  onChange={(e) => setReorderForm({ ...reorderForm, supplier: e.target.value })}
                  className="text-xs"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Destination Facility Location *</Label>
                <Select
                  value={reorderForm.locationId || locations[0]?.id || ""}
                  onValueChange={(val) => setReorderForm({ ...reorderForm, locationId: val })}
                >
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder="Select location" />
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

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Reorder Quantity ({selectedItem?.unit || "units"}) *</Label>
                  <Input
                    type="number"
                    min={1}
                    value={reorderForm.quantity}
                    onChange={(e) => setReorderForm({ ...reorderForm, quantity: Number(e.target.value) })}
                    className="text-xs font-mono"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Agreed Unit Cost (₦)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={reorderForm.unitPrice}
                    onChange={(e) => setReorderForm({ ...reorderForm, unitPrice: Number(e.target.value) })}
                    className="text-xs font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Expected Delivery</Label>
                  <Input
                    type="date"
                    value={reorderForm.expectedDelivery}
                    onChange={(e) => setReorderForm({ ...reorderForm, expectedDelivery: e.target.value })}
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Estimated Cost</Label>
                  <div className="h-9 flex items-center px-3 rounded-md bg-muted/50 border border-border font-mono font-bold text-foreground">
                    ₦{((Number(reorderForm.quantity) || 0) * (Number(reorderForm.unitPrice) || 0)).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsReorderOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createPOMutation.isPending} className="bg-warning-subtle hover:bg-warning-subtle text-warning font-semibold">
                {createPOMutation.isPending ? "Logging Requisition..." : "Submit PO Requisition"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Stock Adjustment Modal (Audit & Loss only, INTAKE is disabled) */}
      <Dialog open={isAdjustOpen} onOpenChange={setIsAdjustOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleAdjustStock}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ArrowRightLeft className="size-5 text-primary" />
                Audit & Loss Adjustment: {selectedItem?.name}
              </DialogTitle>
              <DialogDescription>
                Record physical audit discrepancy, bedside consumption, or write-off for this stock item.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-3">
              <div className="p-2.5 rounded-lg bg-warning-subtle border border-warning text-xs text-warning dark:text-warning">
                <strong>Notice:</strong> Direct stock increases (intake) are restricted to Procurement purchase receipts. Use this modal solely for audit variance adjustments or write-offs.
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Movement Reason / Type *</Label>
                <Select
                  value={adjustForm.movementType}
                  onValueChange={(val: any) => setAdjustForm({ ...adjustForm, movementType: val })}
                >
                  <SelectTrigger className="text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADJUSTMENT">Physical Audit Adjustment (+/-)</SelectItem>
                    <SelectItem value="DISPENSE">Manual Ward Dispense / Clinical Usage (-)</SelectItem>
                    <SelectItem value="WASTE">Damaged / Expired Write-off (-)</SelectItem>
                    <SelectItem value="TRANSFER">Internal Department Transfer (-)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Quantity ({selectedItem?.unit || "units"}) *</Label>
                <Input
                  type="number"
                  min={1}
                  value={adjustForm.quantity}
                  onChange={(e) => setAdjustForm({ ...adjustForm, quantity: Number(e.target.value) })}
                  className="text-xs font-mono"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Audit Reference / Reason *</Label>
                <Input
                  placeholder="e.g. Monthly warehouse count discrepancy, damaged bottle"
                  value={adjustForm.reason}
                  onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })}
                  className="text-xs"
                  required
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAdjustOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={adjustStockMutation.isPending} className="bg-primary text-primary-foreground font-semibold">
                {adjustStockMutation.isPending ? "Recording..." : "Save Audit Adjustment"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
