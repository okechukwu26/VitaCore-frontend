"use client";

import { useState, useMemo, useEffect } from "react";
import { getSafeHttpUrl } from "@/lib/safe-url";
import {
  Radio,
  Microscope,
  CheckCircle2,
  Clock,
  Search,
  Plus,
  Upload,
  FileText,
  Printer,
  X,
  RefreshCw,
  ExternalLink,
  Eye,
  Camera,
  Activity,
  Layers,
  ShieldCheck,
  Image as ImageIcon,
  Loader2,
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
  useRadiologyWorklistQuery,
  useRadiologyCatalogsQuery,
} from "@/hooks/query/diagnostic";
import {
  useUploadRadiologyScanMutation,
  useUpdateRadiologyStatusMutation,
  useCreateRadiologyCatalogMutation,
} from "@/hooks/mutation/diagnostic";
import { uploadImage } from "@/lib/api/upload";
import { DiagnosticOrderModal } from "@/components/dashboard/_components/doctor/diagnostic-order-modal";
import type {
  RadiologyOrderItem,
  DiagnosticCatalogItem,
} from "@/lib/api/diagnostic";

const MODALITY_OPTIONS = [
  "X-RAY",
  "ULTRASOUND",
  "CT SCAN",
  "MRI",
  "MAMMOGRAPHY",
  "FLUOROSCOPY",
  "ECHOCARDIOGRAM",
  "ECG",
  "DEXA SCAN",
  "OTHER",
];

type RadTabKey = "ALL" | "PENDING" | "COMPLETED" | "CATALOG";

// One shared active-tab color (#0F5C6E) used across every tab in every view.
const TAB_ACTIVE_STYLE = "bg-[#0F5C6E] text-white shadow-xs";

const TAB_INACTIVE_STYLE =
  "text-muted-foreground hover:bg-background/60 hover:text-foreground";

