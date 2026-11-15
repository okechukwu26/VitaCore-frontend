"use client";

import { useState, useMemo } from "react";
import {
  Microscope,
  Radio,
  Plus,
  CheckCircle2,
  AlertCircle,
  FileText,
  Search,
  Sparkles,
  Layers,
  X,
  Loader2,
  PlusCircle,
} from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  useLabCatalogsQuery,
  useRadiologyCatalogsQuery,
} from "@/hooks/query/diagnostic";
import {
  useCreateLabOrderMutation,
  useCreateRadiologyOrderMutation,
  useCreateLabCatalogMutation,
  useCreateRadiologyCatalogMutation,
} from "@/hooks/mutation/diagnostic";
import { useEncountersQuery } from "@/hooks/query/encounters";
import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth-store";

interface DiagnosticOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  encounterId?: string;
  patientName?: string;
  patientMrn?: string;
  initialType?: "LAB" | "RADIOLOGY";
  lockType?: boolean;
  onOrderCreated?: () => void;
}

export function DiagnosticOrderModal({
  isOpen,
  onClose,
  encounterId,
  patientName,
  patientMrn,
  initialType = "LAB",
  lockType = false,
  onOrderCreated,
}: DiagnosticOrderModalProps) {
  const tenant = useAuthStore((state) => state.tenant);
  const [orderType, setOrderType] = useState<"LAB" | "RADIOLOGY">(initialType);
  const [priority, setPriority] = useState<"ROUTINE" | "URGENT" | "STAT">("ROUTINE");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCatalogIds, setSelectedCatalogIds] = useState<string[]>([]);
  const [clinicalNotes, setClinicalNotes] = useState("");
  const [selectedEncounterId, setSelectedEncounterId] = useState("");

  const { data: encountersData } = useEncountersQuery(
    { limit: 50 },
    { enabled: isOpen && !encounterId }
  );
  const encounters = encountersData?.items ?? [];

  useEffect(() => {
    if (isOpen) {
      if (initialType) setOrderType(initialType);
      setSelectedCatalogIds([]);
      setClinicalNotes("");
      setSearchQuery("");
      if (!encounterId && encounters.length > 0 && !selectedEncounterId) {
        setSelectedEncounterId(encounters[0].id);
      }
    }
  }, [isOpen, initialType, encounterId, encounters.length]);

  // On-the-fly catalog creation state
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newTestName, setNewTestName] = useState("");
  const [newTestCode, setNewTestCode] = useState("");
  const [newTestCategoryOrModality, setNewTestCategoryOrModality] = useState("");
  const [newTestSpecimenOrDesc, setNewTestSpecimenOrDesc] = useState("");
  const [newTestPrice, setNewTestPrice] = useState("");

  const {
    data: dbLabCatalogs = [],
    isLoading: isLoadingLab,
  } = useLabCatalogsQuery(tenant?.id, { enabled: isOpen && orderType === "LAB" });

  const {
    data: dbRadCatalogs = [],
    isLoading: isLoadingRad,
  } = useRadiologyCatalogsQuery(tenant?.id, { enabled: isOpen && orderType === "RADIOLOGY" });

  const isLoadingCatalogs = orderType === "LAB" ? isLoadingLab : isLoadingRad;

  const createLabOrderMutation = useCreateLabOrderMutation();
  const createRadiologyOrderMutation = useCreateRadiologyOrderMutation();
  const createLabCatalogMutation = useCreateLabCatalogMutation();
  const createRadiologyCatalogMutation = useCreateRadiologyCatalogMutation();

  const isCreatingCatalog = createLabCatalogMutation.isPending || createRadiologyCatalogMutation.isPending;

  // Real DB catalog items only - no dummy fallback data
  const availableItems = useMemo(() => {
    const source = orderType === "LAB" ? dbLabCatalogs : dbRadCatalogs;
    if (!searchQuery.trim()) return source;
    const q = searchQuery.toLowerCase();
    return source.filter((item: any) =>
      (item.name && item.name.toLowerCase().includes(q)) ||
      (item.code && item.code.toLowerCase().includes(q)) ||
      (item.category && item.category.toLowerCase().includes(q)) ||
      (item.modality && item.modality.toLowerCase().includes(q))
    );
  }, [orderType, dbLabCatalogs, dbRadCatalogs, searchQuery]);

  function autoGenerateCode(name: string, prefix: "LAB" | "RADIOLOGY"): string {
    const initials = name
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .trim()
      .split(/\s+/)
      .map((w) => w[0]?.toUpperCase())
      .filter(Boolean)
      .join("")
      .slice(0, 5);
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const prefixCode = prefix === "LAB" ? "LAB" : "RAD";
    return initials ? `${initials}-${randomSuffix}` : `${prefixCode}-${randomSuffix}`;
  }

  async function handleCreateCatalogOnTheFly() {
    const trimmedName = newTestName.trim();
    if (!trimmedName) {
      toast.error(`Please enter a name for the ${orderType === "LAB" ? "lab test" : "radiology exam"}`);
      return;
    }

    const codeToUse = newTestCode.trim() || autoGenerateCode(trimmedName, orderType);
    const parsedPrice = newTestPrice ? parseFloat(newTestPrice) : 0;
    const priceVal = isNaN(parsedPrice) ? 0 : parsedPrice;

    try {
      if (orderType === "LAB") {
        const created = await createLabCatalogMutation.mutateAsync({
          name: trimmedName,
          code: codeToUse,
          category: newTestCategoryOrModality.trim() || "Clinical Pathology",
          specimenType: newTestSpecimenOrDesc.trim() || "Blood Sample",
          price: priceVal,
        });

        if (created?.id) {
          setSelectedCatalogIds((prev) => (prev.includes(created.id) ? prev : [...prev, created.id]));
        }
      } else {
        const created = await createRadiologyCatalogMutation.mutateAsync({
          name: trimmedName,
          code: codeToUse,
          modality: newTestCategoryOrModality.trim() || "General Radiography",
          description: newTestSpecimenOrDesc.trim() || "Diagnostic Imaging",
          price: priceVal,
        });

        if (created?.id) {
          setSelectedCatalogIds((prev) => (prev.includes(created.id) ? prev : [...prev, created.id]));
        }
      }

      // Reset on-the-fly form
      setNewTestName("");
      setNewTestCode("");
      setNewTestCategoryOrModality("");
      setNewTestSpecimenOrDesc("");
      setNewTestPrice("");
      setIsCreatingNew(false);
      setSearchQuery("");
    } catch {
      // Error handled by mutation onError callback
    }
  }

  function handleToggleSelect(id: string) {
    setSelectedCatalogIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  }

  function handleSwitchType(type: "LAB" | "RADIOLOGY") {
    setOrderType(type);
    setSelectedCatalogIds([]);
    setSearchQuery("");
    setIsCreatingNew(false);
    setNewTestName("");
    setNewTestCode("");
    setNewTestCategoryOrModality("");
    setNewTestSpecimenOrDesc("");
    setNewTestPrice("");
  }

  function handleOpenCreateWithSearch() {
    setNewTestName(searchQuery.trim());
    setIsCreatingNew(true);
  }

  function handleSubmit() {
    const activeEncId = encounterId || selectedEncounterId;
    if (!activeEncId) {
      toast.error("Please select a patient / clinical encounter to place diagnostic orders");
      return;
    }

    if (selectedCatalogIds.length === 0) {
      toast.error("Please select at least one test or procedure to order");
      return;
    }

    const payloadNotes = `Priority: ${priority}${clinicalNotes.trim() ? ` • Indication: ${clinicalNotes.trim()}` : ""}`;

    if (orderType === "LAB") {
      createLabOrderMutation.mutate(
        {
          encounterId: activeEncId,
          notes: payloadNotes,
          testCatalogIds: selectedCatalogIds,
        },
        {
          onSuccess: () => {
            onClose();
            onOrderCreated?.();
          },
        }
      );
    } else {
      createRadiologyOrderMutation.mutate(
        {
          encounterId: activeEncId,
          notes: payloadNotes,
          testCatalogIds: selectedCatalogIds,
        },
        {
          onSuccess: () => {
            onClose();
            onOrderCreated?.();
          },
        }
      );
    }
  }

  const isPending = createLabOrderMutation.isPending || createRadiologyOrderMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-3xl max-w-3xl w-[96vw] max-h-[92vh] flex flex-col p-0 overflow-hidden rounded-lg border border-border shadow-lg bg-card">
        {/* Header */}
        <DialogHeader className="bg-primary border-b border-border p-4 sm:p-5 shrink-0 text-left">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className={`flex size-10 items-center justify-center rounded-lg ${orderType === "LAB" ? "bg-warning-subtle text-warning dark:text-warning" : "bg-info-subtle text-info dark:text-info"}`}>
                {orderType === "LAB" ? <Microscope className="size-5" /> : <Radio className="size-5" />}
              </div>
              <div>
                <DialogTitle className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
                  <span>{orderType === "LAB" ? "Laboratory Order Requisition" : "Radiology Imaging Requisition"}</span>
                  <Badge variant="outline" className={`text-xs ${orderType === "LAB" ? "border-warning bg-warning-subtle text-warning dark:text-warning" : "border-info bg-info-subtle text-info dark:text-info"}`}>
                    {orderType === "LAB" ? "Pathology & Lab" : "Imaging & Radiology"}
                  </Badge>
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  {patientName ? (
                    <>Order investigations for <span className="font-semibold text-foreground">{patientName}</span> {patientMrn ? `(MRN: ${patientMrn})` : ""}</>
                  ) : (
                    "Place diagnostic test and imaging requisitions for patient care"
                  )}
                </DialogDescription>
              </div>
            </div>
            {encounterId && (
              <Badge variant="secondary" className="font-mono text-xs self-start sm:self-center">
                Enc #{encounterId.slice(0, 8)}
              </Badge>
            )}
          </div>
        </DialogHeader>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Encounter Selection if not pre-passed */}
          {!encounterId && (
            <div className="space-y-1.5 p-3.5 rounded-lg border border-border bg-muted/40">
              <Label className="text-xs font-bold text-foreground flex items-center justify-between">
                <span>Select Patient & Clinical Encounter *</span>
                {encounters.length > 0 && (
                  <span className="text-xs text-muted-foreground font-normal">
                    {encounters.length} clinical encounter(s) available
                  </span>
                )}
              </Label>
              {encounters.length === 0 ? (
                <p className="text-xs text-warning dark:text-warning font-medium py-1">
                  No active clinical encounters found in system. Please register or start an encounter for a patient first.
                </p>
              ) : (
                <select
                  value={selectedEncounterId}
                  onChange={(e) => setSelectedEncounterId(e.target.value)}
                  className="w-full text-xs rounded-lg border border-input bg-background p-2.5 shadow-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="">-- Choose Patient / Clinical Encounter --</option>
                  {encounters.map((enc) => (
                    <option key={enc.id} value={enc.id}>
                      {enc.patient ? `${enc.patient.firstName} ${enc.patient.lastName} (MRN: ${enc.patient.medicalRecordNo || "N/A"})` : "Patient"} - {enc.type} ({enc.status})
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* Category Tabs: LAB vs RADIOLOGY */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            {!lockType ? (
              <div className="flex items-center gap-2 p-1 bg-muted/60 rounded-lg w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handleSwitchType("LAB")}
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${orderType === "LAB"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                  <Microscope className="size-3.5 text-warning" />
                  Laboratory Requisition
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchType("RADIOLOGY")}
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${orderType === "RADIOLOGY"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                  <Radio className="size-3.5 text-info" />
                  Radiology & Imaging
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={`text-xs px-3 py-1 font-bold ${orderType === "LAB" ? "border-warning bg-warning-subtle text-warning dark:text-warning" : "border-info bg-info-subtle text-info dark:text-info"}`}>
                  {orderType === "LAB" ? <Microscope className="size-3.5 mr-1 text-warning" /> : <Radio className="size-3.5 mr-1 text-info" />}
                  {orderType === "LAB" ? "Laboratory Suite Requisition" : "Radiology & Imaging Requisition"}
                </Badge>
              </div>
            )}

            {/* Priority Selector */}
            <div className="flex items-center gap-1.5 self-start sm:self-auto">
              <span className="text-xs font-semibold text-muted-foreground">Priority:</span>
              {(["ROUTINE", "URGENT", "STAT"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold border transition-all ${priority === p
                      ? p === "STAT"
                        ? "bg-destructive-subtle text-white border-destructive animate-pulse"
                        : p === "URGENT"
                          ? "bg-warning-subtle text-white border-warning"
                          : "bg-info-subtle text-white border-info"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                    }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar & On-the-fly Create Trigger */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
              <Input
                placeholder={`Search database ${orderType === "LAB" ? "lab panels (e.g. CBC, Malaria, LFT)" : "radiology scans (e.g. Chest X-Ray, Ultrasound)"}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 text-xs rounded-lg"
              />
            </div>
            <Button
              type="button"
              variant={isCreatingNew ? "secondary" : "outline"}
              size="sm"
              onClick={() => setIsCreatingNew((prev) => !prev)}
              className="text-xs rounded-lg gap-1.5 shrink-0 border-dashed border-primary text-primary hover:bg-accent"
            >
              {isCreatingNew ? <X className="size-3.5" /> : <Plus className="size-3.5" />}
              <span>{isCreatingNew ? "Close Creator" : orderType === "LAB" ? "New Lab Test" : "New Radiology Exam"}</span>
            </Button>
          </div>

          {/* On-The-Fly Catalog Creation Card */}
          {isCreatingNew && (
            <div className="p-4 rounded-lg border border-primary bg-accent space-y-3.5 shadow-sm animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="size-6 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                    <Sparkles className="size-3.5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      Create {orderType === "LAB" ? "Laboratory Test" : "Radiology Examination"} in Database
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Saved to tenant database catalog and auto-selected for this patient requisition.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreatingNew(false)}
                  className="text-muted-foreground hover:text-foreground p-1 rounded-md"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                <div className="space-y-1 sm:col-span-2">
                  <Label className="text-xs font-semibold text-foreground">
                    {orderType === "LAB" ? "Test Name" : "Examination / Scan Name"} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    placeholder={orderType === "LAB" ? "e.g. Serum Ferritin or Troponin-I" : "e.g. Chest X-Ray (PA View) or Pelvic Ultrasound"}
                    value={newTestName}
                    onChange={(e) => setNewTestName(e.target.value)}
                    className="h-8 text-xs rounded-lg"
                    autoFocus
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-foreground">
                    Code <span className="text-muted-foreground text-xs font-normal">(Auto if blank)</span>
                  </Label>
                  <Input
                    placeholder={orderType === "LAB" ? "e.g. FERR or TROP-I" : "e.g. CXR-PA or US-PELV"}
                    value={newTestCode}
                    onChange={(e) => setNewTestCode(e.target.value.toUpperCase())}
                    className="h-8 text-xs rounded-lg uppercase"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-foreground">
                    {orderType === "LAB" ? "Category" : "Modality"}
                  </Label>
                  <Input
                    placeholder={orderType === "LAB" ? "e.g. Chemical Pathology" : "e.g. General Radiography / CT"}
                    value={newTestCategoryOrModality}
                    onChange={(e) => setNewTestCategoryOrModality(e.target.value)}
                    className="h-8 text-xs rounded-lg"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-foreground">
                    {orderType === "LAB" ? "Specimen Type" : "Body Site / Protocol"}
                  </Label>
                  <Input
                    placeholder={orderType === "LAB" ? "e.g. Whole Blood (EDTA), Serum" : "e.g. Chest, Abdomen, Brain"}
                    value={newTestSpecimenOrDesc}
                    onChange={(e) => setNewTestSpecimenOrDesc(e.target.value)}
                    className="h-8 text-xs rounded-lg"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-foreground">
                    Price (₦) <span className="text-muted-foreground text-xs font-normal">(Optional)</span>
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={newTestPrice}
                    onChange={(e) => setNewTestPrice(e.target.value)}
                    className="h-8 text-xs rounded-lg"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsCreatingNew(false)}
                  className="h-8 text-xs rounded-lg"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={isCreatingCatalog || !newTestName.trim()}
                  onClick={handleCreateCatalogOnTheFly}
                  className="h-8 text-xs rounded-lg bg-primary text-primary-foreground font-semibold gap-1.5 shadow-sm"
                >
                  {isCreatingCatalog ? (
                    <>
                      <Loader2 className="size-3 animate-spin" />
                      <span>Saving to DB...</span>
                    </>
                  ) : (
                    <>
                      <PlusCircle className="size-3.5" />
                      <span>Create & Select</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Catalog Checkbox List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold text-foreground uppercase tracking-wider">
                Select Investigations ({selectedCatalogIds.length} selected)
              </Label>
              {selectedCatalogIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedCatalogIds([])}
                  className="text-xs font-semibold text-muted-foreground hover:text-destructive"
                >
                  Clear Selection
                </button>
              )}
            </div>

            {isLoadingCatalogs ? (
              <div className="flex flex-col items-center justify-center p-8 rounded-lg border border-border bg-background/40 gap-2">
                <Loader2 className="size-5 animate-spin text-muted-foreground" />
                <p className="text-xs text-muted-foreground font-medium">
                  Loading investigations from database...
                </p>
              </div>
            ) : availableItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 rounded-lg border border-dashed border-border bg-background/40 text-center gap-3">
                <div className="size-10 rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
                  {orderType === "LAB" ? <Microscope className="size-5" /> : <Radio className="size-5" />}
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground">
                    {searchQuery.trim()
                      ? `No tests found matching "${searchQuery}"`
                      : `No ${orderType === "LAB" ? "laboratory tests" : "radiology examinations"} in database catalog`}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 max-w-sm">
                    {searchQuery.trim()
                      ? "You can create this item immediately on the fly to order it for this patient."
                      : "Create catalog items on the fly using the button below to register them in the system."}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={searchQuery.trim() ? handleOpenCreateWithSearch : () => setIsCreatingNew(true)}
                  className="text-xs rounded-lg gap-1.5 border-primary text-primary hover:bg-accent"
                >
                  <Plus className="size-3.5" />
                  <span>
                    {searchQuery.trim()
                      ? `Create "${searchQuery.trim()}" on the fly`
                      : `Create First ${orderType === "LAB" ? "Lab Test" : "Radiology Exam"}`}
                  </span>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto p-1 border border-border rounded-lg bg-background/40">
                {availableItems.map((item: any) => {
                  const isSelected = selectedCatalogIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleToggleSelect(item.id)}
                      className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${isSelected
                          ? "border-primary bg-accent shadow-xs"
                          : "border-border bg-card hover:border-border hover:bg-muted/40"
                        }`}
                    >
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => handleToggleSelect(item.id)}
                        className="mt-0.5 rounded-md"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-bold text-foreground truncate">{item.name}</p>
                          <Badge variant="outline" className="text-xs font-mono shrink-0">
                            {item.code}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between gap-2 mt-0.5">
                          <p className="text-xs text-muted-foreground truncate">
                            {item.specimen || item.specimenType || item.modality || item.category || item.description || "Database Catalog Item"}
                          </p>
                          {item.price > 0 && (
                            <span className="text-xs font-mono font-semibold text-success dark:text-success shrink-0">
                              ₦{Number(item.price).toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Clinical Indication / Notes */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground">
              Clinical Indication / Diagnostic Questions
            </Label>
            <Textarea
              rows={2}
              placeholder="e.g. Evaluate persistent fever and cough for 4 days. Rule out bacterial pneumonia or acute malaria."
              value={clinicalNotes}
              onChange={(e) => setClinicalNotes(e.target.value)}
              className="text-xs rounded-lg"
            />
          </div>
        </div>

        {/* Footer */}
        <DialogFooter className="border-t border-border p-4 bg-muted/20 flex flex-row items-center justify-between gap-3 shrink-0">
          <p className="text-xs text-muted-foreground hidden sm:block">
            Requisition will route directly to the {orderType === "LAB" ? "Laboratory" : "Radiology"} worklist
          </p>
          <div className="flex items-center gap-2 ml-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-xs rounded-lg"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isPending || selectedCatalogIds.length === 0}
              onClick={handleSubmit}
              className="bg-primary text-white font-semibold text-xs rounded-lg gap-1.5"
            >
              <CheckCircle2 className="size-3.5" />
              <span>
                {isPending
                  ? "Requisitioning..."
                  : `Order ${selectedCatalogIds.length} Test${selectedCatalogIds.length === 1 ? "" : "s"}`}
              </span>
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
