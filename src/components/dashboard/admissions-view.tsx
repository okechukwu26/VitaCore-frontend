"use client";

import { useState } from "react";
import {
  ClipboardList,
  Plus,
  Search,
  BedDouble,
  UserCheck,
  ArrowRightLeft,
  LogOut,
  Calendar,
  Filter,
  CheckCircle2,
  AlertCircle,
  Clock,
  Building2,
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
import { Textarea } from "@/components/ui/textarea";
import { useAdmissionsQuery } from "@/hooks/query/admissions";
import { usePatientsQuery } from "@/hooks/query/patient";
import { useAvailableBedsQuery, useBedOccupancyStatsQuery } from "@/hooks/query/bed-occupancy";
import {
  useAdmitPatientMutation,
  useDischargePatientMutation,
  useTransferAdmissionMutation,
} from "@/hooks/mutation/admissions";
import type { Admission } from "@/lib/api/admissions";

export function AdmissionsView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Dialog states
  const [isAdmitOpen, setIsAdmitOpen] = useState(false);
  const [isDischargeOpen, setIsDischargeOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [selectedAdmission, setSelectedAdmission] = useState<Admission | null>(null);

  // Form states
  const [admitForm, setAdmitForm] = useState({
    patientId: "",
    bedId: "",
    admittingDiagnosis: "",
    estimatedStayDays: 3,
  });
  const [dischargeNotes, setDischargeNotes] = useState("");
  const [newBedId, setNewBedId] = useState("");
  const [transferReason, setTransferReason] = useState("");

  // Queries & Mutations
  const { data: admissions = [], isLoading } = useAdmissionsQuery();
  const { data: patients = [] } = usePatientsQuery();
  const { data: availableBeds = [] } = useAvailableBedsQuery();
  const { data: stats } = useBedOccupancyStatsQuery();

  const admitMutation = useAdmitPatientMutation();
  const dischargeMutation = useDischargePatientMutation();
  const transferMutation = useTransferAdmissionMutation();

  const filteredAdmissions = admissions.filter((adm) => {
    const patientName = `${adm.patient?.firstName ?? ""} ${adm.patient?.lastName ?? ""}`.toLowerCase();
    const mrn = (adm.patient?.medicalRecordNo ?? "").toLowerCase();
    const diagnosis = (adm.admittingDiagnosis ?? "").toLowerCase();
    const query = searchQuery.toLowerCase();

    const matchesSearch = patientName.includes(query) || mrn.includes(query) || diagnosis.includes(query);
    const matchesStatus = statusFilter === "ALL" || adm.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const activeAdmissionsCount = admissions.filter((a) => a.status === "ADMITTED").length;
  const totalBedsCount = stats?.totalBeds ?? (availableBeds.length + activeAdmissionsCount);
  const realOccupancyRate =
    stats?.occupancyRate !== undefined
      ? stats.occupancyRate
      : totalBedsCount > 0
      ? Math.round((activeAdmissionsCount / totalBedsCount) * 100)
      : 0;

  function handleAdmit(e: React.FormEvent) {
    e.preventDefault();
    if (!admitForm.patientId || !admitForm.bedId || !admitForm.admittingDiagnosis) {
      toast.error("Please select a patient, bed, and enter admitting diagnosis");
      return;
    }

    admitMutation.mutate(
      {
        patientId: admitForm.patientId,
        bedId: admitForm.bedId,
        admittingDiagnosis: admitForm.admittingDiagnosis,
        estimatedStayDays: Number(admitForm.estimatedStayDays),
      },
      {
        onSuccess: () => {
          setIsAdmitOpen(false);
          setAdmitForm({ patientId: "", bedId: "", admittingDiagnosis: "", estimatedStayDays: 3 });
        },
      }
    );
  }

  function handleDischarge(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAdmission) return;

    dischargeMutation.mutate(
      {
        admissionId: selectedAdmission.id,
        dischargeNotes,
      },
      {
        onSuccess: () => {
          setIsDischargeOpen(false);
          setSelectedAdmission(null);
          setDischargeNotes("");
        },
      }
    );
  }

  function handleTransfer(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAdmission || !newBedId) {
      toast.error("Please select a new bed for transfer");
      return;
    }

    transferMutation.mutate(
      {
        admissionId: selectedAdmission.id,
        newBedId,
        reason: transferReason,
      },
      {
        onSuccess: () => {
          setIsTransferOpen(false);
          setSelectedAdmission(null);
          setNewBedId("");
          setTransferReason("");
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
            <ClipboardList className="size-6 text-primary" />
            Inpatient Admissions
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage inpatient registrations, bed assignments, ward transfers, and clinical discharges.
          </p>
        </div>

        <Button
          onClick={() => setIsAdmitOpen(true)}
          className="gap-2 bg-primary text-white hover:opacity-90"
        >
          <Plus className="size-4" />
          Admit Patient
        </Button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Current Inpatients</p>
              <p className="text-2xl font-semibold text-foreground mt-1">{activeAdmissionsCount}</p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-info-subtle text-info dark:text-info">
              <UserCheck className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Available Beds</p>
              <p className="text-2xl font-semibold text-foreground mt-1">{stats?.availableBeds ?? availableBeds.length}</p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-success-subtle text-success dark:text-success">
              <BedDouble className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Bed Occupancy Rate</p>
              <p className="text-2xl font-semibold text-foreground mt-1">{realOccupancyRate}%</p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-warning-subtle text-warning dark:text-warning">
              <Building2 className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Admissions</p>
              <p className="text-2xl font-semibold text-foreground mt-1">{admissions.length}</p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-info-subtle text-info dark:text-info">
              <ClipboardList className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter & Search Bar */}
      <Card className="border-border bg-card">
        <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by patient name, MRN, or diagnosis..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-background"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="size-4 text-muted-foreground" />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px] bg-background">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="ADMITTED">Active (Admitted)</SelectItem>
                <SelectItem value="DISCHARGED">Discharged</SelectItem>
                <SelectItem value="TRANSFERRED">Transferred</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Inpatients Table */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-foreground">Admission Records</CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {filteredAdmissions.length} admissions found
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                <tr>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">MRN</th>
                  <th className="px-4 py-3">Bed & Ward</th>
                  <th className="px-4 py-3">Admitting Diagnosis</th>
                  <th className="px-4 py-3">Admitted Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-muted-foreground">
                      Loading admissions records...
                    </td>
                  </tr>
                ) : filteredAdmissions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-muted-foreground">
                      <ClipboardList className="mx-auto size-8 text-muted-foreground/50 mb-2" />
                      No admissions matching your criteria.
                    </td>
                  </tr>
                ) : (
                  filteredAdmissions.map((adm) => {
                    const isAdmitted = adm.status === "ADMITTED";

                    return (
                      <tr key={adm.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 font-semibold text-foreground">
                          {adm.patient?.firstName} {adm.patient?.lastName}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground font-mono">
                          {adm.patient?.medicalRecordNo || "N/A"}
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-foreground">
                            {adm.bed?.code || "Bed Unassigned"}
                          </span>
                          {adm.bed?.room?.ward?.name && (
                            <span className="block text-xs text-muted-foreground">
                              {adm.bed.room.ward.name}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground max-w-[200px] truncate">
                          {adm.admittingDiagnosis}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {new Date(adm.admittedAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant="outline"
                            className={
                              adm.status === "ADMITTED"
                                ? "bg-success-subtle text-success border-success"
                                : adm.status === "DISCHARGED"
                                ? "bg-info-subtle text-info border-info"
                                : "bg-muted text-muted-foreground"
                            }
                          >
                            {adm.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {isAdmitted && (
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 px-2 text-xs gap-1"
                                onClick={() => {
                                  setSelectedAdmission(adm);
                                  setIsTransferOpen(true);
                                }}
                              >
                                <ArrowRightLeft className="size-3" />
                                Transfer
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 px-2 text-xs gap-1 border-destructive text-destructive hover:bg-destructive-subtle"
                                onClick={() => {
                                  setSelectedAdmission(adm);
                                  setIsDischargeOpen(true);
                                }}
                              >
                                <LogOut className="size-3" />
                                Discharge
                              </Button>
                            </div>
                          )}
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

      {/* Admit Patient Modal */}
      <Dialog open={isAdmitOpen} onOpenChange={setIsAdmitOpen}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={handleAdmit}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ClipboardList className="size-5 text-primary" />
                Admit Inpatient
              </DialogTitle>
              <DialogDescription>
                Assign an available bed and record initial admitting clinical diagnosis.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Select Patient *</Label>
                <Select
                  value={admitForm.patientId}
                  onValueChange={(val) => setAdmitForm({ ...admitForm, patientId: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a registered patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.length === 0 ? (
                      <SelectItem value="none" disabled>
                        No registered patients found
                      </SelectItem>
                    ) : (
                      patients.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.firstName} {p.lastName} ({p.medicalRecordNo})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Assign Bed *</Label>
                <Select
                  value={admitForm.bedId}
                  onValueChange={(val) => setAdmitForm({ ...admitForm, bedId: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose available bed" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableBeds.length === 0 ? (
                      <SelectItem value="none" disabled>
                        No beds currently available
                      </SelectItem>
                    ) : (
                      availableBeds.map((bed: any) => (
                        <SelectItem key={bed.id} value={bed.id}>
                          {bed.code} ({bed.bedType || "Standard"} - {bed.room?.ward?.name || "General Ward"})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Admitting Diagnosis *</Label>
                <Textarea
                  placeholder="e.g. Acute exacerbation of chronic heart failure..."
                  value={admitForm.admittingDiagnosis}
                  onChange={(e) => setAdmitForm({ ...admitForm, admittingDiagnosis: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Estimated Length of Stay (Days)</Label>
                <Input
                  type="number"
                  min={1}
                  value={admitForm.estimatedStayDays}
                  onChange={(e) => setAdmitForm({ ...admitForm, estimatedStayDays: Number(e.target.value) })}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAdmitOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={admitMutation.isPending}>
                {admitMutation.isPending ? "Admitting..." : "Confirm Admission"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Discharge Modal */}
      <Dialog open={isDischargeOpen} onOpenChange={setIsDischargeOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleDischarge}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-destructive">
                <LogOut className="size-5" />
                Discharge Patient
              </DialogTitle>
              <DialogDescription>
                Discharge {selectedAdmission?.patient?.firstName} {selectedAdmission?.patient?.lastName} and release bed {selectedAdmission?.bed?.code}.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Discharge Summary & Instructions</Label>
                <Textarea
                  placeholder="Condition on discharge, follow-up date, prescribed home medications..."
                  value={dischargeNotes}
                  onChange={(e) => setDischargeNotes(e.target.value)}
                  rows={4}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDischargeOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="destructive" disabled={dischargeMutation.isPending}>
                {dischargeMutation.isPending ? "Discharging..." : "Complete Discharge"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Transfer Bed Modal */}
      <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleTransfer}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-primary">
                <ArrowRightLeft className="size-5" />
                Transfer Inpatient Bed
              </DialogTitle>
              <DialogDescription>
                Move patient from current bed ({selectedAdmission?.bed?.code}) to a new ward or room.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Target Bed *</Label>
                <Select value={newBedId} onValueChange={setNewBedId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select target available bed" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableBeds.map((bed: any) => (
                      <SelectItem key={bed.id} value={bed.id}>
                        {bed.code} ({bed.bedType || "Standard"} - {bed.room?.ward?.name || "General Ward"})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Transfer Reason</Label>
                <Input
                  placeholder="e.g. Upgraded to ICU, stepped down to recovery ward"
                  value={transferReason}
                  onChange={(e) => setTransferReason(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsTransferOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={transferMutation.isPending}>
                {transferMutation.isPending ? "Transferring..." : "Execute Transfer"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
