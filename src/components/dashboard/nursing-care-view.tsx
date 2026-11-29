"use client";

import { useState } from "react";
import {
  HeartPulse,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Pill,
  ClipboardCheck,
  FileText,
  Filter,
  Sparkles,
  Check,
  UserCheck,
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
import { Textarea } from "@/components/ui/textarea";
import { useCarePlansQuery, useMarQuery } from "@/hooks/query/operations";
import { useActiveAdmissionsQuery } from "@/hooks/query/admissions";
import { usePatientsQuery } from "@/hooks/query/patient";
import { useDebouncedValue } from "@/hooks/query/useDebounceSearch";
import { AppPagination } from "@/components/dashboard/_components/AppPagination";
import {
  useCreateCarePlanMutation,
  useUpdateCarePlanMutation,
  useAdministerMedicationMutation,
  useScheduleMedicationMutation,
} from "@/hooks/mutation/operations";
import type {
  NursingCarePlan,
  MedicationAdministrationRecord,
} from "@/lib/api/nursing";
import { useAuthStore } from "@/stores/auth-store";

// Shared look for every tab trigger. Active color is shared across all tabs.
const TAB_BASE =
  "gap-2 rounded-lg px-4 text-xs font-semibold transition-colors data-[state=active]:shadow-xs dark:data-[state=active]:border-transparent";

// One shared active-tab color (#0F5C6E) used across every tab in every view.
const TAB_ACTIVE =
  "data-[state=active]:bg-[#0F5C6E] data-[state=active]:text-white dark:data-[state=active]:bg-[#0F5C6E] dark:data-[state=active]:text-white";

export function NursingCareView() {
  const [activeTab, setActiveTab] = useState("care-plans");
  const [planSearch, setPlanSearch] = useState("");
  const [planStatusFilter, setPlanStatusFilter] = useState<string>("ALL");
  const [planPage, setPlanPage] = useState(1);
  const planPageSize = 8;

  const [marSearch, setMarSearch] = useState("");
  const [marStatusFilter, setMarStatusFilter] = useState<string>("ALL");
  const [marPage, setMarPage] = useState(1);
  const marPageSize = 10;

  const debouncedPlanSearch = useDebouncedValue(planSearch, 350);
  const debouncedMarSearch = useDebouncedValue(marSearch, 350);

  // Modals
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [isEvaluateModalOpen, setIsEvaluateModalOpen] = useState(false);
  const [isAdministerModalOpen, setIsAdministerModalOpen] = useState(false);
  const [isScheduleMarModalOpen, setIsScheduleMarModalOpen] = useState(false);

  // Selected items for modal actions
  const [selectedPlan, setSelectedPlan] = useState<NursingCarePlan | null>(
    null,
  );
  const [selectedMar, setSelectedMar] =
    useState<MedicationAdministrationRecord | null>(null);

  // Form states
  const { user } = useAuthStore();
  const currentNurseName = user
    ? `${user.firstName} ${user.lastName}, RN`
    : "Duty Ward Nurse, RN";

  const [planForm, setPlanForm] = useState({
    patientId: "",
    admissionId: "",
    patientName: "",
    mrn: "",
    ward: "",
    nursingDiagnosis: "",
    goals: "",
    interventions: "",
    targetDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
    assignedNurse: currentNurseName,
  });

  const [evaluateForm, setEvaluateForm] = useState({
    evaluatedStatus: "IN_PROGRESS" as NursingCarePlan["evaluatedStatus"],
    evaluation: "",
    targetDate: "",
    interventions: "",
  });

  const [administerNotes, setAdministerNotes] = useState("");

  const [scheduleMarForm, setScheduleMarForm] = useState({
    patientName: "",
    mrn: "",
    bed: "",
    medication: "",
    dosage: "",
    route: "Oral",
    frequency: "q8h",
    scheduledTime: "08:00 AM",
    notes: "",
  });

  // Queries
  const { data: carePlans = [], isLoading: isPlansLoading } = useCarePlansQuery(
    {
      search: debouncedPlanSearch || undefined,
    },
  );
  const { data: mar = [], isLoading: isMarLoading } = useMarQuery({
    search: debouncedMarSearch || undefined,
  });
  const { data: activeAdmissions = [] } = useActiveAdmissionsQuery();
  const { data: patients = [] } = usePatientsQuery();

  // Mutations
  const createPlanMutation = useCreateCarePlanMutation();
  const updatePlanMutation = useUpdateCarePlanMutation();
  const administerMutation = useAdministerMedicationMutation();
  const scheduleMarMutation = useScheduleMedicationMutation();

  // Filter & Pagination for Care Plans
  const filteredCarePlans = carePlans.filter((p) => {
    if (planStatusFilter === "ALL") return true;
    return (p.evaluatedStatus || "ACTIVE") === planStatusFilter;
  });
  const totalCarePlansCount = filteredCarePlans.length;
  const paginatedCarePlans = filteredCarePlans.slice(
    (planPage - 1) * planPageSize,
    planPage * planPageSize,
  );

  // Filter & Pagination for MAR
  const filteredMar = mar.filter((m) => {
    if (marStatusFilter === "ALL") return true;
    const isPending = m.status === "PENDING" || m.status === "DUE";
    return marStatusFilter === "PENDING"
      ? isPending
      : m.status === marStatusFilter;
  });
  const totalMarCount = filteredMar.length;
  const paginatedMar = filteredMar.slice(
    (marPage - 1) * marPageSize,
    marPage * marPageSize,
  );

  // Metrics
  const activePlansCount = carePlans.filter(
    (p) =>
      p.evaluatedStatus === "ACTIVE" || p.evaluatedStatus === "IN_PROGRESS",
  ).length;
  const pendingMarCount = mar.filter(
    (m) => m.status === "PENDING" || m.status === "DUE",
  ).length;
  const administeredTodayCount = mar.filter((m) => m.status === "GIVEN").length;

  // Handlers
  function handlePatientSelect(patientId: string) {
    // Check if patient is in active admissions
    const admission = activeAdmissions.find((a) => a.patientId === patientId);
    if (admission) {
      const wardName = admission.bed?.room?.ward?.name || "General Ward";
      const bedCode = admission.bed?.code || "Unassigned";
      setPlanForm((prev) => ({
        ...prev,
        patientId,
        admissionId: admission.id,
        patientName:
          `${admission.patient?.firstName ?? ""} ${admission.patient?.lastName ?? ""}`.trim(),
        mrn: admission.patient?.medicalRecordNo || "",
        ward: `${wardName} • Bed ${bedCode}`,
        nursingDiagnosis: admission.admittingDiagnosis
          ? `Impaired comfort / potential complications r/t ${admission.admittingDiagnosis}`
          : prev.nursingDiagnosis,
      }));
      return;
    }

    // Otherwise find in registered patients
    const patient = patients.find((p) => p.id === patientId);
    if (patient) {
      setPlanForm((prev) => ({
        ...prev,
        patientId,
        admissionId: "",
        patientName: `${patient.firstName} ${patient.lastName}`,
        mrn: patient.medicalRecordNo,
        ward: "Inpatient Ward",
      }));
    }
  }

  function handleCreatePlan(e: React.FormEvent) {
    e.preventDefault();
    if (
      !planForm.patientName ||
      !planForm.nursingDiagnosis ||
      !planForm.goals
    ) {
      toast.error("Please enter patient, nursing diagnosis, and goal");
      return;
    }

    createPlanMutation.mutate(
      {
        patientId: planForm.patientId || undefined,
        admissionId: planForm.admissionId || undefined,
        patientName: planForm.patientName,
        mrn: planForm.mrn || "MRN-N/A",
        ward: planForm.ward || "Inpatient Ward",
        nursingDiagnosis: planForm.nursingDiagnosis,
        goals: planForm.goals,
        interventions: planForm.interventions
          .split("\n")
          .map((i) => i.trim())
          .filter(Boolean),
        assignedNurse: planForm.assignedNurse || currentNurseName,
        targetDate: planForm.targetDate,
        evaluatedStatus: "ACTIVE",
      },
      {
        onSuccess: () => {
          setIsPlanModalOpen(false);
          setPlanForm({
            patientId: "",
            admissionId: "",
            patientName: "",
            mrn: "",
            ward: "",
            nursingDiagnosis: "",
            goals: "",
            interventions: "",
            targetDate: new Date(Date.now() + 86400000 * 3)
              .toISOString()
              .slice(0, 10),
            assignedNurse: currentNurseName,
          });
        },
      },
    );
  }

  function openEvaluateModal(plan: NursingCarePlan) {
    setSelectedPlan(plan);
    setEvaluateForm({
      evaluatedStatus: plan.evaluatedStatus || "ACTIVE",
      evaluation: plan.evaluation || "",
      targetDate: plan.targetDate ? plan.targetDate.slice(0, 10) : "",
      interventions: (plan.interventions || []).join("\n"),
    });
    setIsEvaluateModalOpen(true);
  }

  function handleEvaluateSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPlan) return;

    updatePlanMutation.mutate(
      {
        id: selectedPlan.id,
        data: {
          evaluatedStatus: evaluateForm.evaluatedStatus,
          evaluation: evaluateForm.evaluation,
          targetDate: evaluateForm.targetDate,
          interventions: evaluateForm.interventions
            .split("\n")
            .map((i) => i.trim())
            .filter(Boolean),
        },
      },
      {
        onSuccess: () => {
          setIsEvaluateModalOpen(false);
          setSelectedPlan(null);
        },
      },
    );
  }

  function handleAdminister(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedMar) return;

    administerMutation.mutate(
      { marId: selectedMar.id, notes: administerNotes },
      {
        onSuccess: () => {
          setIsAdministerModalOpen(false);
          setSelectedMar(null);
          setAdministerNotes("");
        },
      },
    );
  }

  function handleScheduleMarSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!scheduleMarForm.patientName || !scheduleMarForm.medication) {
      toast.error("Please enter patient name and medication");
      return;
    }

    scheduleMarMutation.mutate(
      {
        patientName: scheduleMarForm.patientName,
        mrn: scheduleMarForm.mrn || "MRN-N/A",
        bed: scheduleMarForm.bed || "Inpatient Bed",
        medication: scheduleMarForm.medication,
        dosage: scheduleMarForm.dosage || "Standard Dose",
        route: scheduleMarForm.route,
        frequency: scheduleMarForm.frequency,
        scheduledTime: scheduleMarForm.scheduledTime,
        status: "PENDING",
        notes: scheduleMarForm.notes,
      },
      {
        onSuccess: () => {
          setIsScheduleMarModalOpen(false);
          setScheduleMarForm({
            patientName: "",
            mrn: "",
            bed: "",
            medication: "",
            dosage: "",
            route: "Oral",
            frequency: "q8h",
            scheduledTime: "08:00 AM",
            notes: "",
          });
        },
      },
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <HeartPulse className="size-6 text-destructive" />
            Nursing & Care Plans
          </h1>
          <p className="text-sm text-muted-foreground">
            Inpatient clinical care plans, scheduled Medication Administration
            Records (MAR), and nurse handovers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "care-plans" ? (
            <Button
              onClick={() => setIsPlanModalOpen(true)}
              className="gap-2 bg-primary text-primary-foreground"
            >
              <Plus className="size-4" />
              Create Care Plan
            </Button>
          ) : (
            <Button
              onClick={() => setIsScheduleMarModalOpen(true)}
              className="gap-2 bg-primary text-primary-foreground"
            >
              <Plus className="size-4" />
              Schedule MAR Dose
            </Button>
          )}
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Active Care Plans
              </p>
              <p className="text-2xl font-semibold text-foreground mt-1">
                {activePlansCount}
              </p>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive-subtle text-destructive dark:text-destructive">
              <ClipboardCheck className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Doses Due / Pending
              </p>
              <p className="text-2xl font-semibold text-warning dark:text-warning mt-1">
                {pendingMarCount}
              </p>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-warning-subtle text-warning dark:text-warning">
              <Clock className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Administered Today
              </p>
              <p className="text-2xl font-semibold text-success dark:text-success mt-1">
                {administeredTodayCount}
              </p>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-success-subtle text-success dark:text-success">
              <CheckCircle2 className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Monitored Inpatients
              </p>
              <p className="text-2xl font-semibold text-foreground mt-1">
                {activeAdmissions.length || carePlans.length}
              </p>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-info-subtle text-info dark:text-info">
              <UserCheck className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs: tab list on top, content stacked below */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex w-full flex-col items-stretch gap-4 data-[orientation=horizontal]:flex-col"
      >
        <TabsList className="h-auto w-full max-w-full flex-wrap justify-start gap-1 self-start border border-border bg-card p-1 sm:w-fit">
          <TabsTrigger
            value="care-plans"
            className={`${TAB_BASE} ${TAB_ACTIVE}`}
          >
            <ClipboardCheck className="size-4" />
            Nursing Care Plans ({carePlans.length})
          </TabsTrigger>
          <TabsTrigger value="mar" className={`${TAB_BASE} ${TAB_ACTIVE}`}>
            <Pill className="size-4" />
            Medication Administration Record (MAR) ({mar.length})
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Care Plans */}
        <TabsContent
          value="care-plans"
          className="m-0 w-full flex-none space-y-4"
        >
          {/* Filter Bar */}
          <Card className="border-border bg-card">
            <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search care plans by patient, MRN, ward, or diagnosis..."
                  value={planSearch}
                  onChange={(e) => {
                    setPlanSearch(e.target.value);
                    setPlanPage(1);
                  }}
                  className="pl-9 bg-background"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="size-4 text-muted-foreground" />
                <Select
                  value={planStatusFilter}
                  onValueChange={(val) => {
                    setPlanStatusFilter(val);
                    setPlanPage(1);
                  }}
                >
                  <SelectTrigger className="w-[160px] bg-background">
                    <SelectValue placeholder="Status Filter" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Statuses</SelectItem>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="RESOLVED">Resolved</SelectItem>
                    <SelectItem value="REVISED">Revised</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Care Plans Grid */}
          <div className="grid gap-4 md:grid-cols-2">
            {isPlansLoading ? (
              <p className="col-span-full py-12 text-center text-xs text-muted-foreground">
                Loading inpatient nursing care plans...
              </p>
            ) : paginatedCarePlans.length === 0 ? (
              <Card className="col-span-full border-border bg-card text-center py-12">
                <ClipboardCheck className="mx-auto size-8 text-muted-foreground/50 mb-2" />
                <p className="text-sm font-semibold text-foreground">
                  No care plans found
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Click "Create Care Plan" to initiate a care plan for any
                  admitted patient.
                </p>
              </Card>
            ) : (
              paginatedCarePlans.map((plan) => {
                const statusColor =
                  plan.evaluatedStatus === "ACTIVE"
                    ? "bg-success-subtle text-success border-success"
                    : plan.evaluatedStatus === "IN_PROGRESS"
                      ? "bg-info-subtle text-info border-info"
                      : plan.evaluatedStatus === "RESOLVED"
                        ? "bg-info-subtle text-info border-purple-500/30"
                        : "bg-warning-subtle text-warning border-warning";

                return (
                  <Card
                    key={plan.id}
                    className="border-border bg-card transition-all flex flex-col justify-between"
                  >
                    <CardHeader className="pb-3 border-b border-border">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-base font-bold text-foreground">
                            {plan.patientName}
                          </CardTitle>
                          <CardDescription className="text-xs text-muted-foreground font-mono mt-0.5">
                            {plan.mrn} • {plan.ward}
                          </CardDescription>
                        </div>
                        <Badge variant="outline" className={statusColor}>
                          {plan.evaluatedStatus || "ACTIVE"}
                        </Badge>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-3 text-xs pt-3 flex-1">
                      <div>
                        <p className="font-semibold text-foreground text-xs uppercase tracking-wider text-muted-foreground">
                          Nursing Diagnosis:
                        </p>
                        <p className="text-muted-foreground font-medium mt-0.5">
                          {plan.nursingDiagnosis}
                        </p>
                      </div>

                      <div className="rounded-lg bg-muted p-2.5 border border-border">
                        <p className="font-semibold text-foreground text-xs flex items-center gap-1.5">
                          <Sparkles className="size-3 text-primary" />
                          Expected Clinical Goal:
                        </p>
                        <p className="text-muted-foreground text-xs mt-1">
                          {plan.goals}
                        </p>
                      </div>

                      <div>
                        <p className="font-semibold text-foreground text-xs uppercase tracking-wider text-muted-foreground">
                          Interventions:
                        </p>
                        <ul className="list-disc pl-4 space-y-1 mt-1 text-muted-foreground">
                          {plan.interventions &&
                          plan.interventions.length > 0 ? (
                            plan.interventions.map((int, i) => (
                              <li key={i}>{int}</li>
                            ))
                          ) : (
                            <li>Standard nursing observation</li>
                          )}
                        </ul>
                      </div>

                      {plan.evaluation && (
                        <div className="rounded-lg bg-info-subtle border border-info p-2">
                          <p className="text-xs font-semibold uppercase text-info dark:text-info">
                            Evaluation Notes:
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {plan.evaluation}
                          </p>
                        </div>
                      )}
                    </CardContent>

                    <div className="p-3 border-t border-border bg-muted/20 flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex flex-col">
                        <span className="font-medium text-foreground">
                          {plan.assignedNurse}
                        </span>
                        <span className="flex items-center gap-1 text-xs">
                          <Clock className="size-3" />
                          Target:{" "}
                          {plan.targetDate
                            ? new Date(plan.targetDate).toLocaleDateString()
                            : "Ongoing"}
                        </span>
                      </div>

                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 px-2.5 text-xs gap-1 border-primary text-primary hover:bg-accent"
                        onClick={() => openEvaluateModal(plan)}
                      >
                        <FileText className="size-3" />
                        Evaluate
                      </Button>
                    </div>
                  </Card>
                );
              })
            )}
          </div>
          {totalCarePlansCount > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border border-border rounded-lg bg-card text-xs text-muted-foreground mt-4">
              <span>
                Showing{" "}
                {Math.min(
                  (planPage - 1) * planPageSize + 1,
                  totalCarePlansCount,
                )}{" "}
                to {Math.min(planPage * planPageSize, totalCarePlansCount)} of{" "}
                {totalCarePlansCount} care plans
              </span>
              <AppPagination
                page={planPage}
                limit={planPageSize}
                total={totalCarePlansCount}
                onPageChange={setPlanPage}
              />
            </div>
          )}
        </TabsContent>

        {/* Tab 2: MAR */}
        <TabsContent value="mar" className="m-0 w-full flex-none space-y-4">
          {/* MAR Filter Bar */}
          <Card className="border-border bg-card">
            <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search medication, patient name, or bed..."
                  value={marSearch}
                  onChange={(e) => {
                    setMarSearch(e.target.value);
                    setMarPage(1);
                  }}
                  className="pl-9 bg-background"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="size-4 text-muted-foreground" />
                <Select
                  value={marStatusFilter}
                  onValueChange={(val) => {
                    setMarStatusFilter(val);
                    setMarPage(1);
                  }}
                >
                  <SelectTrigger className="w-[160px] bg-background">
                    <SelectValue placeholder="Status Filter" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Administrations</SelectItem>
                    <SelectItem value="PENDING">Due / Pending</SelectItem>
                    <SelectItem value="GIVEN">Given (Administered)</SelectItem>
                    <SelectItem value="MISSED">Missed</SelectItem>
                    <SelectItem value="REFUSED">Refused</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* MAR Table */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">
                Scheduled Medication Administrations
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                {totalMarCount} scheduled administration
                {totalMarCount === 1 ? "" : "s"} linked to inpatient beds
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border bg-muted text-muted-foreground font-semibold">
                    <tr>
                      <th className="px-4 py-3">Patient & MRN</th>
                      <th className="px-4 py-3">Bed / Location</th>
                      <th className="px-4 py-3">Medication & Dose</th>
                      <th className="px-4 py-3">Route & Frequency</th>
                      <th className="px-4 py-3">Scheduled Time</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Administered By</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {isMarLoading ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="py-10 text-center text-muted-foreground"
                        >
                          Loading MAR records...
                        </td>
                      </tr>
                    ) : paginatedMar.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="py-12 text-center text-muted-foreground"
                        >
                          <Pill className="mx-auto size-8 text-muted-foreground/50 mb-2" />
                          No medication administration records matching filter.
                        </td>
                      </tr>
                    ) : (
                      paginatedMar.map((record) => {
                        const isPending =
                          record.status === "PENDING" ||
                          record.status === "DUE";
                        return (
                          <tr
                            key={record.id}
                            className="hover:bg-muted transition-colors"
                          >
                            <td className="px-4 py-3 font-semibold text-foreground">
                              {record.patientName}
                              <span className="block text-xs text-muted-foreground font-mono">
                                {record.mrn}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-muted-foreground font-medium">
                              {record.bed || "Inpatient Ward"}
                            </td>
                            <td className="px-4 py-3">
                              <span className="font-semibold text-foreground">
                                {record.medication}
                              </span>
                              {record.dosage && (
                                <span className="block text-xs text-muted-foreground">
                                  {record.dosage}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">
                              <span className="font-medium text-foreground">
                                {record.route || "Oral"}
                              </span>
                              <span className="block text-xs text-muted-foreground">
                                {record.frequency || "Daily"}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-muted-foreground font-mono">
                              {record.scheduledTime || "08:00 AM"}
                            </td>
                            <td className="px-4 py-3">
                              <Badge
                                variant="outline"
                                className={
                                  record.status === "GIVEN"
                                    ? "bg-success-subtle text-success border-success"
                                    : isPending
                                      ? "bg-warning-subtle text-warning border-warning"
                                      : "bg-muted text-muted-foreground"
                                }
                              >
                                {record.status}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">
                              {record.administeredBy ? (
                                <div>
                                  <span className="font-medium text-foreground">
                                    {record.administeredBy}
                                  </span>
                                  {record.administeredAt && (
                                    <span className="block text-xs text-muted-foreground">
                                      {new Date(
                                        record.administeredAt,
                                      ).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                "—"
                              )}
                            </td>
                            <td className="px-4 py-3 text-right">
                              {isPending ? (
                                <Button
                                  size="sm"
                                  className="h-7 px-2.5 text-xs gap-1 bg-success-subtle hover:bg-success-subtle text-success"
                                  onClick={() => {
                                    setSelectedMar(record);
                                    setIsAdministerModalOpen(true);
                                  }}
                                >
                                  <CheckCircle2 className="size-3" />
                                  Administer
                                </Button>
                              ) : (
                                <span className="text-xs text-success font-medium inline-flex items-center gap-1">
                                  <Check className="size-3.5" /> Given
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
              {totalMarCount > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-border text-xs text-muted-foreground">
                  <span>
                    Showing{" "}
                    {Math.min((marPage - 1) * marPageSize + 1, totalMarCount)}{" "}
                    to {Math.min(marPage * marPageSize, totalMarCount)} of{" "}
                    {totalMarCount} MAR records
                  </span>
                  <AppPagination
                    page={marPage}
                    limit={marPageSize}
                    total={totalMarCount}
                    onPageChange={setMarPage}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create Care Plan Modal */}
      <Dialog open={isPlanModalOpen} onOpenChange={setIsPlanModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={handleCreatePlan}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <HeartPulse className="size-5 text-destructive" />
                Create Inpatient Care Plan
              </DialogTitle>
              <DialogDescription>
                Select an admitted or registered patient to initiate a
                structured clinical care plan.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Select Patient *</Label>
                <Select
                  value={planForm.patientId}
                  onValueChange={handlePatientSelect}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose admitted or registered patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeAdmissions.length > 0 && (
                      <>
                        <div className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase">
                          Currently Admitted Inpatients
                        </div>
                        {activeAdmissions.map((a) => (
                          <SelectItem
                            key={`adm-${a.patientId}`}
                            value={a.patientId}
                          >
                            {a.patient?.firstName} {a.patient?.lastName} (
                            {a.patient?.medicalRecordNo}) - Bed {a.bed?.code}
                          </SelectItem>
                        ))}
                      </>
                    )}
                    <div className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase mt-1">
                      Patient Directory
                    </div>
                    {patients.map((p) => (
                      <SelectItem key={`pat-${p.id}`} value={p.id}>
                        {p.firstName} {p.lastName} ({p.medicalRecordNo})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Patient Name</Label>
                  <Input
                    placeholder="Patient full name"
                    value={planForm.patientName}
                    onChange={(e) =>
                      setPlanForm({ ...planForm, patientName: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Ward / Bed Location</Label>
                  <Input
                    placeholder="e.g. Female Surgical • Bed 04"
                    value={planForm.ward}
                    onChange={(e) =>
                      setPlanForm({ ...planForm, ward: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Nursing Diagnosis *</Label>
                <Input
                  placeholder="e.g. Acute pain r/t post-op tissue trauma"
                  value={planForm.nursingDiagnosis}
                  onChange={(e) =>
                    setPlanForm({
                      ...planForm,
                      nursingDiagnosis: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label>Expected Clinical Goal / Outcome *</Label>
                <Input
                  placeholder="e.g. Patient ambulates 20 meters with minimal assistance within 24h"
                  value={planForm.goals}
                  onChange={(e) =>
                    setPlanForm({ ...planForm, goals: e.target.value })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label>Nursing Interventions (One per line)</Label>
                <Textarea
                  placeholder="Administer prescribed analgesia 30 mins prior to mobilization&#10;Assist patient with deep breathing exercises q4h&#10;Inspect surgical dressing for strike-through exudate q2h"
                  value={planForm.interventions}
                  onChange={(e) =>
                    setPlanForm({ ...planForm, interventions: e.target.value })
                  }
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Review / Target Date</Label>
                  <Input
                    type="date"
                    value={planForm.targetDate}
                    onChange={(e) =>
                      setPlanForm({ ...planForm, targetDate: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Primary Assigned Nurse</Label>
                  <Input
                    value={planForm.assignedNurse}
                    onChange={(e) =>
                      setPlanForm({
                        ...planForm,
                        assignedNurse: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsPlanModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createPlanMutation.isPending}
                className="bg-destructive-subtle hover:bg-destructive-subtle text-destructive"
              >
                {createPlanMutation.isPending ? "Saving..." : "Save Care Plan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Evaluate / Update Care Plan Modal */}
      <Dialog open={isEvaluateModalOpen} onOpenChange={setIsEvaluateModalOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleEvaluateSubmit}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-primary">
                <FileText className="size-5" />
                Evaluate Care Plan: {selectedPlan?.patientName}
              </DialogTitle>
              <DialogDescription>
                Record nurse evaluation notes, patient progress, or revise
                clinical goals.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Evaluated Status</Label>
                <Select
                  value={evaluateForm.evaluatedStatus}
                  onValueChange={(val: any) =>
                    setEvaluateForm({ ...evaluateForm, evaluatedStatus: val })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Active (Ongoing)</SelectItem>
                    <SelectItem value="IN_PROGRESS">
                      In Progress (Improving)
                    </SelectItem>
                    <SelectItem value="RESOLVED">
                      Resolved (Goal Met)
                    </SelectItem>
                    <SelectItem value="REVISED">
                      Revised (Modifying Interventions)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Evaluation Notes / Clinical Progress</Label>
                <Textarea
                  placeholder="e.g. Pain well-controlled at 2/10; tolerated ambulation well. Dressing clean and dry."
                  value={evaluateForm.evaluation}
                  onChange={(e) =>
                    setEvaluateForm({
                      ...evaluateForm,
                      evaluation: e.target.value,
                    })
                  }
                  rows={3}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Update Key Interventions</Label>
                <Textarea
                  value={evaluateForm.interventions}
                  onChange={(e) =>
                    setEvaluateForm({
                      ...evaluateForm,
                      interventions: e.target.value,
                    })
                  }
                  rows={3}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Target Review Date</Label>
                <Input
                  type="date"
                  value={evaluateForm.targetDate}
                  onChange={(e) =>
                    setEvaluateForm({
                      ...evaluateForm,
                      targetDate: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEvaluateModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updatePlanMutation.isPending}>
                {updatePlanMutation.isPending
                  ? "Updating..."
                  : "Save Evaluation"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Administer Medication Modal */}
      <Dialog
        open={isAdministerModalOpen}
        onOpenChange={setIsAdministerModalOpen}
      >
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleAdminister}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-success">
                <Pill className="size-5" />
                Record Medication Administration
              </DialogTitle>
              <DialogDescription>
                Confirm administration of {selectedMar?.medication}{" "}
                {selectedMar?.dosage} to {selectedMar?.patientName} (
                {selectedMar?.bed || "Inpatient Ward"}).
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="rounded-lg bg-success-subtle border border-success p-3 text-xs space-y-1 text-success dark:text-success">
                <p className="font-semibold">{selectedMar?.medication}</p>
                <p>
                  Route: {selectedMar?.route || "Oral"} • Dosage:{" "}
                  {selectedMar?.dosage || "Standard"}
                </p>
                <p>Administering Nurse: {currentNurseName}</p>
              </div>

              <div className="space-y-1.5">
                <Label>Clinical Observation / Pre-Administration Vitals</Label>
                <Input
                  placeholder="e.g. Given orally after breakfast; BP 122/78, vitals stable"
                  value={administerNotes}
                  onChange={(e) => setAdministerNotes(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAdministerModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={administerMutation.isPending}
                className="bg-success-subtle hover:bg-success-subtle text-success"
              >
                {administerMutation.isPending
                  ? "Recording..."
                  : "Confirm Administration"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Schedule Medication Modal */}
      <Dialog
        open={isScheduleMarModalOpen}
        onOpenChange={setIsScheduleMarModalOpen}
      >
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleScheduleMarSubmit}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-success">
                <Pill className="size-5" />
                Schedule Inpatient MAR Dose
              </DialogTitle>
              <DialogDescription>
                Add a scheduled medication round to the Medication
                Administration Record.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Patient Name *</Label>
                <Input
                  placeholder="e.g. Folake Bakare"
                  value={scheduleMarForm.patientName}
                  onChange={(e) =>
                    setScheduleMarForm({
                      ...scheduleMarForm,
                      patientName: e.target.value,
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>MRN</Label>
                  <Input
                    placeholder="MRN-2026-..."
                    value={scheduleMarForm.mrn}
                    onChange={(e) =>
                      setScheduleMarForm({
                        ...scheduleMarForm,
                        mrn: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Bed / Ward</Label>
                  <Input
                    placeholder="e.g. Bed 04 (FSW)"
                    value={scheduleMarForm.bed}
                    onChange={(e) =>
                      setScheduleMarForm({
                        ...scheduleMarForm,
                        bed: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Medication Name *</Label>
                <Input
                  placeholder="e.g. IV Ceftriaxone 1g"
                  value={scheduleMarForm.medication}
                  onChange={(e) =>
                    setScheduleMarForm({
                      ...scheduleMarForm,
                      medication: e.target.value,
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Dosage</Label>
                  <Input
                    placeholder="e.g. 1g in 100ml NS"
                    value={scheduleMarForm.dosage}
                    onChange={(e) =>
                      setScheduleMarForm({
                        ...scheduleMarForm,
                        dosage: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Route</Label>
                  <Select
                    value={scheduleMarForm.route}
                    onValueChange={(val) =>
                      setScheduleMarForm({ ...scheduleMarForm, route: val })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Route" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Oral">Oral</SelectItem>
                      <SelectItem value="IV Infusion">IV Infusion</SelectItem>
                      <SelectItem value="IM Injection">IM Injection</SelectItem>
                      <SelectItem value="Subcutaneous">Subcutaneous</SelectItem>
                      <SelectItem value="Inhalation">Inhalation</SelectItem>
                      <SelectItem value="Topical">Topical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Frequency</Label>
                  <Input
                    placeholder="e.g. q12h, q8h, Daily"
                    value={scheduleMarForm.frequency}
                    onChange={(e) =>
                      setScheduleMarForm({
                        ...scheduleMarForm,
                        frequency: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Scheduled Time</Label>
                  <Input
                    placeholder="e.g. 08:00 AM"
                    value={scheduleMarForm.scheduledTime}
                    onChange={(e) =>
                      setScheduleMarForm({
                        ...scheduleMarForm,
                        scheduledTime: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsScheduleMarModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={scheduleMarMutation.isPending}
                className="bg-success-subtle hover:bg-success-subtle text-success"
              >
                {scheduleMarMutation.isPending
                  ? "Scheduling..."
                  : "Schedule Dose"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
