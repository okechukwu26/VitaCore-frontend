"use client";

import { useState } from "react";
import {
  HeartPulse,
  Plus,
  Search,
  AlertCircle,
  CheckCircle2,
  Droplet,
  UserCheck,
  Calendar,
  Layers,
  ArrowRightLeft,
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
import { useBloodInventoryQuery, useBloodUnitsQuery } from "@/hooks/query/operations";
import { usePatientsQuery } from "@/hooks/query/patient";
import {
  useLogBloodUnitMutation,
  useRequestCrossmatchMutation,
} from "@/hooks/mutation/operations";
import type { BloodUnit } from "@/lib/api/blood-bank";

export function BloodBankView() {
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

  const { data: inventory = [], isLoading: isInventoryLoading } = useBloodInventoryQuery();
  const { data: units = [], isLoading: isUnitsLoading } = useBloodUnitsQuery();
  const { data: patients = [] } = usePatientsQuery();

  const logUnitMutation = useLogBloodUnitMutation();
  const requestCrossmatchMutation = useRequestCrossmatchMutation();

  const totalUnits = inventory.reduce((acc, item) => acc + item.availableUnits, 0);
  const criticalGroups = inventory.filter((item) => item.status === "CRITICAL_LOW");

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
      }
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
      }
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <HeartPulse className="size-6 text-rose-600" />
            Blood Bank & Transfusion
          </h1>
          <p className="text-sm text-muted-foreground">
            Monitor real-time blood group stock levels, donor intake logs, compatibility crossmatches, and emergency reserves.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setIsCrossmatchOpen(true)} className="gap-1.5">
            <ArrowRightLeft className="size-4 text-rose-600" />
            Request Crossmatch
          </Button>
          <Button
            onClick={() => setIsLogUnitOpen(true)}
            className="gap-2 bg-gradient-to-r from-rose-600 to-rose-700 text-white shadow-md shadow-rose-600/20"
          >
            <Plus className="size-4" />
            Log Blood Unit
          </Button>
        </div>
      </div>

      {/* Critical Stock Alert Banner */}
      {criticalGroups.length > 0 && (
        <Card className="border-rose-500/40 bg-rose-500/10">
          <CardContent className="p-3.5 flex items-center gap-3 text-xs text-rose-700 dark:text-rose-300 font-semibold">
            <AlertCircle className="size-5 shrink-0 text-rose-600" />
            <span>
              Critical low reserve alert for blood groups:{" "}
              {criticalGroups.map((g) => g.bloodGroup).join(", ")}. Prioritize donor drives.
            </span>
          </CardContent>
        </Card>
      )}

      {/* Blood Group Matrix Cards */}
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-8">
        {inventory.map((item) => {
          const isCritical = item.status === "CRITICAL_LOW";
          const isLow = item.status === "LOW";

          return (
            <Card
              key={item.bloodGroup}
              className={`glass-card text-center p-3 transition-all hover:scale-105 border-t-4 ${
                isCritical
                  ? "border-t-rose-600 bg-rose-500/5"
                  : isLow
                  ? "border-t-amber-500 bg-amber-500/5"
                  : "border-t-emerald-500 bg-card/60"
              }`}
            >
              <span className="font-extrabold text-lg text-foreground block">{item.bloodGroup}</span>
              <p className="text-2xl font-black mt-1 text-foreground">{item.availableUnits}</p>
              <p className="text-[10px] text-muted-foreground uppercase font-semibold">Units Avail</p>
              <Badge
                variant="outline"
                className={`mt-2 text-[8px] px-1 py-0 font-bold uppercase ${
                  isCritical
                    ? "bg-rose-500/10 text-rose-600 border-rose-500/30"
                    : isLow
                    ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                    : "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                }`}
              >
                {item.status.replace("_", " ")}
              </Badge>
            </Card>
          );
        })}
      </div>

      {/* Blood Units Table */}
      <Card className="glass-card border-border/60 bg-card/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Blood Bank Unit Registry</CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {units.length} verified blood units in storage
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/60 bg-muted/40 text-muted-foreground font-semibold">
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
                {units.map((unit) => (
                  <tr key={unit.unitNumber} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-foreground">{unit.unitNumber}</td>
                    <td className="px-4 py-3 font-extrabold text-rose-600">{unit.bloodGroup}</td>
                    <td className="px-4 py-3 text-foreground">{unit.donorName}</td>
                    <td className="px-4 py-3 text-muted-foreground">{new Date(unit.collectionDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-muted-foreground">{new Date(unit.expiryDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-emerald-600 font-medium text-[11px]">{unit.screenedTests}</td>
                    <td className="px-4 py-3 text-muted-foreground">{unit.storageLocation}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={
                          unit.status === "AVAILABLE"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                            : "bg-purple-500/10 text-purple-600 border-purple-500/30"
                        }
                      >
                        {unit.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Log Unit Modal */}
      <Dialog open={isLogUnitOpen} onOpenChange={setIsLogUnitOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleLogUnit}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-rose-600">
                <Droplet className="size-5" />
                Log Blood Unit Intake
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Blood Group *</Label>
                  <Select
                    value={unitForm.bloodGroup}
                    onValueChange={(val) => setUnitForm({ ...unitForm, bloodGroup: val })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["O+", "A+", "B+", "AB+", "O-", "A-", "B-", "AB-"].map((bg) => (
                        <SelectItem key={bg} value={bg}>
                          {bg}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Donor Name / ID *</Label>
                  <Input
                    placeholder="e.g. Tunde Bakare"
                    value={unitForm.donorName}
                    onChange={(e) => setUnitForm({ ...unitForm, donorName: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Screening Panel Results</Label>
                <Input
                  value={unitForm.screenedTests}
                  onChange={(e) => setUnitForm({ ...unitForm, screenedTests: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Storage Refrigerator</Label>
                <Input
                  value={unitForm.storageLocation}
                  onChange={(e) => setUnitForm({ ...unitForm, storageLocation: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsLogUnitOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={logUnitMutation.isPending} className="bg-rose-600 hover:bg-rose-700 text-white">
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
                <ArrowRightLeft className="size-5 text-rose-600" />
                Request Compatibility Crossmatch
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Patient *</Label>
                <Select
                  value={crossmatchForm.patientName}
                  onValueChange={(val) => {
                    const pat = patients.find((p) => `${p.firstName} ${p.lastName}` === val);
                    setCrossmatchForm({
                      ...crossmatchForm,
                      patientName: val,
                      mrn: pat?.medicalRecordNo || "MRN-2026",
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => (
                      <SelectItem key={p.id} value={`${p.firstName} ${p.lastName}`}>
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
                    onChange={(e) => setCrossmatchForm({ ...crossmatchForm, requiredUnits: Number(e.target.value) })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Urgency</Label>
                  <Select
                    value={crossmatchForm.urgency}
                    onValueChange={(val) => setCrossmatchForm({ ...crossmatchForm, urgency: val })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ROUTINE">Routine (2h)</SelectItem>
                      <SelectItem value="URGENT">Urgent (45m)</SelectItem>
                      <SelectItem value="EMERGENCY_STAT">Emergency STAT (Uncrossmatched O-)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Transfusion Indication *</Label>
                <Input
                  placeholder="e.g. Severe intra-operative hemorrhage, Hb < 7.0 g/dL"
                  value={crossmatchForm.indication}
                  onChange={(e) => setCrossmatchForm({ ...crossmatchForm, indication: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCrossmatchOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={requestCrossmatchMutation.isPending}>
                Process Request
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
