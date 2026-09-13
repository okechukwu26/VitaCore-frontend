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
import {
  useCreateInventoryItemMutation,
  useStockAdjustmentMutation,
} from "@/hooks/mutation/operations";
import type { InventoryItem } from "@/lib/api/inventory";

export function InventorySuppliesView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  const [itemForm, setItemForm] = useState({
    sku: "",
    name: "",
    category: "PHARMACEUTICALS",
    unit: "PACK",
    quantityOnHand: 100,
    reorderLevel: 20,
    unitCost: 1000,
    unitPrice: 1500,
  });

  const [adjustForm, setAdjustForm] = useState({
    movementType: "INTAKE" as const,
    quantity: 10,
    reason: "",
  });

  const { data: items = [], isLoading } = useInventoryQuery();
  const createItemMutation = useCreateInventoryItemMutation();
  const adjustStockMutation = useStockAdjustmentMutation();

  const filteredItems = items.filter((item) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = item.name.toLowerCase().includes(q) || item.sku.toLowerCase().includes(q);
    const matchesCategory = categoryFilter === "ALL" || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const lowStockItems = items.filter((i) => i.quantityOnHand <= i.reorderLevel);

  function handleCreateItem(e: React.FormEvent) {
    e.preventDefault();
    if (!itemForm.name || !itemForm.sku) {
      toast.error("Please provide SKU and item name");
      return;
    }

    createItemMutation.mutate(
      {
        ...itemForm,
        quantityOnHand: Number(itemForm.quantityOnHand),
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
            quantityOnHand: 100,
            reorderLevel: 20,
            unitCost: 1000,
            unitPrice: 1500,
          });
        },
      }
    );
  }

  function handleAdjustStock(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedItem) return;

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
          setAdjustForm({ movementType: "INTAKE", quantity: 10, reason: "" });
        },
      }
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Boxes className="size-6 text-primary" />
            Inventory & Supplies
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage pharmaceutical stock, clinical consumables, reorder thresholds, and warehouse movements.
          </p>
        </div>

        <Button
          onClick={() => setIsAddItemOpen(true)}
          className="gap-2 bg-gradient-to-r from-primary to-sky-600 text-white shadow-md shadow-primary/20"
        >
          <Plus className="size-4" />
          Add Item
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Stock SKUs</p>
              <p className="text-2xl font-extrabold text-foreground mt-1">{items.length}</p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Boxes className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Low Stock Alerts</p>
              <p className="text-2xl font-extrabold text-amber-600 mt-1">{lowStockItems.length}</p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
              <AlertTriangle className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Adequate Stock</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1">{items.length - lowStockItems.length}</p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <CheckCircle2 className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <Card className="glass-card border-border/60 bg-card/60">
        <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by SKU or item name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-background/50"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="size-4 text-muted-foreground" />
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px] bg-background/50">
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
        </CardContent>
      </Card>

      {/* Inventory Table */}
      <Card className="glass-card border-border/60 bg-card/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Inventory Catalog</CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {filteredItems.length} items catalogued
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/60 bg-muted/40 text-muted-foreground font-semibold">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Item Name</th>
                  <th className="px-4 py-3">Category</th>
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
                    <td colSpan={8} className="py-10 text-center text-muted-foreground">
                      Loading inventory...
                    </td>
                  </tr>
                ) : filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-muted-foreground">
                      <Boxes className="mx-auto size-8 text-muted-foreground/40 mb-2" />
                      No inventory items found.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => {
                    const isLow = item.quantityOnHand <= item.reorderLevel;

                    return (
                      <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 font-mono font-bold text-foreground">{item.sku}</td>
                        <td className="px-4 py-3 font-semibold text-foreground">{item.name}</td>
                        <td className="px-4 py-3 text-muted-foreground">{item.category}</td>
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
                                ? "bg-rose-500/10 text-rose-600 border-rose-500/30"
                                : isLow
                                ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                                : "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                            }
                          >
                            {item.quantityOnHand === 0 ? "Out of Stock" : isLow ? "Low Stock" : "In Stock"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-[11px] gap-1"
                            onClick={() => {
                              setSelectedItem(item);
                              setIsAdjustOpen(true);
                            }}
                          >
                            <ArrowRightLeft className="size-3" />
                            Adjust
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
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
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>SKU / Barcode *</Label>
                  <Input
                    placeholder="e.g. MED-PAR-500"
                    value={itemForm.sku}
                    onChange={(e) => setItemForm({ ...itemForm, sku: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Select
                    value={itemForm.category}
                    onValueChange={(val) => setItemForm({ ...itemForm, category: val })}
                  >
                    <SelectTrigger>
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

              <div className="space-y-1.5">
                <Label>Item Name *</Label>
                <Input
                  placeholder="e.g. Paracetamol 500mg Tablets"
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Quantity On Hand</Label>
                  <Input
                    type="number"
                    min={0}
                    value={itemForm.quantityOnHand}
                    onChange={(e) => setItemForm({ ...itemForm, quantityOnHand: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Reorder Level</Label>
                  <Input
                    type="number"
                    min={0}
                    value={itemForm.reorderLevel}
                    onChange={(e) => setItemForm({ ...itemForm, reorderLevel: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Unit Cost (₦)</Label>
                  <Input
                    type="number"
                    value={itemForm.unitCost}
                    onChange={(e) => setItemForm({ ...itemForm, unitCost: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Unit Selling Price (₦)</Label>
                  <Input
                    type="number"
                    value={itemForm.unitPrice}
                    onChange={(e) => setItemForm({ ...itemForm, unitPrice: Number(e.target.value) })}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddItemOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createItemMutation.isPending}>
                Save Item
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Stock Adjustment Modal */}
      <Dialog open={isAdjustOpen} onOpenChange={setIsAdjustOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleAdjustStock}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ArrowRightLeft className="size-5 text-primary" />
                Adjust Stock: {selectedItem?.name}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Movement Type</Label>
                <Select
                  value={adjustForm.movementType}
                  onValueChange={(val: any) => setAdjustForm({ ...adjustForm, movementType: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INTAKE">Stock Intake (+)</SelectItem>
                    <SelectItem value="ADJUSTMENT">Audit Adjustment (+/-)</SelectItem>
                    <SelectItem value="DISPENSE">Manual Dispense (-)</SelectItem>
                    <SelectItem value="WASTE">Damaged / Expired (-)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Quantity</Label>
                <Input
                  type="number"
                  min={1}
                  value={adjustForm.quantity}
                  onChange={(e) => setAdjustForm({ ...adjustForm, quantity: Number(e.target.value) })}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Reason / Reference</Label>
                <Input
                  placeholder="e.g. Delivery from PO-2026-081, monthly audit"
                  value={adjustForm.reason}
                  onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAdjustOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={adjustStockMutation.isPending}>
                Save Adjustment
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
