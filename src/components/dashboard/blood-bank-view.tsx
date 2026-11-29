"use client";

import { useState } from "react";
import {
  HeartPulse,
  Plus,
  Search,
  AlertCircle,
  CheckCircle2,
  Droplet,
  ArrowRightLeft,
  Clock,
  Check,
  Ban,
  PackageCheck,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import {
  useBloodInventoryQuery,
  useBloodUnitsQuery,
  useCrossmatchRequestsQuery,
} from "@/hooks/query/operations";
import { usePatientsQuery } from "@/hooks/query/patient";
import { useDebouncedValue } from "@/hooks/query/useDebounceSearch";
import { AppPagination } from "@/components/dashboard/_components/AppPagination";
import {
  useLogBloodUnitMutation,
  useRequestCrossmatchMutation,
  useUpdateCrossmatchStatusMutation,
} from "@/hooks/mutation/operations";
import type { BloodUnit, CrossmatchRequest } from "@/lib/api/blood-bank";

const ACTIVE_TAB_CLASSES =
  "data-[state=active]:!bg-[#2E6C7C] data-[state=active]:!text-white data-[state=active]:shadow-sm";

export function BloodBankView() {
  const [activeTab, setActiveTab] = useState<"units" | "crossmatches">("units");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGroupFilter, setSelectedGroupFilter] = useState<string>("ALL");
  const [unitsPage, setUnitsPage] = useState(1);
  const [crossmatchesPage, setCrossmatchesPage] = useState(1);
  const pageSize = 10;

  const debouncedSearch = useDebouncedValue(searchQuery, 350);

  const [isLogUnitOpen, setIsLogUnitOpen] = useState(false);
  const [isCrossmatchOpen, setIsCrossmatchOpen] = useState(false);

  const [unitForm, setUnitForm] = useState({
    bloodGroup: "O+",
    donorName: "",
    screenedTests: "HIV (-), Hep B (-), Hep C (-), VDRL (-)",
    storageLocation: "Blood Bank Refrigerator A1",
  });

  const [crossmatchForm, setCrossmatchForm] = useState({
    patientId: "",
    patientName: "",
    mrn: "",
    bloodGroup: "O+",
    requiredUnits: 1,
    urgency: "ROUTINE",
    indication: "",
  });

  const { data: inventory = [], isLoading: isInventoryLoading } =
    useBloodInventoryQuery();
  const { data: units = [], isLoading: isUnitsLoading } = useBloodUnitsQuery({
    search: debouncedSearch || undefined,
    bloodGroup: selectedGroupFilter !== "ALL" ? selectedGroupFilter : undefined,
  });
  const { data: crossmatches = [], isLoading: isCrossmatchesLoading } =
    useCrossmatchRequestsQuery({
      search: debouncedSearch || undefined,
    });
  const { data: patients = [] } = usePatientsQuery();

  const totalUnitsCount = units.length;
  const paginatedUnits = units.slice(
    (unitsPage - 1) * pageSize,
    unitsPage * pageSize,
  );

  const totalCrossmatchesCount = crossmatches.length;
  const paginatedCrossmatches = crossmatches.slice(
    (crossmatchesPage - 1) * pageSize,
    crossmatchesPage * pageSize,
  );

  const logUnitMutation = useLogBloodUnitMutation();
  const requestCrossmatchMutation = useRequestCrossmatchMutation();
  const updateCrossmatchMutation = useUpdateCrossmatchStatusMutation();

  const totalUnits = inventory.reduce(
    (acc, item) => acc + (Number(item.availableUnits) || 0),
    0,
  );
  const criticalGroups = inventory.filter(
    (item) =>
      item.status === "CRITICAL" ||
      item.status === "CRITICAL_LOW" ||
      item.availableUnits <= item.criticalThreshold,
  );
  const pendingCrossmatches = crossmatches.filter(
    (c) => c.status === "PENDING",
  );

  function handleLogUnit(e: React.FormEvent) {
    e.preventDefault();
    if (!unitForm.donorName) {
      toast.error("Please enter donor name or donor ID");
      return;
    }

    logUnitMutation.mutate(
      {
        ...unitForm,
        collectionDate: new Date().toISOString(),
        expiryDate: new Date(Date.now() + 35 * 86400000).toISOString(),
      },
      {
        onSuccess: () => {
          setIsLogUnitOpen(false);
          setUnitForm({
            bloodGroup: "O+",
            donorName: "",
            screenedTests: "HIV (-), Hep B (-), Hep C (-), VDRL (-)",
            storageLocation: "Blood Bank Refrigerator A1",
          });
        },
      },
    );
  }

  function handleRequestCrossmatch(e: React.FormEvent) {
    e.preventDefault();
    if (!crossmatchForm.patientName || !crossmatchForm.indication) {
      toast.error("Please select a patient and provide transfusion indication");
      return;
    }

    requestCrossmatchMutation.mutate(
      {
        ...crossmatchForm,
        requiredUnits: Number(crossmatchForm.requiredUnits) || 1,
        urgency: crossmatchForm.urgency as any,
      },
      {
        onSuccess: () => {
          setIsCrossmatchOpen(false);
          setCrossmatchForm({
            patientId: "",
            patientName: "",
            mrn: "",
            bloodGroup: "O+",
            requiredUnits: 1,
            urgency: "ROUTINE",
            indication: "",
          });
        },
      },
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <HeartPulse className="size-6 text-destructive" />
            Blood Bank & Transfusion Services
          </h1>
          <p className="text-sm text-muted-foreground">
            Monitor real-time blood group stock levels, donor intake registry,
            compatibility crossmatch requests, and emergency transfusions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setIsCrossmatchOpen(true)}
            className="gap-1.5"
          >
            <ArrowRightLeft className="size-4 text-destructive" />
            Request Crossmatch
          </Button>
          <Button
            onClick={() => setIsLogUnitOpen(true)}
            className="gap-2 bg-primary text-primary-foreground"
          >
            <Plus className="size-4" />
            Log Blood Unit
          </Button>
        </div>
      </div>

      {/* Critical Stock Alert Banner */}
      {criticalGroups.length > 0 && (
        <Card className="border-destructive bg-destructive-subtle">
          <CardContent className="p-3.5 flex items-center gap-3 text-xs text-destructive dark:text-destructive font-semibold">
            <AlertCircle className="size-5 shrink-0 text-destructive animate-pulse" />
            <span>
              Critical low reserve alert for blood groups:{" "}
              {criticalGroups.map((g) => g.bloodGroup).join(", ")}. Immediate
              voluntary donor drives or partner hospital transfer recommended.
            </span>
          </CardContent>
        </Card>
      )}

      {/* Overview Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Total Verified Units
              </p>
              <p className="text-2xl font-semibold text-foreground mt-1">
                {totalUnits} Units
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-destructive-subtle text-destructive">
              <Droplet className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Critical Blood Types
              </p>
              <p className="text-2xl font-semibold text-destructive mt-1">
                {criticalGroups.length} Groups
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-destructive-subtle text-destructive">
              <AlertCircle className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Pending Crossmatches
              </p>
              <p className="text-2xl font-semibold text-warning mt-1">
                {pendingCrossmatches.length} Orders
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-warning-subtle text-warning">
              <Clock className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Active Units in Registry
              </p>
              <p className="text-2xl font-semibold text-success mt-1">
                {units.length} Units
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-success-subtle text-success">
              <CheckCircle2 className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Blood Group Matrix Cards */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Blood Group Reserves Matrix • Click to Filter Registry
          </p>
          {selectedGroupFilter !== "ALL" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedGroupFilter("ALL")}
              className="text-xs h-6 px-2 text-primary"
            >
              Clear Filter ({selectedGroupFilter})
            </Button>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-8">
          {inventory.map((item) => {
            const isCritical =
              item.status === "CRITICAL" ||
              item.status === "CRITICAL_LOW" ||
              item.availableUnits <= item.criticalThreshold;
            const isLow =
              item.status === "LOW" ||
              (!isCritical &&
                item.availableUnits <= item.criticalThreshold + 1);
            const isSelected = selectedGroupFilter === item.bloodGroup;

            return (
              <button
                key={item.bloodGroup}
                type="button"
                onClick={() =>
                  setSelectedGroupFilter((prev) =>
                    prev === item.bloodGroup ? "ALL" : item.bloodGroup,
                  )
                }
                className={`text-center p-3 rounded-lg transition-all cursor-pointer border-t-4 ${
                  isSelected
                    ? "ring-2 ring-primary scale-105"
                    : "hover:scale-102"
                } ${
                  isCritical
                    ? "border-t-rose-600 bg-destructive-subtle"
                    : isLow
                      ? "border-t-amber-500 bg-warning-subtle"
                      : "border-t-emerald-500 bg-card"
                }`}
              >
                <span className="font-semibold text-lg text-foreground block">
                  {item.bloodGroup}
                </span>
                <p className="text-2xl font-black mt-1 text-foreground">
                  {item.availableUnits}
                </p>
                <p className="text-xs text-muted-foreground uppercase font-semibold">
                  Units Avail
                </p>
                <Badge
                  variant="outline"
                  className={`mt-2 text-[8px] px-1 py-0 font-bold uppercase ${
                    isCritical
                      ? "bg-destructive-subtle text-destructive border-destructive"
                      : isLow
                        ? "bg-warning-subtle text-warning border-warning"
                        : "bg-success-subtle text-success border-success"
                  }`}
                >
                  {item.status.replace("_", " ")}
                </Badge>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Tabs: Units Registry & Crossmatch Orders */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as any)}
        className="!flex !flex-col w-full gap-4"
      >
        {/* Column layout: tabs on top, search below */}
        <div className="flex w-full flex-col gap-3">
          <TabsList className="bg-muted p-1 rounded-lg w-full h-auto">
            <TabsTrigger
              value="units"
              className={`flex-1 text-xs rounded-lg px-3 py-2 ${ACTIVE_TAB_CLASSES}`}
            >
              Units Registry ({units.length})
            </TabsTrigger>
            <TabsTrigger
              value="crossmatches"
              className={`flex-1 text-xs rounded-lg px-3 py-2 ${ACTIVE_TAB_CLASSES}`}
            >
              Crossmatch & Transfusion Orders ({crossmatches.length})
            </TabsTrigger>
          </TabsList>

          <div className="relative w-full">
            <Search className="absolute left-3 top-2.5 size-3.5 text-muted-foreground" />
            <Input
              placeholder={
                activeTab === "units"
                  ? "Search unit #, donor, fridge..."
                  : "Search patient, MRN, clinician..."
              }
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setUnitsPage(1);
                setCrossmatchesPage(1);
              }}
              className="pl-8 h-8 text-xs rounded-lg"
            />
          </div>
        </div>

        {/* Tab 1: Units Registry */}
        <TabsContent value="units" className="m-0 w-full">
          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">
                    Blood Bank Unit Registry
                  </CardTitle>
                  <CardDescription className="text-xs text-muted-foreground">
                    {totalUnitsCount} verified blood unit
                    {totalUnitsCount === 1 ? "" : "s"} stored in medical
                    refrigerators
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border bg-muted text-muted-foreground font-semibold">
                    <tr>
                      <th className="px-4 py-3">Unit Number</th>
                      <th className="px-4 py-3">Blood Group</th>
                      <th className="px-4 py-3">Donor / Source</th>
                      <th className="px-4 py-3">Collection Date</th>
                      <th className="px-4 py-3">Expiry Date</th>
                      <th className="px-4 py-3">Screening Results</th>
                      <th className="px-4 py-3">Storage Location</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {isUnitsLoading ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="py-10 text-center text-muted-foreground"
                        >
                          Loading blood unit inventory...
                        </td>
                      </tr>
                    ) : paginatedUnits.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="py-12 text-center text-muted-foreground"
                        >
                          <Droplet className="mx-auto size-8 text-muted-foreground/40 mb-2" />
                          No blood units found matching your search.
                        </td>
                      </tr>
                    ) : (
                      paginatedUnits.map((unit) => (
                        <tr
                          key={unit.unitNumber}
                          className="hover:bg-muted transition-colors"
                        >
                          <td className="px-4 py-3 font-mono font-bold text-foreground">
                            {unit.unitNumber}
                          </td>
                          <td className="px-4 py-3 font-semibold text-destructive text-sm">
                            {unit.bloodGroup}
                          </td>
                          <td className="px-4 py-3 text-foreground">
                            {unit.donorName}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {new Date(unit.collectionDate).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {new Date(unit.expiryDate).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3 text-success dark:text-success font-medium text-xs">
                            {unit.screenedTests}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {unit.storageLocation}
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant="outline"
                              className={
                                unit.status === "AVAILABLE"
                                  ? "bg-success-subtle text-success border-success"
                                  : "bg-info-subtle text-info border-purple-500/30"
                              }
                            >
                              {unit.status}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {totalUnitsCount > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-border text-xs text-muted-foreground">
                  <span>
                    Showing{" "}
                    {Math.min((unitsPage - 1) * pageSize + 1, totalUnitsCount)}{" "}
                    to {Math.min(unitsPage * pageSize, totalUnitsCount)} of{" "}
                    {totalUnitsCount} units
                  </span>
                  <AppPagination
                    page={unitsPage}
                    limit={pageSize}
                    total={totalUnitsCount}
                    onPageChange={setUnitsPage}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Crossmatch & Transfusion Orders */}
        <TabsContent value="crossmatches" className="m-0 w-full">
          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">
                Crossmatch & Compatibility Worklist
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                Transfusion requests ordered by attending physicians awaiting
                laboratory crossmatch verification or release
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border bg-muted text-muted-foreground font-semibold">
                    <tr>
                      <th className="px-4 py-3">Request ID</th>
                      <th className="px-4 py-3">Patient & MRN</th>
                      <th className="px-4 py-3">Blood Group & Units</th>
                      <th className="px-4 py-3">Urgency</th>
                      <th className="px-4 py-3">Clinical Indication</th>
                      <th className="px-4 py-3">Ordering Clinician</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {isCrossmatchesLoading ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="py-10 text-center text-muted-foreground"
                        >
                          Loading crossmatch requests...
                        </td>
                      </tr>
                    ) : paginatedCrossmatches.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="py-12 text-center text-muted-foreground"
                        >
                          <ArrowRightLeft className="mx-auto size-8 text-muted-foreground/40 mb-2" />
                          No compatibility crossmatch requests on file.
                        </td>
                      </tr>
                    ) : (
                      paginatedCrossmatches.map((cm) => (
                        <tr
                          key={cm.id}
                          className="hover:bg-muted transition-colors"
                        >
                          <td className="px-4 py-3 font-mono font-bold text-foreground">
                            {cm.id}
                          </td>
                          <td className="px-4 py-3 font-semibold text-foreground">
                            {cm.patientName}
                            <span className="block text-xs text-muted-foreground font-mono">
                              {cm.mrn}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-semibold text-destructive">
                              {cm.bloodGroup}
                            </span>
                            <span className="text-muted-foreground block text-xs">
                              {cm.unitsRequested || cm.requiredUnits || 1}{" "}
                              Unit(s)
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant="outline"
                              className={
                                cm.urgency === "STAT_EMERGENCY" ||
                                cm.urgency === "EMERGENCY_STAT"
                                  ? "bg-destructive-subtle text-destructive border-destructive animate-pulse font-bold"
                                  : cm.urgency === "URGENT"
                                    ? "bg-warning-subtle text-warning dark:text-warning border-warning"
                                    : "bg-info-subtle text-info dark:text-info border-info"
                              }
                            >
                              {cm.urgency.replace("_", " ")}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-foreground max-w-[200px] truncate">
                            {cm.indication || "Transfusion support"}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {cm.requestingDoctor || "Attending Physician"}
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant="outline"
                              className={
                                cm.status === "COMPATIBLE"
                                  ? "bg-success-subtle text-success border-success"
                                  : cm.status === "ISSUED"
                                    ? "bg-info-subtle text-info border-purple-500/30"
                                    : cm.status === "CANCELLED"
                                      ? "bg-muted text-muted-foreground border-border"
                                      : "bg-warning-subtle text-warning border-warning"
                              }
                            >
                              {cm.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {cm.status === "PENDING" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 px-2 text-xs gap-1 text-success border-success hover:bg-success-subtle"
                                  disabled={updateCrossmatchMutation.isPending}
                                  onClick={() =>
                                    updateCrossmatchMutation.mutate({
                                      id: cm.id,
                                      status: "COMPATIBLE",
                                    })
                                  }
                                >
                                  <Check className="size-3" />
                                  Compatible
                                </Button>
                              )}
                              {cm.status === "COMPATIBLE" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 px-2 text-xs gap-1 text-info border-purple-500/30 hover:bg-info-subtle"
                                  disabled={updateCrossmatchMutation.isPending}
                                  onClick={() =>
                                    updateCrossmatchMutation.mutate({
                                      id: cm.id,
                                      status: "ISSUED",
                                    })
                                  }
                                >
                                  <PackageCheck className="size-3" />
                                  Issue Units
                                </Button>
                              )}
                              {cm.status !== "ISSUED" &&
                                cm.status !== "CANCELLED" && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 px-1.5 text-xs text-muted-foreground hover:text-destructive"
                                    disabled={
                                      updateCrossmatchMutation.isPending
                                    }
                                    onClick={() =>
                                      updateCrossmatchMutation.mutate({
                                        id: cm.id,
                                        status: "CANCELLED",
                                      })
                                    }
                                  >
                                    <Ban className="size-3" />
                                  </Button>
                                )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {totalCrossmatchesCount > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-border text-xs text-muted-foreground">
                  <span>
                    Showing{" "}
                    {Math.min(
                      (crossmatchesPage - 1) * pageSize + 1,
                      totalCrossmatchesCount,
                    )}{" "}
                    to{" "}
                    {Math.min(
                      crossmatchesPage * pageSize,
                      totalCrossmatchesCount,
                    )}{" "}
                    of {totalCrossmatchesCount} requests
                  </span>
                  <AppPagination
                    page={crossmatchesPage}
                    limit={pageSize}
                    total={totalCrossmatchesCount}
                    onPageChange={setCrossmatchesPage}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Log Unit Modal */}
      <Dialog open={isLogUnitOpen} onOpenChange={setIsLogUnitOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleLogUnit}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-destructive">
                <Droplet className="size-5" />
                Log Blood Unit Intake
              </DialogTitle>
              <DialogDescription>
                Register newly screened and donated blood units into hospital
                storage.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Blood Group *</Label>
                  <Select
                    value={unitForm.bloodGroup}
                    onValueChange={(val) =>
                      setUnitForm({ ...unitForm, bloodGroup: val })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["O+", "A+", "B+", "AB+", "O-", "A-", "B-", "AB-"].map(
                        (bg) => (
                          <SelectItem key={bg} value={bg}>
                            {bg}
                          </SelectItem>
                        ),
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Donor Name / ID *</Label>
                  <Input
                    placeholder="e.g. Tunde Bakare"
                    value={unitForm.donorName}
                    onChange={(e) =>
                      setUnitForm({ ...unitForm, donorName: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Screening Panel Results</Label>
                <Input
                  value={unitForm.screenedTests}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, screenedTests: e.target.value })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label>Storage Refrigerator</Label>
                <Input
                  value={unitForm.storageLocation}
                  onChange={(e) =>
                    setUnitForm({
                      ...unitForm,
                      storageLocation: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsLogUnitOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={logUnitMutation.isPending}
                className="bg-destructive-subtle hover:bg-destructive-subtle text-destructive"
              >
                Log Blood Unit
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Crossmatch Modal */}
      <Dialog open={isCrossmatchOpen} onOpenChange={setIsCrossmatchOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleRequestCrossmatch}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ArrowRightLeft className="size-5 text-destructive" />
                Request Compatibility Crossmatch
              </DialogTitle>
              <DialogDescription>
                Order crossmatch compatibility for patient blood transfusion.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Patient *</Label>
                <Select
                  value={crossmatchForm.patientName}
                  onValueChange={(val) => {
                    const pat = patients.find(
                      (p) => `${p.firstName} ${p.lastName}` === val,
                    );
                    setCrossmatchForm({
                      ...crossmatchForm,
                      patientId: pat?.id ?? "",
                      patientName: val,
                      mrn: pat?.medicalRecordNo ?? "",
                      bloodGroup: pat?.bloodGroup ?? crossmatchForm.bloodGroup,
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => (
                      <SelectItem
                        key={p.id}
                        value={`${p.firstName} ${p.lastName}`}
                      >
                        {p.firstName} {p.lastName} ({p.medicalRecordNo})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Required Units</Label>
                  <Input
                    type="number"
                    min={1}
                    max={6}
                    value={crossmatchForm.requiredUnits}
                    onChange={(e) =>
                      setCrossmatchForm({
                        ...crossmatchForm,
                        requiredUnits: Number(e.target.value),
                      })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Urgency</Label>
                  <Select
                    value={crossmatchForm.urgency}
                    onValueChange={(val) =>
                      setCrossmatchForm({ ...crossmatchForm, urgency: val })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ROUTINE">Routine (2h)</SelectItem>
                      <SelectItem value="URGENT">Urgent (45m)</SelectItem>
                      <SelectItem value="STAT_EMERGENCY">
                        Emergency STAT (Uncrossmatched O-)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Transfusion Indication *</Label>
                <Input
                  placeholder="e.g. Severe intra-operative hemorrhage, Hb < 7.0 g/dL"
                  value={crossmatchForm.indication}
                  onChange={(e) =>
                    setCrossmatchForm({
                      ...crossmatchForm,
                      indication: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCrossmatchOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={requestCrossmatchMutation.isPending}
                className="bg-destructive-subtle hover:bg-destructive-subtle text-destructive"
              >
                Process Request
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
