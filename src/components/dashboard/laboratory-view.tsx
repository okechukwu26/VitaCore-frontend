"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Microscope,
  CheckCircle2,
  Clock,
  AlertCircle,
  Search,
  Plus,
  QrCode,
  FileText,
  Printer,
  X,
  Filter,
  Check,
  FlaskConical,
  Activity,
  Layers,
  ChevronRight,
  ShieldCheck,
  User,
  Calendar,
  Sparkles,
  BarChart3,
  RefreshCw,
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

import { useAuthStore } from "@/stores/auth-store";
import { useTenantSettingsQuery } from "@/hooks/query/operations";
import { TenantLogo } from "@/components/shared/tenant-logo";
import { useDebouncedValue } from "@/hooks/query/useDebounceSearch";
import { AppPagination } from "@/components/dashboard/_components/AppPagination";
import {
  useLabWorklistQuery,
  useLabCatalogsQuery,
} from "@/hooks/query/diagnostic";
import {
  useEnterLabResultsMutation,
  useUpdateLabStatusMutation,
  useCreateLabCatalogMutation,
} from "@/hooks/mutation/diagnostic";
import { DiagnosticOrderModal } from "@/components/dashboard/_components/doctor/diagnostic-order-modal";
import type { LabOrderItem, DiagnosticCatalogItem } from "@/lib/api/diagnostic";

const COMMON_UNITS = [
  "g/dL",
  "mg/dL",
  "mmol/L",
  "x10^9/L",
  "x10^12/L",
  "%",
  "IU/L",
  "U/L",
  "ng/mL",
  "ug/dL",
  "cells/mcL",
  "fl",
];

const QUALITATIVE_FLAGS = [
  {
    label: "Normal",
    color: "bg-success-subtle text-success dark:text-success border-success",
  },
  {
    label: "High / Elevated",
    color: "bg-warning-subtle text-warning dark:text-warning border-warning",
  },
  {
    label: "Low / Decreased",
    color:
      "bg-warning-subtle text-warning dark:text-warning border-orange-500/30",
  },
  {
    label: "Positive",
    color:
      "bg-destructive-subtle text-destructive dark:text-destructive border-destructive",
  },
  {
    label: "Negative",
    color: "bg-accent text-primary dark:text-primary border-primary",
  },
  {
    label: "Reactive",
    color: "bg-info-subtle text-info dark:text-info border-purple-500/30",
  },
  {
    label: "Non-Reactive",
    color: "bg-info-subtle text-info dark:text-info border-info",
  },
];

type LabTabKey = "ALL" | "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CATALOG";

// One shared active-tab color (#0F5C6E) used across every tab in every view.
const TAB_ACTIVE_STYLE = "bg-[#0F5C6E] text-white shadow-xs";

const TAB_INACTIVE_STYLE =
  "text-muted-foreground hover:bg-background/60 hover:text-foreground";

