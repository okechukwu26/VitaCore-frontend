"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  CheckCircle2,
  Clock,
  Package,
  Pill,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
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
import { useAuthStore } from "@/stores/auth-store";
import { usePharmacyQueueQuery, usePharmacyStockQuery } from "@/hooks/query/pharmacy";
import { useDispensePrescriptionMutation } from "@/hooks/mutation/pharmacy";

export function PharmacistDashboardView() {
  const user = useAuthStore((state) => state.user);
  const tenant = useAuthStore((state) => state.tenant);
  const currencySymbol = tenant?.defaultCurrency === "NGN" ? "₦" : "$";

  const { data: dispenseQueue = [] } = usePharmacyQueueQuery(tenant?.id);
  const { data: stockInventory = [] } = usePharmacyStockQuery(tenant?.id);
  const dispenseMutation = useDispensePrescriptionMutation();

  function handleDispenseRx(rxId: string, patientName: string) {
    dispenseMutation.mutate({
      prescriptionId: rxId,
      patientName,
    });
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-300">
              <Pill className="size-3.5 mr-1" />
              Pharmacy & Digital Dispensary
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold">
              Location: Main Dispensary Wing
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl text-foreground">
            Pharm. {user?.lastName ?? "Pharmacist"}&apos;s Dispensary Desk
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Verify physician prescriptions, dispense medications, and monitor inventory depletion in real time.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold shadow-md text-xs"
            onClick={() => toast.info("Opening Stock Receipt & Restock Dialog...")}
          >
            <Plus className="size-3.5 mr-1.5" />
            <span>Receive New Stock</span>
          </Button>
        </div>
      </div>

      {/* 4 Pharmacy Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Prescriptions Awaiting Dispense", value: `${dispenseQueue.length} Orders`, sub: "Doctor orders pending", icon: Pill, color: "from-violet-500/20 to-purple-500/10 text-violet-600 dark:text-violet-400" },
          { title: "Dispensed Today", value: "44 Filled", sub: "100% verified accuracy", icon: CheckCircle2, color: "from-emerald-500/20 to-teal-500/10 text-emerald-600 dark:text-emerald-400" },
          { title: "Low Stock Alerts", value: "2 Items", sub: "Below reorder threshold", icon: AlertTriangle, color: "from-amber-500/20 to-orange-500/10 text-amber-600 dark:text-amber-400" },
          { title: "Batches Expiring (30d)", value: "1 Batch", sub: "Action required before expiry", icon: Clock, color: "from-rose-500/20 to-red-500/10 text-rose-600 dark:text-rose-400" },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.title} className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground">{m.title}</CardTitle>
                <div className={`flex size-8 items-center justify-center rounded-lg bg-gradient-to-br ${m.color}`}>
                  <Icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-extrabold text-foreground">{m.value}</div>
                <p className="mt-1 text-xs text-muted-foreground">{m.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Grid: Prescription Dispense Queue & Stock Depletion Monitor */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Prescription Dispense Queue */}
        <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold">Doctor Prescription Dispense Queue</CardTitle>
                <CardDescription className="text-xs">
                  Electronic orders submitted from clinician consultation rooms
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs">
                {dispenseQueue.length} Active
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {dispenseQueue.length === 0 ? (
              <div className="py-12 text-center text-xs text-muted-foreground">
                <CheckCircle2 className="size-8 mx-auto text-emerald-500 mb-2 opacity-80" />
                All prescriptions have been dispensed!
              </div>
            ) : (
              dispenseQueue.map((rx) => (
                <div
                  key={rx.id}
                  className="rounded-2xl border border-border/50 bg-background/50 p-4 space-y-3 hover:border-primary/40 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border/40 pb-2.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-sm text-foreground">{rx.patient}</p>
                        <span className="text-xs text-muted-foreground">({rx.mrn})</span>
                        <span className="rounded-md bg-violet-500/10 px-2 py-0.5 text-[10px] font-bold text-violet-700 dark:text-violet-300">
                          {rx.id}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Prescribed by <span className="font-medium text-foreground">{rx.doctor}</span> • {rx.time}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Medication Cost</p>
                      <p className="text-sm font-extrabold text-foreground">{rx.total}</p>
                    </div>
                  </div>

                  {/* Rx Medication Items */}
                  <div className="space-y-1.5">
                    {rx.items.map((item) => (
                      <div key={item.name} className="flex items-center justify-between text-xs rounded-lg bg-muted/40 p-2">
                        <div>
                          <p className="font-semibold text-foreground">{item.name}</p>
                          <p className="text-[11px] text-muted-foreground">{item.dosage}</p>
                        </div>
                        <div className="text-right">
                          <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            Qty: {item.qty} (In Stock)
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button
                      size="sm"
                      className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold shadow-xs text-xs"
                      onClick={() => handleDispenseRx(rx.id, rx.patient)}
                    >
                      <ShieldCheck className="size-3.5 mr-1.5" />
                      <span>Verify & Dispense Medication</span>
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Stock Inventory Monitor */}
        <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-sm font-bold">Pharmacy Stock Levels</CardTitle>
            <CardDescription className="text-xs">
              Live inventory balance and reorder levels
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {stockInventory.map((drug) => {
              const isLow = drug.status === "LOW_STOCK" || drug.status === "CRITICAL_LOW";
              return (
                <div
                  key={drug.name}
                  className="rounded-xl border border-border/50 bg-background/50 p-3 space-y-1.5 hover:border-primary/40 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-xs text-foreground truncate max-w-[170px]">{drug.name}</p>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[9px] font-extrabold ${
                        drug.status === "CRITICAL_LOW"
                          ? "bg-rose-500 text-white animate-pulse"
                          : drug.status === "LOW_STOCK"
                            ? "bg-amber-500 text-white"
                            : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      }`}
                    >
                      {drug.stock} Units
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>{drug.category}</span>
                    <span>Reorder: {drug.reorder}</span>
                  </div>
                  {isLow && (
                    <div className="pt-1 border-t border-border/40 flex justify-between items-center text-[10px]">
                      <span className="text-amber-600 dark:text-amber-400 font-bold">Stock Low</span>
                      <button
                        type="button"
                        onClick={() => toast.info(`Purchase requisition created for ${drug.name}`)}
                        className="font-bold text-primary hover:underline"
                      >
                        Reorder Now
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
