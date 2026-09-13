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
  AlertCircle,
  FileText,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";
import { useCarePlansQuery, useMarQuery } from "@/hooks/query/operations";
import { usePatientsQuery } from "@/hooks/query/patient";
import {
  useCreateCarePlanMutation,
  useAdministerMedicationMutation,
} from "@/hooks/mutation/operations";
import type { NursingCarePlan, MedicationAdministrationRecord } from "@/lib/api/nursing";

export function NursingCareView() {
  const [activeTab, setActiveTab] = useState("care-plans");
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [isAdministerModalOpen, setIsAdministerModalOpen] = useState(false);
  const [selectedMar, setSelectedMar] = useState<MedicationAdministrationRecord | null>(null);

  const [planForm, setPlanForm] = useState({
    patientName: "",
    mrn: "",
    ward: "",
    nursingDiagnosis: "",
    goals: "",
    interventions: "",
    assignedNurse: "Nurse Blessing Okon",
  });
  const [administerNotes, setAdministerNotes] = useState("");

  const { data: carePlans = [], isLoading: isPlansLoading } = useCarePlansQuery();
  const { data: mar = [], isLoading: isMarLoading } = useMarQuery();
  const { data: patients = [] } = usePatientsQuery();

  const createPlanMutation = useCreateCarePlanMutation();
  const administerMutation = useAdministerMedicationMutation();

  function handleCreatePlan(e: React.FormEvent) {
    e.preventDefault();
    if (!planForm.patientName || !planForm.nursingDiagnosis || !planForm.goals) {
      toast.error("Please fill patient name, diagnosis, and goals");
      return;
    }

    createPlanMutation.mutate(
      {
        patientName: planForm.patientName,
        mrn: planForm.mrn || "MRN-2026",
        ward: planForm.ward || "General Inpatient Ward",
        nursingDiagnosis: planForm.nursingDiagnosis,
        goals: planForm.goals,
        interventions: planForm.interventions.split("\n").filter(Boolean),
        assignedNurse: planForm.assignedNurse,
      },
      {
        onSuccess: () => {
          setIsPlanModalOpen(false);
          setPlanForm({
            patientName: "",
            mrn: "",
            ward: "",
            nursingDiagnosis: "",
            goals: "",
            interventions: "",
            assignedNurse: "Nurse Blessing Okon",
          });
        },
      }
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
      }
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <HeartPulse className="size-6 text-primary" />
            Nursing & Care Plans
          </h1>
          <p className="text-sm text-muted-foreground">
            Inpatient nursing care plans, Medication Administration Record (MAR), and shift handovers.
          </p>
        </div>

        <Button
          onClick={() => setIsPlanModalOpen(true)}
          className="gap-2 bg-gradient-to-r from-primary to-sky-600 text-white shadow-md shadow-primary/20"
        >
          <Plus className="size-4" />
          Create Care Plan
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="bg-card/70 border border-border/60">
          <TabsTrigger value="care-plans" className="gap-2 text-xs">
            <ClipboardCheck className="size-4" />
            Nursing Care Plans ({carePlans.length})
          </TabsTrigger>
          <TabsTrigger value="mar" className="gap-2 text-xs">
            <Pill className="size-4" />
            Medication Administration Record (MAR)
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Care Plans */}
        <TabsContent value="care-plans" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {isPlansLoading ? (
              <p className="col-span-full py-10 text-center text-xs text-muted-foreground">
                Loading care plans...
              </p>
            ) : carePlans.length === 0 ? (
              <p className="col-span-full py-10 text-center text-xs text-muted-foreground">
                No active care plans. Click "Create Care Plan" to add one.
              </p>
            ) : (
              carePlans.map((plan) => (
                <Card key={plan.id} className="glass-card border-border/60 bg-card/70 hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-sm font-bold text-foreground">{plan.patientName}</CardTitle>
                        <CardDescription className="text-xs text-muted-foreground font-mono">
                          {plan.mrn} • {plan.ward}
                        </CardDescription>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          plan.evaluatedStatus === "ACTIVE"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                            : "bg-sky-500/10 text-sky-600 border-sky-500/30"
                        }
                      >
                        {plan.evaluatedStatus}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    <div>
                      <p className="font-semibold text-foreground text-[11px] uppercase tracking-wider text-muted-foreground">
                        Nursing Diagnosis:
                      </p>
                      <p className="text-muted-foreground mt-0.5">{plan.nursingDiagnosis}</p>
                    </div>

                    <div className="rounded-lg bg-muted/40 p-2.5">
                      <p className="font-semibold text-foreground text-[11px]">Expected Goal:</p>
                      <p className="text-muted-foreground text-[11px] mt-0.5">{plan.goals}</p>
                    </div>

                    <div>
                      <p className="font-semibold text-foreground text-[11px] uppercase tracking-wider text-muted-foreground">
                        Key Interventions:
                      </p>
                      <ul className="list-disc pl-4 space-y-1 mt-1 text-muted-foreground">
                        {plan.interventions.map((int, i) => (
                          <li key={i}>{int}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-2 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>Primary: {plan.assignedNurse}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="size-3" />
                        Target: {new Date(plan.targetDate).toLocaleDateString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Tab 2: MAR */}
        <TabsContent value="mar">
          <Card className="glass-card border-border/60 bg-card/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Scheduled Medication Administrations</CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                Live administration chart for inpatient rounds
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border/60 bg-muted/40 text-muted-foreground font-semibold">
                    <tr>
                      <th className="px-4 py-3">Patient</th>
                      <th className="px-4 py-3">Medication & Dose</th>
                      <th className="px-4 py-3">Scheduled Time</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Administered By</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {mar.map((record) => (
                      <tr key={record.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 font-semibold text-foreground">
                          {record.patientName}
                          <span className="block text-[10px] text-muted-foreground font-mono">{record.mrn}</span>
                        </td>
                        <td className="px-4 py-3 text-foreground font-medium">{record.medication}</td>
                        <td className="px-4 py-3 text-muted-foreground font-mono">{record.scheduledTime}</td>
                        <td className="px-4 py-3">
                          <Badge
                            variant="outline"
                            className={
                              record.status === "GIVEN"
                                ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                                : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                            }
                          >
                            {record.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{record.administeredBy || "—"}</td>
                        <td className="px-4 py-3 text-right">
                          {record.status === "PENDING" && (
                            <Button
                              size="sm"
                              className="h-7 px-2.5 text-[11px] gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                              onClick={() => {
                                setSelectedMar(record);
                                setIsAdministerModalOpen(true);
                              }}
                            >
                              <CheckCircle2 className="size-3" />
                              Administer
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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
                <HeartPulse className="size-5 text-primary" />
                Create Nursing Care Plan
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Patient Name *</Label>
                  <Input
                    placeholder="e.g. Folake Bakare"
                    value={planForm.patientName}
                    onChange={(e) => setPlanForm({ ...planForm, patientName: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Ward / Bed Location</Label>
                  <Input
                    placeholder="e.g. Female Surgical • Bed 4"
                    value={planForm.ward}
                    onChange={(e) => setPlanForm({ ...planForm, ward: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Nursing Diagnosis *</Label>
                <Input
                  placeholder="e.g. Acute pain r/t post-op tissue trauma"
                  value={planForm.nursingDiagnosis}
                  onChange={(e) => setPlanForm({ ...planForm, nursingDiagnosis: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Patient Goal / Outcome *</Label>
                <Input
                  placeholder="e.g. Patient reports pain score <= 3 within 12 hours"
                  value={planForm.goals}
                  onChange={(e) => setPlanForm({ ...planForm, goals: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Nursing Interventions (One per line)</Label>
                <Textarea
                  placeholder="Administer analgesia as prescribed&#10;Assess wound dressing q4h&#10;Encourage deep breathing exercises"
                  value={planForm.interventions}
                  onChange={(e) => setPlanForm({ ...planForm, interventions: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsPlanModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createPlanMutation.isPending}>
                Save Care Plan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Administer Medication Modal */}
      <Dialog open={isAdministerModalOpen} onOpenChange={setIsAdministerModalOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleAdminister}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-emerald-600">
                <Pill className="size-5" />
                Record Medication Administration
              </DialogTitle>
              <DialogDescription>
                Confirm administration of {selectedMar?.medication} to {selectedMar?.patientName}.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Clinical Notes / Observation</Label>
                <Input
                  placeholder="e.g. Given orally after breakfast, vitals stable"
                  value={administerNotes}
                  onChange={(e) => setAdministerNotes(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAdministerModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                Confirm Given
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
