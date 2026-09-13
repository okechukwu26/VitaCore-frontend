"use client";

import { useState } from "react";
import {
  Truck,
  Plus,
  Search,
  Building2,
  Ambulance,
  Clock,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  ArrowRight,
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
import { useTransfersQuery } from "@/hooks/query/operations";
import { usePatientsQuery } from "@/hooks/query/patient";
import {
  useCreateTransferMutation,
  useUpdateTransferStatusMutation,
} from "@/hooks/mutation/operations";
import type { PatientTransfer } from "@/lib/api/transfers";

export function PatientTransfersView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState<PatientTransfer | null>(null);

  const [form, setForm] = useState({
    patientId: "",
    patientName: "",
    destinationFacility: "",
    transferReason: "",
    transportMode: "ALS_AMBULANCE",
    urgency: "HIGH",
    receivingDoctor: "",
    accompanyingNurse: "",
  });

  const { data: transfers = [], isLoading } = useTransfersQuery();
  const { data: patients = [] } = usePatientsQuery();

  const createMutation = useCreateTransferMutation();
  const updateStatusMutation = useUpdateTransferStatusMutation(selectedTransfer?.id ?? "");

  const filteredTransfers = transfers.filter((t) => {
    const q = searchQuery.toLowerCase();
    return (
      t.patientName.toLowerCase().includes(q) ||
      t.destinationFacility.toLowerCase().includes(q) ||
      t.transferReason.toLowerCase().includes(q) ||
      t.mrn.toLowerCase().includes(q)
    );
  });

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.patientName || !form.destinationFacility || !form.transferReason) {
      toast.error("Please fill patient, destination, and reason");
      return;
    }

    createMutation.mutate(
      {
        ...form,
        urgency: form.urgency as any,
      },
      {
        onSuccess: () => {
          setIsTransferModalOpen(false);
          setForm({
            patientId: "",
            patientName: "",
            destinationFacility: "",
            transferReason: "",
            transportMode: "ALS_AMBULANCE",
            urgency: "HIGH",
            receivingDoctor: "",
            accompanyingNurse: "",
          });
        },
      }
    );
  }

  function handleStatusChange(t: PatientTransfer, status: string) {
    setSelectedTransfer(t);
    updateStatusMutation.mutate(status);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Truck className="size-6 text-primary" />
            Inter-Facility Patient Transfers
          </h1>
          <p className="text-sm text-muted-foreground">
            Coordinate ambulance dispatches, external hospital referrals, specialized handovers, and transit logs.
          </p>
        </div>

        <Button
          onClick={() => setIsTransferModalOpen(true)}
          className="gap-2 bg-gradient-to-r from-primary to-sky-600 text-white shadow-md shadow-primary/20"
        >
          <Plus className="size-4" />
          Initiate Transfer
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">In Transit</p>
              <p className="text-2xl font-extrabold text-amber-600 mt-1">
                {transfers.filter((t) => t.status === "IN_TRANSIT").length}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
              <Ambulance className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Completed Transfers</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                {transfers.filter((t) => t.status === "COMPLETED").length}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <CheckCircle2 className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Logged</p>
              <p className="text-2xl font-extrabold text-foreground mt-1">{transfers.length}</p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Truck className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="glass-card border-border/60 bg-card/60">
        <CardContent className="p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by patient, destination hospital, or reason..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-background/50"
            />
          </div>
        </CardContent>
      </Card>

      {/* Transfers Table */}
      <Card className="glass-card border-border/60 bg-card/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Active & Historical Transfers</CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {filteredTransfers.length} transfers recorded
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/60 bg-muted/40 text-muted-foreground font-semibold">
                <tr>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Destination Hospital</th>
                  <th className="px-4 py-3">Transport & Urgency</th>
                  <th className="px-4 py-3">Clinical Indication</th>
                  <th className="px-4 py-3">Receiving Physician</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-muted-foreground">
                      Loading transfer records...
                    </td>
                  </tr>
                ) : filteredTransfers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-muted-foreground">
                      <Truck className="mx-auto size-8 text-muted-foreground/40 mb-2" />
                      No transfers found.
                    </td>
                  </tr>
                ) : (
                  filteredTransfers.map((t) => (
                    <tr key={t.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <span className="font-semibold text-foreground">{t.patientName}</span>
                        <span className="block text-[10px] text-muted-foreground font-mono">{t.mrn}</span>
                      </td>
                      <td className="px-4 py-3 text-foreground font-medium">{t.destinationFacility}</td>
                      <td className="px-4 py-3">
                        <Badge
                          variant="outline"
                          className={
                            t.urgency === "EMERGENCY"
                              ? "bg-rose-500/10 text-rose-600 border-rose-500/30 font-bold"
                              : "bg-sky-500/10 text-sky-600 border-sky-500/30"
                          }
                        >
                          {t.transportMode.replace("_", " ")} • {t.urgency}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground max-w-[200px] truncate">{t.transferReason}</td>
                      <td className="px-4 py-3 text-muted-foreground">{t.receivingDoctor || "Attending Doctor"}</td>
                      <td className="px-4 py-3">
                        <Badge
                          variant="outline"
                          className={
                            t.status === "IN_TRANSIT"
                              ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                              : t.status === "COMPLETED"
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                              : "bg-muted text-muted-foreground"
                          }
                        >
                          {t.status.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {t.status === "IN_TRANSIT" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-[11px] gap-1 text-emerald-600 hover:bg-emerald-500/10"
                            onClick={() => handleStatusChange(t, "COMPLETED")}
                          >
                            <CheckCircle2 className="size-3" />
                            Mark Received
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Transfer Modal */}
      <Dialog open={isTransferModalOpen} onOpenChange={setIsTransferModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={handleCreate}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Truck className="size-5 text-primary" />
                Initiate Inter-Facility Transfer
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Patient *</Label>
                <Select
                  value={form.patientId}
                  onValueChange={(val) => {
                    const pat = patients.find((p) => p.id === val);
                    setForm({
                      ...form,
                      patientId: val,
                      patientName: pat ? `${pat.firstName} ${pat.lastName}` : "",
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.firstName} {p.lastName} ({p.medicalRecordNo})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Destination Hospital / Facility *</Label>
                <Input
                  placeholder="e.g. Lagos University Teaching Hospital (LUTH)"
                  value={form.destinationFacility}
                  onChange={(e) => setForm({ ...form, destinationFacility: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Transport Mode</Label>
                  <Select
                    value={form.transportMode}
                    onValueChange={(val) => setForm({ ...form, transportMode: val })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALS_AMBULANCE">Advanced Life Support (ALS)</SelectItem>
                      <SelectItem value="BLS_AMBULANCE">Basic Life Support (BLS)</SelectItem>
                      <SelectItem value="CRITICAL_AIR">Air Medical Evacuation</SelectItem>
                      <SelectItem value="PRIVATE_VEHICLE">Private Vehicle Transfer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Urgency</Label>
                  <Select
                    value={form.urgency}
                    onValueChange={(val) => setForm({ ...form, urgency: val })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Routine / Low</SelectItem>
                      <SelectItem value="MEDIUM">Moderate Priority</SelectItem>
                      <SelectItem value="HIGH">High Priority</SelectItem>
                      <SelectItem value="EMERGENCY">Critical Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Transfer Reason / Clinical Summary *</Label>
                <Textarea
                  placeholder="Specialized care required, surgical intervention, ICU requirement..."
                  value={form.transferReason}
                  onChange={(e) => setForm({ ...form, transferReason: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Receiving Doctor</Label>
                  <Input
                    placeholder="e.g. Dr. A. B. Cole"
                    value={form.receivingDoctor}
                    onChange={(e) => setForm({ ...form, receivingDoctor: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Accompanying Nurse</Label>
                  <Input
                    placeholder="e.g. Nurse Chioma"
                    value={form.accompanyingNurse}
                    onChange={(e) => setForm({ ...form, accompanyingNurse: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsTransferModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                Dispatch Transfer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