export function RadiologyView() {
  const tenant = useAuthStore((state) => state.tenant);
  const { data: tenantSettings } = useTenantSettingsQuery();
  const user = useAuthStore((state) => state.user);

  // Navigation, Search & Pagination State
  const [activeTab, setActiveTab] = useState<RadTabKey>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 350);
  const [modalityFilter, setModalityFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Reset page when tab or search changes
  useEffect(() => {
    setPage(1);
  }, [activeTab, debouncedSearch, modalityFilter]);

  // Queries
  const {
    data: radiologyOrders = [],
    isLoading: isLoadingOrders,
    refetch: refetchOrders,
  } = useRadiologyWorklistQuery({
    tenantId: tenant?.id,
    search: debouncedSearch.trim() || undefined,
    status:
      activeTab === "ALL" || activeTab === "CATALOG" ? undefined : activeTab,
  });

  // Query for all orders for accurate metric badges across tabs
  const { data: allRadiologyOrders = [] } = useRadiologyWorklistQuery({
    tenantId: tenant?.id,
  });

  const {
    data: radiologyCatalogs = [],
    isLoading: isLoadingCatalogs,
    refetch: refetchCatalogs,
  } = useRadiologyCatalogsQuery(tenant?.id);

  // Mutations
  const uploadScanMutation = useUploadRadiologyScanMutation();
  const updateStatusMutation = useUpdateRadiologyStatusMutation();
  const createCatalogMutation = useCreateRadiologyCatalogMutation();

  // Modals State
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isAddCatalogModalOpen, setIsAddCatalogModalOpen] = useState(false);

  // Active Report / Scan Entry State
  const [activeExam, setActiveExam] = useState<RadiologyOrderItem | null>(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [reportInput, setReportInput] = useState({
    resultSummary: "",
    reportNotes: "",
    reportUrl: "",
  });

  // Active Report Viewing State
  const [viewingReport, setViewingReport] = useState<RadiologyOrderItem | null>(
    null,
  );

  // New Catalog Exam State
  const [newCatalog, setNewCatalog] = useState({
    code: "",
    name: "",
    modality: "X-RAY",
    description: "Diagnostic Radiography",
    price: "",
  });

  // Calculate Real Metrics
  const totalRequisitions = allRadiologyOrders.length;
  const pendingCount = allRadiologyOrders.filter(
    (r) => r.status === "PENDING" || r.status === "PENDING_IMAGING",
  ).length;
  const completedCount = allRadiologyOrders.filter(
    (r) => r.status === "COMPLETED",
  ).length;
  const catalogCount = radiologyCatalogs.length;

  // Extract distinct modalities from catalogs
  const availableModalities = useMemo(() => {
    const set = new Set<string>();
    radiologyCatalogs.forEach((c) => {
      if (c.modality) set.add(c.modality);
    });
    return Array.from(set);
  }, [radiologyCatalogs]);

  // Paginated Orders
  const paginatedOrders = useMemo(() => {
    const start = (page - 1) * pageSize;
    return radiologyOrders.slice(start, start + pageSize);
  }, [radiologyOrders, page, pageSize]);

  // Filtered Catalogs
  const filteredCatalogs = useMemo(() => {
    return radiologyCatalogs.filter((item) => {
      if (modalityFilter !== "ALL" && item.modality !== modalityFilter)
        return false;
      if (debouncedSearch.trim()) {
        const q = debouncedSearch.toLowerCase();
        const matchesName = item.name?.toLowerCase().includes(q);
        const matchesCode = item.code?.toLowerCase().includes(q);
        const matchesModality = item.modality?.toLowerCase().includes(q);
        const matchesDesc = item.description?.toLowerCase().includes(q);
        if (!matchesName && !matchesCode && !matchesModality && !matchesDesc)
          return false;
      }
      return true;
    });
  }, [radiologyCatalogs, modalityFilter, debouncedSearch]);

  const paginatedCatalogs = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredCatalogs.slice(start, start + pageSize);
  }, [filteredCatalogs, page, pageSize]);

  // Open reporting dialog
  function handleOpenReporting(rad: RadiologyOrderItem) {
    setActiveExam(rad);
    setReportInput({
      resultSummary: rad.resultSummary || "",
      reportNotes: "",
      reportUrl: rad.reportUrl || "",
    });
  }

  // Handle local file upload
  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingFile(true);
      toast.info(`Uploading scan file (${file.name})...`);
      const res = await uploadImage(file);
      if (res?.url) {
        setReportInput((prev) => ({ ...prev, reportUrl: res.url }));
        toast.success("Scan image uploaded successfully");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to upload scan file");
    } finally {
      setIsUploadingFile(false);
    }
  }

  // Save report
  function handleSaveReport() {
    if (!activeExam) return;

    if (!reportInput.resultSummary.trim() && !reportInput.reportNotes.trim()) {
      toast.error("Please enter radiological findings or clinical impression");
      return;
    }

    uploadScanMutation.mutate(
      {
        orderId: activeExam.orderId || activeExam.id,
        itemId: activeExam.id,
        resultSummary: reportInput.resultSummary.trim(),
        reportNotes: reportInput.reportNotes.trim(),
        reportUrl: reportInput.reportUrl.trim() || undefined,
      },
      {
        onSuccess: () => {
          setActiveExam(null);
        },
      },
    );
  }

  // Create Catalog Exam
  function handleCreateCatalog() {
    if (!newCatalog.name.trim()) {
      toast.error("Radiology exam name is required");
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
        modality: newCatalog.modality.trim() || undefined,
        description: newCatalog.description.trim() || undefined,
        price: newCatalog.price ? parseFloat(newCatalog.price) : 0,
      },
      {
        onSuccess: () => {
          setIsAddCatalogModalOpen(false);
          setNewCatalog({
            code: "",
            name: "",
            modality: "X-RAY",
            description: "Diagnostic Radiography",
            price: "",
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
              className="border-info bg-info-subtle text-info dark:text-info font-bold"
            >
              <Radio className="size-3.5 mr-1 text-info" />
              Medical Imaging & Radiology Department
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-success-subtle animate-pulse" />
              PACS / RIS Online
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl text-foreground">
            Radiology & Diagnostic Imaging
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Capture diagnostic scans, manage X-Ray, CT, MRI, and Ultrasound
            requisitions, and report radiological findings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="rounded-lg border-border text-xs font-semibold gap-1.5 shadow-xs"
            onClick={() => setIsAddCatalogModalOpen(true)}
          >
            <Plus className="size-3.5 text-primary" />
            <span>Add Imaging Exam</span>
          </Button>

          <Button
            size="sm"
            className="rounded-lg bg-primary text-primary-foreground font-bold text-xs gap-1.5"
            onClick={() => setIsOrderModalOpen(true)}
          >
            <Radio className="size-3.5" />
            <span>New Imaging Requisition</span>
          </Button>
        </div>
      </div>

      {/* 4 Real Metric Cards */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Total Requisitions",
            value: `${totalRequisitions} Exams`,
            sub: "All placed imaging orders",
            icon: Radio,
            color: "from-sky-500/20 to-blue-500/10 text-info dark:text-info",
          },
          {
            title: "Awaiting Imaging",
            value: `${pendingCount} Patients`,
            sub: "Pending scan capture & review",
            icon: Clock,
            color:
              "from-amber-500/20 to-orange-500/10 text-warning dark:text-warning",
          },
          {
            title: "Completed Reports",
            value: `${completedCount} Authorized`,
            sub: "Signed off by radiologist",
            icon: CheckCircle2,
            color:
              "from-emerald-500/20 to-teal-500/10 text-success dark:text-success",
          },
          {
            title: "Imaging Modalities",
            value: `${catalogCount} Defined`,
            sub: "Active radiological exams",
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

      {/* Navigation Tabs & Search Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
        <div
          role="tablist"
          aria-label="Radiology views"
          className="flex flex-wrap items-center gap-1.5 p-1 bg-muted/50 rounded-lg"
        >
          {(
            [
              { key: "ALL", label: `All Scans (${totalRequisitions})` },
              { key: "PENDING", label: `Awaiting Imaging (${pendingCount})` },
              {
                key: "COMPLETED",
                label: `Completed Reports (${completedCount})`,
              },
              { key: "CATALOG", label: `Imaging Catalog (${catalogCount})` },
            ] as { key: RadTabKey; label: string }[]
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
          {activeTab === "CATALOG" && availableModalities.length > 0 && (
            <select
              value={modalityFilter}
              onChange={(e) => setModalityFilter(e.target.value)}
              className="text-xs rounded-lg border border-input bg-background px-2.5 py-1.5 text-foreground shadow-xs font-medium"
            >
              <option value="ALL">All Modalities</option>
              {availableModalities.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          )}

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input
              placeholder={
                activeTab === "CATALOG"
                  ? "Search imaging catalog..."
                  : "Search patient, exam, MRN..."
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
              toast.info("Refreshed radiology data");
            }}
          >
            <RefreshCw className="size-3.5" />
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === "CATALOG" ? (
        /* Radiology Catalog View */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Registered Radiology Modalities & Procedures
              </h2>
              <p className="text-xs text-muted-foreground">
                Standardized imaging examinations, clinical indications, and
                pricing
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => setIsAddCatalogModalOpen(true)}
              className="rounded-lg text-xs bg-info-subtle hover:bg-info-subtle text-info font-semibold gap-1.5"
            >
              <Plus className="size-3.5" />
              <span>Add Exam</span>
            </Button>
          </div>

          {isLoadingCatalogs ? (
            <div className="p-12 text-center text-xs text-muted-foreground">
              Loading radiology catalog...
            </div>
          ) : filteredCatalogs.length === 0 ? (
            <div className="p-12 text-center rounded-lg border border-dashed border-border bg-background">
              <Radio className="size-8 mx-auto text-muted-foreground/60 mb-2" />
              <p className="text-xs font-bold text-foreground">
                No radiology procedures found
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {searchQuery
                  ? "Try refining your search terms"
                  : "Click 'Add Exam' above to define your first radiological procedure"}
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {paginatedCatalogs.map((item) => (
                  <Card
                    key={item.id}
                    className="border-border bg-card hover:border-info transition-colors p-4 space-y-2 rounded-lg"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-xs text-foreground">
                          {item.name}
                        </h3>
                        <Badge
                          variant="outline"
                          className="font-mono text-xs mt-0.5 border-info text-info dark:text-info"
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
                          Standard Procedure
                        </span>
                      )}
                    </div>

                    <div className="pt-2 border-t border-border text-xs text-muted-foreground space-y-1">
                      <p className="flex items-center justify-between">
                        <span>Modality:</span>
                        <span className="font-semibold text-foreground">
                          {item.modality || "General Radiography"}
                        </span>
                      </p>
                      <p className="flex items-center justify-between">
                        <span>Protocol:</span>
                        <span className="font-semibold text-foreground truncate max-w-[180px]">
                          {item.description || "Routine Diagnostic Imaging"}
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
        /* Radiology Worklist Cards */
        <Card className="border-border bg-card rounded-lg">
          <CardHeader className="border-b border-border pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold text-foreground">
                  Diagnostic Imaging Requisitions
                </CardTitle>
                <CardDescription className="text-xs">
                  Modality scheduling and PACS imaging worklist
                </CardDescription>
              </div>
              <Badge variant="outline" className="font-bold text-xs">
                {radiologyOrders.length}{" "}
                {radiologyOrders.length === 1 ? "Requisition" : "Requisitions"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {isLoadingOrders ? (
              <div className="p-12 text-center text-xs text-muted-foreground">
                Loading radiology worklist...
              </div>
            ) : radiologyOrders.length === 0 ? (
              <div className="p-12 text-center rounded-lg border border-dashed border-border bg-background">
                <Radio className="size-8 mx-auto text-muted-foreground/60 mb-2" />
                <p className="text-xs font-bold text-foreground">
                  No radiology requisitions in this view
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {searchQuery
                    ? "Try clearing search terms"
                    : "Clinicians can place imaging requests from doctor consultations"}
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsOrderModalOpen(true)}
                  className="mt-3 text-xs rounded-lg gap-1.5 border-info text-info"
                >
                  <Plus className="size-3.5" />
                  <span>Place Imaging Request</span>
                </Button>
              </div>
            ) : (
              <>
                {paginatedOrders.map((rad) => {
                  const isCompleted = rad.status === "COMPLETED";

                  return (
                    <div
                      key={rad.id}
                      className="rounded-lg border border-border bg-background p-4 space-y-3 hover:border-info transition-all shadow-xs"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div
                            className={`size-10 rounded-lg flex items-center justify-center shrink-0 ${
                              isCompleted
                                ? "bg-success-subtle text-success dark:text-success"
                                : "bg-info-subtle text-info dark:text-info"
                            }`}
                          >
                            <Radio className="size-5" />
                          </div>

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold text-xs sm:text-sm text-foreground">
                                {rad.patient}
                              </h3>
                              <span className="text-xs text-muted-foreground font-mono">
                                ({rad.mrn})
                              </span>
                              <Badge
                                variant="outline"
                                className={`text-xs font-bold ${
                                  isCompleted
                                    ? "bg-success-subtle text-success dark:text-success border-success"
                                    : "bg-info-subtle text-info dark:text-info border-info"
                                }`}
                              >
                                {rad.status}
                              </Badge>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 mt-1">
                              <span className="text-xs font-bold text-info dark:text-info">
                                {rad.modality}
                              </span>
                              <span className="text-muted-foreground text-xs">
                                •
                              </span>
                              <span className="text-xs text-muted-foreground">
                                Indication:{" "}
                                <span className="font-medium text-foreground">
                                  {rad.indication}
                                </span>
                              </span>
                              <span className="text-muted-foreground text-xs">
                                •
                              </span>
                              <span className="text-xs text-muted-foreground">
                                Requested by{" "}
                                <span className="font-semibold text-foreground">
                                  {rad.doctor}
                                </span>
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right action buttons */}
                        <div className="flex flex-wrap items-center gap-2 self-end sm:self-center shrink-0">
                          <span className="text-xs text-muted-foreground flex items-center mr-2">
                            <Clock className="size-3 mr-1" />
                            {rad.ordered}
                          </span>

                          {!isCompleted ? (
                            <Button
                              size="sm"
                              className="h-8 rounded-lg bg-primary text-primary-foreground font-bold text-xs shadow-xs gap-1.5"
                              onClick={() => handleOpenReporting(rad)}
                            >
                              <Upload className="size-3.5" />
                              <span>Upload Scan & Report</span>
                            </Button>
                          ) : (
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 rounded-lg text-xs font-semibold gap-1.5 border-success text-success dark:text-success"
                                onClick={() => setViewingReport(rad)}
                              >
                                <FileText className="size-3.5 text-success" />
                                <span>View Scan & Report</span>
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 rounded-lg text-xs text-muted-foreground"
                                onClick={() => handleOpenReporting(rad)}
                              >
                                <span>Amend</span>
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* If completed, preview report summary */}
                      {isCompleted && (
                        <div className="pt-2 border-t border-border flex flex-wrap items-center justify-between text-xs bg-muted/20 px-3 py-1.5 rounded-lg">
                          <div className="flex items-center gap-2 max-w-xl truncate">
                            <span className="font-bold text-foreground">
                              Impression:
                            </span>
                            <span className="text-muted-foreground truncate">
                              {rad.resultSummary ||
                                "Radiological examination authorized"}
                            </span>
                          </div>
                          {getSafeHttpUrl(rad.reportUrl) && (
                            <a
                              href={getSafeHttpUrl(rad.reportUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-info hover:underline flex items-center gap-1 font-semibold shrink-0"
                            >
                              <ImageIcon className="size-3" />
                              Scan File Attached
                              <ExternalLink className="size-2.5" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                <AppPagination
                  page={page}
                  limit={pageSize}
                  total={radiologyOrders.length}
                  onPageChange={setPage}
                />
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Radiology Reporting & Scan Upload Dialog */}
      {activeExam && (
        <Dialog
          open={!!activeExam}
          onOpenChange={(open) => !open && setActiveExam(null)}
        >
          <DialogContent className="sm:max-w-2xl max-w-2xl w-[96vw] max-h-[90vh] flex flex-col p-0 overflow-hidden rounded-lg border-2 border-info shadow-lg bg-card">
            <DialogHeader className="bg-primary border-b border-border p-5 shrink-0 text-left">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-lg bg-info-subtle text-info dark:text-info shrink-0">
                  <Radio className="size-6" />
                </div>
                <div>
                  <DialogTitle className="text-base sm:text-lg font-bold text-foreground">
                    Radiology Reporting: {activeExam.modality}
                  </DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                    Patient:{" "}
                    <span className="font-bold text-foreground">
                      {activeExam.patient}
                    </span>{" "}
                    ({activeExam.mrn}) • Indication:{" "}
                    <span className="font-semibold text-foreground">
                      {activeExam.indication}
                    </span>
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Exam Info */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 bg-muted rounded-lg text-xs border border-border">
                <div>
                  <p className="text-xs text-muted-foreground font-semibold">
                    Referring Clinician
                  </p>
                  <p className="font-bold text-foreground truncate">
                    {activeExam.doctor}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-semibold">
                    Order Timestamp
                  </p>
                  <p className="text-foreground">{activeExam.ordered}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-semibold">
                    Procedure Indication
                  </p>
                  <p className="text-foreground truncate">
                    {activeExam.indication}
                  </p>
                </div>
              </div>

              {/* Scan File Upload */}
              <div className="space-y-2 p-4 rounded-lg border border-dashed border-info bg-info-subtle">
                <Label className="text-xs font-bold text-foreground flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Camera className="size-4 text-info" />
                    Attach Scan Image / Diagnostic Capture
                  </span>
                  {isUploadingFile && (
                    <span className="text-xs text-info flex items-center gap-1">
                      <Loader2 className="size-3 animate-spin" />
                      Uploading image...
                    </span>
                  )}
                </Label>

                <div className="flex flex-col sm:flex-row gap-3 items-center">
                  <div className="flex-1 w-full">
                    <Input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handleFileUpload}
                      disabled={isUploadingFile}
                      className="text-xs rounded-lg bg-background"
                    />
                  </div>
                  <span className="text-xs text-muted-foreground font-bold">
                    OR
                  </span>
                  <div className="flex-1 w-full">
                    <Input
                      placeholder="Paste PACS / Web Image URL..."
                      value={reportInput.reportUrl}
                      onChange={(e) =>
                        setReportInput({
                          ...reportInput,
                          reportUrl: e.target.value,
                        })
                      }
                      className="text-xs rounded-lg"
                    />
                  </div>
                </div>

                {reportInput.reportUrl && (
                  <div className="pt-2 flex items-center justify-between text-xs bg-background p-2.5 rounded-lg border border-border">
                    <div className="flex items-center gap-2 truncate max-w-sm">
                      <CheckCircle2 className="size-4 text-success shrink-0" />
                      <span className="text-muted-foreground truncate">
                        {reportInput.reportUrl}
                      </span>
                    </div>
                    <a
                      href={getSafeHttpUrl(reportInput.reportUrl) ?? "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline text-xs font-bold flex items-center gap-1 shrink-0"
                    >
                      <span>Preview Scan</span>
                      <ExternalLink className="size-3" />
                    </a>
                  </div>
                )}
              </div>

              {/* Radiological Findings */}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-foreground">
                  Systematic Radiological Findings *
                </Label>
                <Textarea
                  rows={3}
                  placeholder="e.g. Lungs are clear bilaterally with no focal consolidation or pneumothorax. Cardiothoracic silhouette is within normal limits. Costophrenic angles are sharp. Bones and soft tissues are unremarkable..."
                  value={reportInput.reportNotes}
                  onChange={(e) =>
                    setReportInput({
                      ...reportInput,
                      reportNotes: e.target.value,
                    })
                  }
                  className="text-xs rounded-lg font-mono"
                />
              </div>

              {/* Primary Impression / Conclusion */}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-foreground">
                  Primary Impression / Diagnostic Conclusion *
                </Label>
                <Input
                  placeholder="e.g. Normal chest radiograph with no acute cardiopulmonary disease."
                  value={reportInput.resultSummary}
                  onChange={(e) =>
                    setReportInput({
                      ...reportInput,
                      resultSummary: e.target.value,
                    })
                  }
                  className="text-xs rounded-lg font-bold"
                />
              </div>
            </div>

            <DialogFooter className="border-t border-border p-4 bg-muted/20 flex flex-row items-center justify-between gap-3 shrink-0">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveExam(null)}
                className="text-xs rounded-lg"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                className="bg-primary text-primary-foreground font-bold text-xs rounded-lg gap-1.5"
                disabled={uploadScanMutation.isPending || isUploadingFile}
                onClick={handleSaveReport}
              >
                <CheckCircle2 className="size-3.5" />
                <span>
                  {uploadScanMutation.isPending
                    ? "Authorizing..."
                    : "Authorize & Release Report"}
                </span>
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Official Radiology Report & Scan Viewer Modal */}
      {viewingReport && (
        <Dialog
          open={!!viewingReport}
          onOpenChange={(open) => !open && setViewingReport(null)}
        >
          <DialogContent className="sm:max-w-3xl max-w-3xl w-[96vw] max-h-[92vh] flex flex-col p-0 overflow-hidden rounded-lg border border-border shadow-lg bg-card">
            <DialogHeader className="p-4 sm:p-5 border-b border-border bg-muted shrink-0 text-left">
              <div className="flex items-center justify-between">
                <div>
                  <DialogTitle className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
                    <ShieldCheck className="size-5 text-info" />
                    <span>Official Diagnostic Radiology Report</span>
                  </DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground">
                    Authenticated diagnostic imaging study
                  </DialogDescription>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-lg text-xs gap-1.5 border-border"
                  onClick={() => window.print()}
                >
                  <Printer className="size-3.5" />
                  <span>Print Report</span>
                </Button>
              </div>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Header */}
              <div className="border-b border-border pb-4 flex justify-between items-start">
                <div>
                  <TenantLogo src={tenantSettings?.logoUrl ?? tenant?.logoUrl} alt={tenant?.name ?? "Facility logo"} width={160} height={48} className="mb-2 h-12 w-auto max-w-40" />
                  <h3 className="font-semibold text-base text-foreground tracking-tight">
                    {tenantSettings?.facilityName || tenant?.name || "VitalCore Medical Center"}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Department of Diagnostic & Interventional Radiology
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Digital PACS Diagnostic Imaging Center
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="border-info bg-info-subtle text-info dark:text-info font-bold text-xs"
                >
                  AUTHORIZED RADIOLOGY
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
                    Referring Physician
                  </p>
                  <p className="font-bold text-foreground">
                    {viewingReport.doctor}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold">
                    Examination Date
                  </p>
                  <p className="text-foreground">{viewingReport.ordered}</p>
                </div>
              </div>

              {/* Exam & Indication */}
              <div className="p-3 bg-info-subtle rounded-lg border border-info text-xs space-y-1">
                <p className="font-bold text-info dark:text-info">
                  Procedure: {viewingReport.modality}
                </p>
                <p className="text-muted-foreground">
                  Clinical Indication: {viewingReport.indication}
                </p>
              </div>

              {/* Scan Image if attached */}
              {viewingReport.reportUrl && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <ImageIcon className="size-4 text-info" />
                      Captured Radiological Scan
                    </h4>
                    <a
                      href={getSafeHttpUrl(viewingReport.reportUrl) ?? "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-info hover:underline flex items-center gap-1 font-semibold"
                    >
                      <span>Full Resolution</span>
                      <ExternalLink className="size-3" />
                    </a>
                  </div>
                  <div className="rounded-lg border border-border overflow-hidden bg-black/90 flex items-center justify-center max-h-72 p-2">
                    <img
                      src={viewingReport.reportUrl}
                      alt="Radiology Scan"
                      className="max-h-64 object-contain rounded-lg"
                    />
                  </div>
                </div>
              )}

              {/* Impression */}
              <div className="p-4 bg-muted rounded-lg border border-border text-xs space-y-2">
                <p className="font-bold text-foreground text-sm">
                  Impression & Diagnostic Interpretation:
                </p>
                <p className="text-foreground font-semibold leading-relaxed">
                  {viewingReport.resultSummary ||
                    "Radiological examination reviewed and authorized."}
                </p>
              </div>

              {/* Signature stamp */}
              <div className="pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                <div>
                  <p className="font-bold text-foreground">
                    Attending Radiologist
                  </p>
                  <p className="text-xs">
                    Board Certified Diagnostic Radiologist
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xs">
                    Authorized:{" "}
                    {viewingReport.reportedAt
                      ? new Date(viewingReport.reportedAt).toLocaleString()
                      : viewingReport.ordered}
                  </p>
                  <p className="text-xs text-info dark:text-info font-bold">
                    DIGITALLY SIGNED & VERIFIED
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

      {/* Add Catalog Item Dialog */}
      <Dialog
        open={isAddCatalogModalOpen}
        onOpenChange={setIsAddCatalogModalOpen}
      >
        <DialogContent className="sm:max-w-lg max-w-lg w-[96vw] rounded-lg border border-border shadow-lg bg-card">
          <DialogHeader className="text-left">
            <div className="flex items-center gap-2">
              <Plus className="size-5 text-info" />
              <DialogTitle className="text-base font-bold text-foreground">
                Register Radiology Examination
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-muted-foreground">
              Define a new imaging modality or diagnostic procedure in the
              hospital catalog
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs font-bold">
                  Procedure / Examination Name *
                </Label>
                <Input
                  placeholder="e.g. Chest Radiograph (PA & Lateral Views)"
                  value={newCatalog.name}
                  onChange={(e) =>
                    setNewCatalog({ ...newCatalog, name: e.target.value })
                  }
                  className="text-xs rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Procedure Code</Label>
                <Input
                  placeholder="e.g. CXR-PA (auto-generated if empty)"
                  value={newCatalog.code}
                  onChange={(e) =>
                    setNewCatalog({ ...newCatalog, code: e.target.value })
                  }
                  className="text-xs rounded-lg font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Modality Group</Label>
                <select
                  value={newCatalog.modality}
                  onChange={(e) =>
                    setNewCatalog({ ...newCatalog, modality: e.target.value })
                  }
                  className="w-full text-xs rounded-lg border border-input bg-background p-2.5 shadow-xs font-medium"
                >
                  {MODALITY_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs font-bold">
                  Protocol Description
                </Label>
                <Input
                  placeholder="e.g. Standard 2-view evaluation of pulmonary parenchyma"
                  value={newCatalog.description}
                  onChange={(e) =>
                    setNewCatalog({
                      ...newCatalog,
                      description: e.target.value,
                    })
                  }
                  className="text-xs rounded-lg"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs font-bold">
                  Standard Procedure Fee (₦)
                </Label>
                <Input
                  type="number"
                  placeholder="e.g. 15000"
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
              className="rounded-lg text-xs bg-info-subtle hover:bg-info-subtle text-info font-bold"
            >
              {createCatalogMutation.isPending
                ? "Registering..."
                : "Save Exam to Catalog"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Imaging Order Modal */}
      <DiagnosticOrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        initialType="RADIOLOGY"
        lockType={true}
        onOrderCreated={() => {
          refetchOrders();
          toast.success("Radiology imaging requisition added to worklist");
        }}
      />
    </div>
  );
}
