"use client";

import { Boxes, Pill, ShoppingCart, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { usePharmacyQueueQuery } from "@/hooks/query/pharmacy";
import { useInventoryQuery, usePurchaseOrdersQuery, useAssetsQuery } from "@/hooks/query/operations";

export type PharmacySupplyTabKey = "pharmacy" | "inventory" | "procurement" | "assets";

interface PharmacySupplyTabsNavProps {
  activeTab: PharmacySupplyTabKey;
  onSelectTab?: (tab: PharmacySupplyTabKey) => void;
}

export function PharmacySupplyTabsNav({
  activeTab,
  onSelectTab,
}: PharmacySupplyTabsNavProps) {
  const { data: queue = [] } = usePharmacyQueueQuery();
  const { data: inventory = [] } = useInventoryQuery();
  const { data: orders = [] } = usePurchaseOrdersQuery();
  const { data: assets = [] } = useAssetsQuery();

  const pendingRxCount = queue.filter((q) => q.status !== "COMPLETED" && q.status !== "CANCELLED").length;
  const lowStockCount = inventory.filter((i) => i.status === "LOW_STOCK" || i.status === "OUT_OF_STOCK").length;
  const pendingOrdersCount = orders.filter((o) => o.status === "PENDING_APPROVAL" || o.status === "DRAFT").length;
  const serviceDueAssetsCount = assets.filter((a) => a.status === "UNDER_MAINTENANCE" || a.status === "FAULTY" || a.status === "CALIBRATION_DUE").length;

  const tabs: Array<{
    key: PharmacySupplyTabKey;
    label: string;
    sublabel: string;
    icon: any;
    badgeCount?: number;
    badgeVariant?: string;
  }> = [
    {
      key: "pharmacy",
      label: "1. Pharmacy & Dispense",
      sublabel: "Doctor Rx Queue & Dispensary",
      icon: Pill,
      badgeCount: pendingRxCount,
      badgeVariant: "bg-info-subtle text-info dark:text-info border-violet-500/30",
    },
    {
      key: "inventory",
      label: "2. Inventory & Supply",
      sublabel: "Stock Levels & Depletion",
      icon: Boxes,
      badgeCount: lowStockCount,
      badgeVariant: "bg-warning-subtle text-warning dark:text-warning border-warning",
    },
    {
      key: "procurement",
      label: "3. Procurement & Orders",
      sublabel: "Requisitions & Vendor POs",
      icon: ShoppingCart,
      badgeCount: pendingOrdersCount,
      badgeVariant: "bg-info-subtle text-info dark:text-info border-info",
    },
    {
      key: "assets",
      label: "4. Assets & Maintenance",
      sublabel: "Clinical Equipment & Service",
      icon: Wrench,
      badgeCount: serviceDueAssetsCount,
      badgeVariant: "bg-success-subtle text-success dark:text-success border-success",
    },
  ];

  return (
    <div className="w-full pb-2">
      <div className="flex items-center gap-1.5 p-1 rounded-lg bg-muted/60 border border-border overflow-x-auto scrollbar-none shadow-xs">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onSelectTab?.(tab.key)}
              className={`flex-1 min-w-[200px] flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg transition-all duration-200 text-left cursor-pointer ${
                isActive
                  ? "bg-card text-foreground shadow-sm ring-1 ring-border border-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-card/50"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`size-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Icon className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate leading-tight">
                    {tab.label}
                  </p>
                  <p className="text-xs text-muted-foreground truncate leading-tight mt-0.5">
                    {tab.sublabel}
                  </p>
                </div>
              </div>

              {tab.badgeCount !== undefined && tab.badgeCount > 0 && (
                <Badge
                  variant="outline"
                  className={`shrink-0 text-xs font-semibold px-1.5 py-0 h-4 rounded-full border ${tab.badgeVariant}`}
                >
                  {tab.badgeCount}
                </Badge>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