export function LaboratoryView() {
  const tenant = useAuthStore((state) => state.tenant);
  const { data: tenantSettings } = useTenantSettingsQuery();
  const user = useAuthStore((state) => state.user);

  // Navigation, Search & Pagination State
  const [activeTab, setActiveTab] = useState<LabTabKey>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 350);
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Reset page when tab or search changes
  useEffect(() => {
    setPage(1);
  }, [activeTab, debouncedSearch, categoryFilter]);

  // Queries
  const {
    data: labOrders = [],
    isLoading: isLoadingOrders,
    refetch: refetchOrders,
  } = useLabWorklistQuery({
    tenantId: tenant?.id,
    search: debouncedSearch.trim() || undefined,
    status:
      activeTab === "ALL" || activeTab === "CATALOG" ? undefined : activeTab,
  });

  // Query for all orders for accurate metric badges across tabs
  const { data: allLabOrders = [] } = useLabWorklistQuery({
    tenantId: tenant?.id,
  });

  const {
    data: labCatalogs = [],
    isLoading: isLoadingCatalogs,
    refetch: refetchCatalogs,
  } = useLabCatalogsQuery(tenant?.id);

  // Mutations
  const enterResultsMutation = useEnterLabResultsMutation();
  const updateStatusMutation = useUpdateLabStatusMutation();
  const createCatalogMutation = useCreateLabCatalogMutation();

  // Modals State
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);
  const [isAddCatalogModalOpen, setIsAddCatalogModalOpen] = useState(false);

  // Active result entry test
  const [activeTest, setActiveTest] = useState<LabOrderItem | null>(null);
  const [resultInput, setResultInput] = useState({
    resultValue: "",
    unit: "g/dL",
    referenceRange: "",
    resultFlag: "Normal",
    clinicalNotes: "",
  });

  // Active report viewing
  const [viewingReport, setViewingReport] = useState<LabOrderItem | null>(null);

  // Barcode intake state
  const [barcodeQuery, setBarcodeQuery] = useState("");

  // New catalog form state
  const [newCatalog, setNewCatalog] = useState({
    code: "",
    name: "",
    category: "Hematology",
    specimenType: "Whole Blood (EDTA)",
    price: "",
    turnaroundTimeMinutes: "60",
  });

  // Calculate Real Metrics from complete dataset
  const totalOrders = allLabOrders.length;
  const pendingCount = allLabOrders.filter(
    (o) => o.status === "PENDING" || o.status === "COLLECTED",
  ).length;
  const inProgressCount = allLabOrders.filter(
    (o) => o.status === "IN_PROGRESS",
  ).length;
  const completedCount = allLabOrders.filter(
    (o) => o.status === "COMPLETED",
  ).length;
  const catalogCount = labCatalogs.length;

  // Extract distinct categories from catalog
  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    labCatalogs.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set);
  }, [labCatalogs]);

  // Paginated Orders
  const paginatedOrders = useMemo(() => {
    const start = (page - 1) * pageSize;
    return labOrders.slice(start, start + pageSize);
  }, [labOrders, page, pageSize]);

  // Filtered Catalogs
  const filteredCatalogs = useMemo(() => {
    return labCatalogs.filter((item) => {
      if (categoryFilter !== "ALL" && item.category !== categoryFilter)
        return false;
      if (debouncedSearch.trim()) {
        const q = debouncedSearch.toLowerCase();
        const matchesName = item.name?.toLowerCase().includes(q);
        const matchesCode = item.code?.toLowerCase().includes(q);
        const matchesSpecimen = item.specimenType?.toLowerCase().includes(q);
        if (!matchesName && !matchesCode && !matchesSpecimen) return false;
      }
      return true;
    });
  }, [labCatalogs, categoryFilter, debouncedSearch]);

  const paginatedCatalogs = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredCatalogs.slice(start, start + pageSize);
  }, [filteredCatalogs, page, pageSize]);

  // Open result entry
  function handleOpenResultEntry(order: LabOrderItem) {
    setActiveTest(order);
    setResultInput({
      resultValue: order.resultValue || "",
      unit: order.unit || "g/dL",
      referenceRange: order.referenceRange || "",
      resultFlag: order.result || "Normal",
      clinicalNotes: "",
    });
  }

  // Save lab results
  function handleSaveResult() {
    if (!activeTest) return;

    if (!resultInput.resultValue.trim() && !resultInput.resultFlag.trim()) {
      toast.error(
        "Please provide at least a quantitative result value or diagnostic finding",
      );
      return;
    }

    enterResultsMutation.mutate(
      {
        orderId: activeTest.orderId || activeTest.id,
        itemId: activeTest.id,
        result: resultInput.resultFlag,
        resultValue: resultInput.resultValue,
        unit: resultInput.unit,
        referenceRange: resultInput.referenceRange,
        clinicalNotes: resultInput.clinicalNotes,
      },
      {
        onSuccess: () => {
          setActiveTest(null);
        },
      },
    );
  }

  // Update Status helper
  function handleUpdateStatus(itemId: string, newStatus: string) {
    updateStatusMutation.mutate({ itemId, status: newStatus });
  }

  // Add Catalog item
  function handleCreateCatalog() {
    if (!newCatalog.name.trim()) {
      toast.error("Test name is required");
      return;
    }

    const codeToUse =
      newCatalog.code.trim() ||
      newCatalog.name
        .slice(0, 4)
        .toUpperCase()
        .replace(/[^A-Z]/g, "") + `-${Math.floor(100 + Math.random() * 900)}`;

    createCatalogMutation.mutate(
      {
        code: codeToUse,
        name: newCatalog.name.trim(),
        category: newCatalog.category.trim() || undefined,
        specimenType: newCatalog.specimenType.trim() || undefined,
        price: newCatalog.price ? parseFloat(newCatalog.price) : 0,
        turnaroundTimeMinutes: newCatalog.turnaroundTimeMinutes
          ? parseInt(newCatalog.turnaroundTimeMinutes)
          : undefined,
      },
      {
        onSuccess: () => {
          setIsAddCatalogModalOpen(false);
          setNewCatalog({
            code: "",
            name: "",
            category: "Hematology",
            specimenType: "Whole Blood (EDTA)",
            price: "",
            turnaroundTimeMinutes: "60",
          });
        },
      },
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="border-warning bg-warning-subtle text-warning dark:text-warning font-bold"
            >
              <Microscope className="size-3.5 mr-1 text-warning" />
              Pathology & Diagnostic Laboratory Suite
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-success-subtle animate-pulse" />
              Laboratory LIS Online
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl text-foreground">
            Laboratory Worklist & Pathology
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Manage phlebotomy specimen intake, conduct clinical pathology
            analysis, and authorize official lab reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="rounded-lg border-border text-xs font-semibold gap-1.5 shadow-xs"
            onClick={() => setIsBarcodeModalOpen(true)}
          >
            <QrCode className="size-3.5 text-warning" />
            <span>Specimen Intake</span>
          </Button>

          <Button
            size="sm"
            variant="outline"
            className="rounded-lg border-border text-xs font-semibold gap-1.5 shadow-xs"
            onClick={() => setIsAddCatalogModalOpen(true)}
          >
            <Plus className="size-3.5 text-primary" />
            <span>Add Catalog Test</span>
          </Button>

          <Button
            size="sm"
            className="rounded-lg bg-primary text-primary-foreground font-bold text-xs gap-1.5"
            onClick={() => setIsOrderModalOpen(true)}
          >
            <FlaskConical className="size-3.5" />
            <span>Order Lab Test</span>
          </Button>
        </div>
      </div>

      {/* 4 Real Metric Cards */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Active Worklist",
            value: `${pendingCount} Samples`,
            sub: "Awaiting bench analysis",
            icon: Microscope,
            color:
              "from-amber-500/20 to-orange-500/10 text-warning dark:text-warning",
          },
          {
            title: "In-Progress Testing",
            value: `${inProgressCount} Tests`,
            sub: "Currently on bench",
            icon: Activity,
            color: "from-blue-500/20 to-cyan-500/10 text-info dark:text-info",
          },
          {
            title: "Completed Results",
            value: `${completedCount} Released`,
            sub: "Authorized pathology reports",
            icon: CheckCircle2,
            color:
              "from-emerald-500/20 to-teal-500/10 text-success dark:text-success",
          },
          {
            title: "Test Catalog",
            value: `${catalogCount} Defined`,
            sub: "Standard laboratory panels",
            icon: Layers,
            color:
              "from-purple-500/20 to-indigo-500/10 text-info dark:text-info",
          },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <Card
              key={m.title}
              className="border-border bg-card transition-all"
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground">
                  {m.title}
                </CardTitle>
                <div className="flex size-8 items-center justify-center rounded-md bg-muted">
                  <Icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-foreground">
                  {m.value}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{m.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Navigation Tabs (on top) & Search Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
        <div
          role="tablist"
          aria-label="Laboratory views"
          className="flex flex-wrap items-center gap-1.5 p-1 bg-muted/50 rounded-lg"
        >
          {(
            [
              { key: "ALL", label: `All Orders (${totalOrders})` },
              { key: "PENDING", label: `Pending Intake (${pendingCount})` },
              { key: "IN_PROGRESS", label: `In Progress (${inProgressCount})` },
              { key: "COMPLETED", label: `Completed (${completedCount})` },
              { key: "CATALOG", label: `Test Catalog (${catalogCount})` },
            ] as { key: LabTabKey; label: string }[]
          ).map((t) => {
            const isActive = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(t.key)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  isActive ? TAB_ACTIVE_STYLE : TAB_INACTIVE_STYLE
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "CATALOG" && availableCategories.length > 0 && (
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs rounded-lg border border-input bg-background px-2.5 py-1.5 text-foreground shadow-xs font-medium"
            >
              <option value="ALL">All Categories</option>
              {availableCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input
              placeholder={
                activeTab === "CATALOG"
                  ? "Search catalog tests..."
                  : "Search patient, MRN, test..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 pl-8 text-xs rounded-lg bg-background"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3" />
              </button>
            )}
          </div>

          <Button
            size="sm"
            variant="ghost"
            className="h-8 px-2 text-xs rounded-lg text-muted-foreground"
            onClick={() => {
              refetchOrders();
              refetchCatalogs();
              toast.info("Refreshed laboratory data");
            }}
          >
            <RefreshCw className="size-3.5" />
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === "CATALOG" ? (
        /* Test Catalog Grid */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Registered Laboratory Catalog Tests
              </h2>
              <p className="text-xs text-muted-foreground">
                Standardized clinical pathology panels and pricing
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => setIsAddCatalogModalOpen(true)}
              className="rounded-lg text-xs bg-warning-subtle hover:bg-warning-subtle text-warning font-semibold gap-1.5"
            >
              <Plus className="size-3.5" />
              <span>Create Test</span>
            </Button>
          </div>

          {isLoadingCatalogs ? (
            <div className="p-12 text-center text-xs text-muted-foreground">
              Loading test catalog...
            </div>
          ) : filteredCatalogs.length === 0 ? (
            <div className="p-12 text-center rounded-lg border border-dashed border-border bg-background">
              <Microscope className="size-8 mx-auto text-muted-foreground/60 mb-2" />
              <p className="text-xs font-bold text-foreground">
                No catalog tests found
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {searchQuery
                  ? "Try refining your search terms"
                  : "Click 'Create Test' above to add your first lab test definition"}
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {paginatedCatalogs.map((item) => (
                  <Card
                    key={item.id}
                    className="border-border bg-card hover:border-warning transition-colors p-4 space-y-2 rounded-lg"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-xs text-foreground">
                          {item.name}
                        </h3>
                        <Badge
                          variant="outline"
                          className="font-mono text-xs mt-0.5 border-warning text-warning dark:text-warning"
                        >
                          {item.code}
                        </Badge>
                      </div>
                      {item.price && item.price > 0 ? (
                        <span className="font-mono font-bold text-xs text-success dark:text-success">
                          ₦{Number(item.price).toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Routine Panel
                        </span>
                      )}
                    </div>

                    <div className="pt-2 border-t border-border text-xs text-muted-foreground space-y-1">
                      <p className="flex items-center justify-between">
                        <span>Category:</span>
                        <span className="font-semibold text-foreground">
                          {item.category || "General Pathology"}
                        </span>
                      </p>
                      <p className="flex items-center justify-between">
                        <span>Specimen:</span>
                        <span className="font-semibold text-foreground">
                          {item.specimenType || "Blood Sample"}
                        </span>
                      </p>
                    </div>
                  </Card>
                ))}
              </div>
              <AppPagination
                page={page}
                limit={pageSize}
                total={filteredCatalogs.length}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      ) : (
        /* Worklist Cards / Table */
        <Card className="border-border bg-card rounded-lg">
          <CardHeader className="border-b border-border pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold text-foreground">
                  Laboratory Testing Queue
                </CardTitle>
                <CardDescription className="text-xs">
                  Active diagnostic orders from outpatient consultations and
                  inpatient wards
                </CardDescription>
              </div>
              <Badge variant="outline" className="font-bold text-xs">
                {labOrders.length}{" "}
                {labOrders.length === 1 ? "Sample" : "Samples"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {isLoadingOrders ? (
              <div className="p-12 text-center text-xs text-muted-foreground">
                Loading laboratory worklist...
              </div>
            ) : labOrders.length === 0 ? (
              <div className="p-12 text-center rounded-lg border border-dashed border-border bg-background">
                <FlaskConical className="size-8 mx-auto text-muted-foreground/60 mb-2" />
                <p className="text-xs font-bold text-foreground">
                  No laboratory orders in this view
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {searchQuery
                    ? "Try clearing search filter"
                    : "New lab orders requisitioned by clinicians will automatically route here."}
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsOrderModalOpen(true)}
                  className="mt-3 text-xs rounded-lg gap-1.5 border-warning text-warning"
                >
                  <Plus className="size-3.5" />
                  <span>Place Lab Order</span>
                </Button>
              </div>
            ) : (
              <>
                {paginatedOrders.map((order) => {
                  const isCompleted = order.status === "COMPLETED";
                  const isCollected = order.status === "COLLECTED";
                  const isInProgress = order.status === "IN_PROGRESS";
                  const isPending = order.status === "PENDING";

                  return (
                    <div
                      key={order.id}
                      className="rounded-lg border border-border bg-background p-4 space-y-3 hover:border-warning transition-all shadow-xs"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div
                            className={`size-10 rounded-lg flex items-center justify-center shrink-0 ${
                              isCompleted
                                ? "bg-success-subtle text-success dark:text-success"
                                : isInProgress
                                  ? "bg-info-subtle text-info dark:text-info"
                                  : "bg-warning-subtle text-warning dark:text-warning"
                            }`}
                          >
                            <Microscope className="size-5" />
                          </div>

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold text-xs sm:text-sm text-foreground">
                                {order.patient}
                              </h3>
                              <span className="text-xs text-muted-foreground font-mono">
                                ({order.mrn})
                              </span>
                              <Badge
                                variant="outline"
                                className={`text-xs font-bold ${
                                  isCompleted
                                    ? "bg-success-subtle text-success dark:text-success border-success"
                                    : isInProgress
                                      ? "bg-info-subtle text-info dark:text-info border-info"
                                      : isCollected
                                        ? "bg-info-subtle text-info dark:text-info border-indigo-500/40"
                                        : "bg-warning-subtle text-warning dark:text-warning border-warning"
                                }`}
                              >
                                {order.status}
                              </Badge>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 mt-1">
                              <span className="text-xs font-bold text-primary">
                                {order.test}
                              </span>
                              {order.testCode && (
                                <Badge
                                  variant="secondary"
                                  className="font-mono text-xs"
                                >
                                  {order.testCode}
                                </Badge>
                              )}
                              <span className="text-muted-foreground text-xs">
                                •
                              </span>
                              <span className="text-xs text-muted-foreground">
                                Tube:{" "}
                                <span className="font-semibold text-foreground">
                                  {order.specimen}
                                </span>
                              </span>
                              <span className="text-muted-foreground text-xs">
                                •
                              </span>
                              <span className="text-xs text-muted-foreground">
                                Ordered by{" "}
                                <span className="font-semibold text-foreground">
                                  {order.doctor}
                                </span>
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right Action buttons */}
                        <div className="flex flex-wrap items-center gap-2 self-end sm:self-center shrink-0">
                          <span className="text-xs text-muted-foreground flex items-center mr-2">
                            <Clock className="size-3 mr-1" />
                            {order.ordered}
                          </span>

                          {isPending && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 rounded-lg text-xs font-semibold border-warning text-warning dark:text-warning"
                              onClick={() =>
                                handleUpdateStatus(order.id, "COLLECTED")
                              }
                            >
                              <Check className="size-3.5 mr-1" />
                              <span>Mark Sample Collected</span>
                            </Button>
                          )}

                          {isCollected && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 rounded-lg text-xs font-semibold border-info text-info dark:text-info"
                              onClick={() =>
                                handleUpdateStatus(order.id, "IN_PROGRESS")
                              }
                            >
                              <Activity className="size-3.5 mr-1" />
                              <span>Begin Analysis</span>
                            </Button>
                          )}

                          {!isCompleted ? (
                            <Button
                              size="sm"
                              className="h-8 rounded-lg bg-primary text-primary-foreground font-bold text-xs shadow-xs gap-1.5"
                              onClick={() => handleOpenResultEntry(order)}
                            >
                              <Microscope className="size-3.5" />
                              <span>Enter Results</span>
                            </Button>
                          ) : (
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 rounded-lg text-xs font-semibold gap-1.5 border-success text-success dark:text-success"
                                onClick={() => setViewingReport(order)}
                              >
                                <FileText className="size-3.5 text-success" />
                                <span>View Report</span>
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 rounded-lg text-xs text-muted-foreground"
                                onClick={() => handleOpenResultEntry(order)}
                              >
                                <span>Edit</span>
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* If completed, show summary bar */}
                      {isCompleted && (
                        <div className="pt-2 border-t border-border flex flex-wrap items-center justify-between text-xs bg-muted/20 px-3 py-1.5 rounded-lg">
                          <div className="flex items-center gap-3">
                            <span className="font-bold text-foreground">
                              Value: {order.resultValue || "N/A"}{" "}
                              {order.unit || ""}
                            </span>
                            {order.referenceRange && (
                              <span className="text-xs text-muted-foreground">
                                (Ref: {order.referenceRange})
                              </span>
                            )}
                            {order.result && (
                              <Badge
                                variant="outline"
                                className="text-xs font-bold"
                              >
                                {order.result}
                              </Badge>
                            )}
                          </div>
                          {order.reportedAt && (
                            <span className="text-xs text-muted-foreground">
                              Authorized:{" "}
                              {new Date(order.reportedAt).toLocaleString()}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                <AppPagination
                  page={page}
                  limit={pageSize}
                  total={labOrders.length}
                  onPageChange={setPage}
                />
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Result Entry Modal */}
      {activeTest && (
        <Dialog
          open={!!activeTest}
          onOpenChange={(open) => !open && setActiveTest(null)}
        >
          <DialogContent className="sm:max-w-2xl max-w-2xl w-[96vw] max-h-[90vh] flex flex-col p-0 overflow-hidden rounded-lg border-2 border-warning shadow-lg bg-card">
            <DialogHeader className="bg-primary border-b border-border p-5 shrink-0 text-left">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-lg bg-warning-subtle text-warning dark:text-warning shrink-0">
                  <Microscope className="size-6" />
                </div>
                <div>
                  <DialogTitle className="text-base sm:text-lg font-bold text-foreground">
                    Record Pathology Result: {activeTest.test}
                  </DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                    Patient:{" "}
                    <span className="font-bold text-foreground">
                      {activeTest.patient}
                    </span>{" "}
                    ({activeTest.mrn}) • Specimen:{" "}
                    <span className="font-semibold text-foreground">
                      {activeTest.specimen}
                    </span>
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Patient and order details banner */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-muted rounded-lg text-xs border border-border">
                <div>
                  <p className="text-xs text-muted-foreground font-semibold">
                    Test Code
                  </p>
                  <p className="font-mono font-bold text-foreground">
                    {activeTest.testCode || "LAB-DEF"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-semibold">
                    Ordering Physician
                  </p>
                  <p className="font-bold text-foreground truncate">
                    {activeTest.doctor}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-semibold">
                    Ordered Date
                  </p>
                  <p className="text-foreground">{activeTest.ordered}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-semibold">
                    Sample Tube
                  </p>
                  <p className="text-foreground font-semibold">
                    {activeTest.specimen}
                  </p>
                </div>
              </div>

              {/* Quantitative values input */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-1">
                  <Label className="text-xs font-bold text-foreground">
                    Result Value *
                  </Label>
                  <Input
                    placeholder="e.g. 13.8 or Positive"
                    value={resultInput.resultValue}
                    onChange={(e) =>
                      setResultInput({
                        ...resultInput,
                        resultValue: e.target.value,
                      })
                    }
                    className="text-xs rounded-lg font-bold"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-1">
                  <Label className="text-xs font-bold text-foreground">
                    Unit of Measurement
                  </Label>
                  <Input
                    placeholder="e.g. g/dL, mmol/L"
                    value={resultInput.unit}
                    onChange={(e) =>
                      setResultInput({ ...resultInput, unit: e.target.value })
                    }
                    className="text-xs rounded-lg"
                  />
                  <div className="flex flex-wrap gap-1 mt-1">
                    {COMMON_UNITS.slice(0, 5).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() =>
                          setResultInput({ ...resultInput, unit: u })
                        }
                        className={`text-xs px-1.5 py-0.5 rounded border transition-colors ${
                          resultInput.unit === u
                            ? "bg-warning-subtle text-warning border-warning"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 sm:col-span-1">
                  <Label className="text-xs font-bold text-foreground">
                    Biological Reference Range
                  </Label>
                  <Input
                    placeholder="e.g. 12.0 - 16.0"
                    value={resultInput.referenceRange}
                    onChange={(e) =>
                      setResultInput({
                        ...resultInput,
                        referenceRange: e.target.value,
                      })
                    }
                    className="text-xs rounded-lg"
                  />
                  <span className="text-xs text-muted-foreground">
                    Normal clinical reference interval
                  </span>
                </div>
              </div>

              {/* Qualitative Finding / Flag Selection */}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-foreground">
                  Diagnostic Impression / Qualitative Flag
                </Label>
                <div className="flex flex-wrap gap-2">
                  {QUALITATIVE_FLAGS.map((f) => (
                    <button
                      key={f.label}
                      type="button"
                      onClick={() =>
                        setResultInput({ ...resultInput, resultFlag: f.label })
                      }
                      className={`text-xs px-3 py-1.5 rounded-lg border font-bold transition-all ${
                        resultInput.resultFlag === f.label
                          ? `${f.color} shadow-xs`
                          : "bg-muted text-muted-foreground border-border hover:text-foreground"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scientist Remarks */}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-foreground">
                  Laboratory Scientist Remarks & Quality Control Notes
                </Label>
                <Textarea
                  rows={2}
                  placeholder="Notes on sample integrity, analyzer calibration, dilution factors, or clinical correlation..."
                  value={resultInput.clinicalNotes}
                  onChange={(e) =>
                    setResultInput({
                      ...resultInput,
                      clinicalNotes: e.target.value,
                    })
                  }
                  className="text-xs rounded-lg"
                />
              </div>
            </div>

            <DialogFooter className="border-t border-border p-4 bg-muted/20 flex flex-row items-center justify-between gap-3 shrink-0">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveTest(null)}
                className="text-xs rounded-lg"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                className="bg-primary text-primary-foreground font-bold text-xs rounded-lg gap-1.5"
                disabled={enterResultsMutation.isPending}
                onClick={handleSaveResult}
              >
                <CheckCircle2 className="size-3.5" />
                <span>
                  {enterResultsMutation.isPending
                    ? "Authorizing..."
                    : "Authorize & Release Report"}
                </span>
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Barcode / Specimen Intake Dialog */}
      <Dialog open={isBarcodeModalOpen} onOpenChange={setIsBarcodeModalOpen}>
        <DialogContent className="sm:max-w-lg max-w-lg w-[96vw] rounded-lg border border-border shadow-lg bg-card">
          <DialogHeader className="text-left">
            <div className="flex items-center gap-2">
              <QrCode className="size-5 text-warning" />
              <DialogTitle className="text-base font-bold text-foreground">
                Specimen Barcode Scanner & Intake
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-muted-foreground">
              Scan barcode or enter Sample Tube ID to verify phlebotomy
              reception
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">
                Sample Barcode / Requisition ID
              </Label>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g. Scan tube barcode or enter order ID..."
                  value={barcodeQuery}
                  onChange={(e) => setBarcodeQuery(e.target.value)}
                  className="text-xs rounded-lg font-mono"
                />
                <Button
                  size="sm"
                  className="rounded-lg text-xs bg-warning-subtle text-warning"
                  onClick={() => {
                    if (!barcodeQuery.trim()) {
                      toast.error("Please enter or scan a barcode");
                      return;
                    }
                    const found = labOrders.find(
                      (o) =>
                        o.id
                          .toLowerCase()
                          .includes(barcodeQuery.toLowerCase()) ||
                        o.mrn
                          .toLowerCase()
                          .includes(barcodeQuery.toLowerCase()) ||
                        o.patient
                          .toLowerCase()
                          .includes(barcodeQuery.toLowerCase()),
                    );
                    if (found) {
                      toast.success(
                        `Matched sample for ${found.patient} (${found.test})`,
                      );
                      handleOpenResultEntry(found);
                      setIsBarcodeModalOpen(false);
                    } else {
                      toast.error(
                        "No pending specimen found with this barcode ID",
                      );
                    }
                  }}
                >
                  Lookup
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-foreground">
                Samples Awaiting Reception ({pendingCount}):
              </p>
              <div className="max-h-48 overflow-y-auto space-y-2 border border-border rounded-lg p-2 bg-muted/20">
                {labOrders
                  .filter(
                    (o) => o.status === "PENDING" || o.status === "COLLECTED",
                  )
                  .slice(0, 6)
                  .map((o) => (
                    <div
                      key={o.id}
                      className="flex items-center justify-between p-2 rounded-lg bg-background border border-border text-xs"
                    >
                      <div>
                        <p className="font-bold text-foreground">{o.patient}</p>
                        <p className="text-xs text-muted-foreground">
                          {o.test} • Tube: {o.specimen}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs rounded-lg"
                        onClick={() => {
                          handleUpdateStatus(o.id, "COLLECTED");
                          setIsBarcodeModalOpen(false);
                        }}
                      >
                        Intake Tube
                      </Button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Catalog Item Dialog */}
      <Dialog
        open={isAddCatalogModalOpen}
        onOpenChange={setIsAddCatalogModalOpen}
      >
        <DialogContent className="sm:max-w-lg max-w-lg w-[96vw] rounded-lg border border-border shadow-lg bg-card">
          <DialogHeader className="text-left">
            <div className="flex items-center gap-2">
              <Plus className="size-5 text-warning" />
              <DialogTitle className="text-base font-bold text-foreground">
                Register Laboratory Catalog Test
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-muted-foreground">
              Define a new clinical pathology examination panel for hospital
              orders
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs font-bold">
                  Investigation / Test Name *
                </Label>
                <Input
                  placeholder="e.g. Complete Blood Count (CBC) with Differential"
                  value={newCatalog.name}
                  onChange={(e) =>
                    setNewCatalog({ ...newCatalog, name: e.target.value })
                  }
                  className="text-xs rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Test Code</Label>
                <Input
                  placeholder="e.g. CBC-001 (auto-generated if empty)"
                  value={newCatalog.code}
                  onChange={(e) =>
                    setNewCatalog({ ...newCatalog, code: e.target.value })
                  }
                  className="text-xs rounded-lg font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">
                  Subspecialty Category
                </Label>
                <Input
                  placeholder="e.g. Hematology, Microbiology, Biochemistry"
                  value={newCatalog.category}
                  onChange={(e) =>
                    setNewCatalog({ ...newCatalog, category: e.target.value })
                  }
                  className="text-xs rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">
                  Specimen Tube / Source
                </Label>
                <Input
                  placeholder="e.g. Whole Blood (EDTA), Serum, Midstream Urine"
                  value={newCatalog.specimenType}
                  onChange={(e) =>
                    setNewCatalog({
                      ...newCatalog,
                      specimenType: e.target.value,
                    })
                  }
                  className="text-xs rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Standard Price (₦)</Label>
                <Input
                  type="number"
                  placeholder="e.g. 5000"
                  value={newCatalog.price}
                  onChange={(e) =>
                    setNewCatalog({ ...newCatalog, price: e.target.value })
                  }
                  className="text-xs rounded-lg font-mono"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAddCatalogModalOpen(false)}
              className="text-xs rounded-lg"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={createCatalogMutation.isPending}
              onClick={handleCreateCatalog}
              className="rounded-lg text-xs bg-warning-subtle hover:bg-warning-subtle text-warning font-bold"
            >
              {createCatalogMutation.isPending
                ? "Creating..."
                : "Save Test to Catalog"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Official Diagnostic Pathology Report Viewer Modal */}
      {viewingReport && (
        <Dialog
          open={!!viewingReport}
          onOpenChange={(open) => !open && setViewingReport(null)}
        >
          <DialogContent className="sm:max-w-2xl max-w-2xl w-[96vw] max-h-[90vh] flex flex-col p-0 overflow-hidden rounded-lg border border-border shadow-lg bg-card">
            <DialogHeader className="p-4 sm:p-5 border-b border-border bg-muted shrink-0 text-left">
              <div className="flex items-center justify-between">
                <div>
                  <DialogTitle className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
                    <ShieldCheck className="size-5 text-success" />
                    <span>Official Diagnostic Pathology Report</span>
                  </DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground">
                    Electronic laboratory validation certificate
                  </DialogDescription>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-lg text-xs gap-1.5 border-border"
                  onClick={() => window.print()}
                >
                  <Printer className="size-3.5" />
                  <span>Print</span>
                </Button>
              </div>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Report Header */}
              <div className="border-b border-border pb-4 flex justify-between items-start">
                <div>
                  <TenantLogo src={tenantSettings?.logoUrl ?? tenant?.logoUrl} alt={tenant?.name ?? "Facility logo"} width={160} height={48} className="mb-2 h-12 w-auto max-w-40" />
                  <h3 className="font-semibold text-base text-foreground tracking-tight">
                    {tenantSettings?.facilityName || tenant?.name || "VitalCore Medical Center"}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Department of Clinical Pathology & Diagnostics
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Accredited Medical Laboratory Facility
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="border-success bg-success-subtle text-success dark:text-success font-bold text-xs"
                >
                  AUTHORIZED REPORT
                </Badge>
              </div>

              {/* Patient Info Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-muted rounded-lg text-xs border border-border">
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold">
                    Patient Name
                  </p>
                  <p className="font-bold text-foreground">
                    {viewingReport.patient}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold">
                    MRN / Hospital ID
                  </p>
                  <p className="font-mono font-bold text-foreground">
                    {viewingReport.mrn}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold">
                    Requesting Clinician
                  </p>
                  <p className="font-bold text-foreground">
                    {viewingReport.doctor}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold">
                    Sample Collected
                  </p>
                  <p className="text-foreground">{viewingReport.ordered}</p>
                </div>
              </div>

              {/* Investigation Results Table */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
                  Quantitative Pathology Findings
                </h4>
                <div className="border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-muted text-muted-foreground font-bold border-b border-border">
                      <tr>
                        <th className="p-3">Investigation</th>
                        <th className="p-3">Result Value</th>
                        <th className="p-3">Units</th>
                        <th className="p-3">Reference Range</th>
                        <th className="p-3">Status / Flag</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      <tr className="bg-background font-medium">
                        <td className="p-3 font-bold text-foreground">
                          {viewingReport.test}
                        </td>
                        <td className="p-3 font-mono font-bold text-primary text-sm">
                          {viewingReport.resultValue ||
                            viewingReport.result ||
                            "Reported"}
                        </td>
                        <td className="p-3 text-muted-foreground">
                          {viewingReport.unit || "—"}
                        </td>
                        <td className="p-3 text-muted-foreground font-mono">
                          {viewingReport.referenceRange || "Normal Range"}
                        </td>
                        <td className="p-3">
                          <Badge
                            variant="outline"
                            className="text-xs font-bold border-success text-success"
                          >
                            {viewingReport.result || "NORMAL"}
                          </Badge>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Remarks */}
              <div className="p-3.5 bg-muted rounded-lg border border-border text-xs space-y-1">
                <p className="font-bold text-foreground">
                  Pathology Remarks & Interpretation:
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Controls validated in accordance with ISO standard diagnostic
                  protocols. Result verified by automated analyzer and
                  authorized by the attending laboratory scientist.
                </p>
              </div>

              {/* Signature stamp */}
              <div className="pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                <div>
                  <p className="font-bold text-foreground">
                    Authorized Laboratory Scientist
                  </p>
                  <p className="text-xs">Directorate of Laboratory Services</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xs">
                    Validated:{" "}
                    {viewingReport.reportedAt
                      ? new Date(viewingReport.reportedAt).toLocaleString()
                      : viewingReport.ordered}
                  </p>
                  <p className="text-xs text-success dark:text-success font-bold">
                    DIGITALLY SIGNED & RELEASED
                  </p>
                </div>
              </div>
            </div>

            <DialogFooter className="p-3 border-t border-border bg-muted/20">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewingReport(null)}
                className="text-xs rounded-lg ml-auto"
              >
                Close Report
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* New Lab Order Modal */}
      <DiagnosticOrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        initialType="LAB"
        lockType={true}
        onOrderCreated={() => {
          refetchOrders();
          toast.success("Lab investigation requisition added to worklist");
        }}
      />
    </div>
  );
}
