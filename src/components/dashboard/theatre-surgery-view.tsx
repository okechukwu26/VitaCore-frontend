"use client";

import { useState } from "react";
import {
  Scissors,
  Plus,
  Search,
  Clock,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Activity,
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
import { useTheatreSchedulesQuery } from "@/hooks/query/operations";
import { usePatientsQuery } from "@/hooks/query/patient";
import {
  useBookSurgeryMutation,
  useUpdateSurgeryStatusMutation,
} from "@/hooks/mutation/operations";
import type { SurgerySchedule } from "@/lib/api/theatre";

export function TheatreSurgeryView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedSurgery, setSelectedSurgery] = useState<SurgerySchedule | null>(null);

  const [bookForm, setBookForm] = useState({
    patientName: "",
    mrn: "",
    procedure: "",
    theatreSuite: "Main Operating Suite 1",
    leadSurgeon: "",
    anesthetist: "",
    scheduledStart: "",
    estimatedDurationMinutes: 120,
  });
  const [statusUpdateForm, setStatusUpdateForm] = useState({ status: "COMPLETED", postOpNotes: "" });

  const { data: schedules = [], isLoading } = useTheatreSchedulesQuery();
  const { data: patients = [] } = usePatientsQuery();

  const bookMutation = useBookSurgeryMutation();
  const updateStatusMutation = useUpdateSurgeryStatusMutation(selectedSurgery?.id ?? "");

  const filteredSchedules = schedules.filter((s) => {
    const q = searchQuery.toLowerCase();
    return s.patientName.toLowerCase().includes(q) || s.procedure.toLowerCase().includes(q) || s.theatreSuite.toLowerCase().includes(q);
  });

  function handleBook(e: React.FormEvent) {
    e.preventDefault();
    if (!bookForm.patientName || !bookForm.procedure || !bookForm.leadSurgeon) {
      toast.error("Please fill patient, procedure, and lead surgeon");
      return;
    }

    bookMutation.mutate(
      {
        ...bookForm,
        scheduledStart: bookForm.scheduledStart ? new Date(bookForm.scheduledStart).toISOString() : new Date().toISOString(),
        estimatedDurationMinutes: Number(bookForm.estimatedDurationMinutes) || 120,
        preOpClearance: "CLEARED",
      },
      {
        onSuccess: () => {
          setIsBookModalOpen(false);
          setBookForm({
            patientName: "",
            mrn: "",
            procedure: "",
            theatreSuite: "Main Operating Suite 1",
            leadSurgeon: "",
            anesthetist: "",
            scheduledStart: "",
            estimatedDurationMinutes: 120,
          });
        },
      }
    );
  }

  function handleStatusSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSurgery) return;

    updateStatusMutation.mutate(statusUpdateForm, {
      onSuccess: () => {
        setIsStatusModalOpen(false);
        setSelectedSurgery(null);
        setStatusUpdateForm({ status: "COMPLETED", postOpNotes: "" });
      },
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Scissors className="size-6 text-primary" />
            Operating Theatre & Surgery
          </h1>
          <p className="text-sm text-muted-foreground">
            Surgical bookings, operating theatre schedules, surgical team assignments, and post-op documentation.
          </p>
        </div>

        <Button
          onClick={() => setIsBookModalOpen(true)}
          className="gap-2 bg-gradient-to-r from-primary to-sky-600 text-white shadow-md shadow-primary/20"
        >
          <Plus className="size-4" />
          Book Surgery
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">In Progress</p>
              <p className="text-2xl font-extrabold text-amber-600 mt-1">
                {schedules.filter((s) => s.status === "IN_PROGRESS").length}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
              <Activity className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Scheduled Today</p>
              <p className="text-2xl font-extrabold text-sky-600 mt-1">
                {schedules.filter((s) => s.status === "SCHEDULED").length}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
              <Clock className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Completed Surgeries</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                {schedules.filter((s) => s.status === "COMPLETED").length}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <CheckCircle2 className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card className="glass-card border-border/60 bg-card/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Theatre Schedule</CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {filteredSchedules.length} surgical sessions logged
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/60 bg-muted/40 text-muted-foreground font-semibold">
                <tr>
                  <th className="px-4 py-3">Patient & MRN</th>
                  <th className="px-4 py-3">Procedure</th>
                  <th className="px-4 py-3">Theatre Suite</th>
                  <th className="px-4 py-3">Surgical Team</th>
                  <th className="px-4 py-3">Schedule Time</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-muted-foreground">
                      Loading theatre schedule...
                    </td>
                  </tr>
                ) : filteredSchedules.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-muted-foreground">
                      <Scissors className="mx-auto size-8 text-muted-foreground/40 mb-2" />
                      No surgical sessions found.
                    </td>
                  </tr>
                ) : (
                  filteredSchedules.map((surg) => (
                    <tr key={surg.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-semibold text-foreground">
                        {surg.patientName}
                        <span className="block text-[10px] text-muted-foreground font-mono">{surg.mrn}</span>
                      </td>
                      <td className="px-4 py-3 text-foreground font-medium max-w-[200px]">{surg.procedure}</td>
                      <td className="px-4 py-3 text-muted-foreground">{surg.theatreSuite}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        <span className="font-semibold text-foreground block">{surg.leadSurgeon}</span>
                        <span className="text-[10px]">Anes: {surg.anesthetist}</span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {new Date(surg.scheduledStart).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        <span className="block text-[10px]">({surg.estimatedDurationMinutes} mins)</span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant="outline"
                          className={
                            surg.status === "IN_PROGRESS"
                              ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                              : surg.status === "COMPLETED"
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                              : "bg-sky-500/10 text-sky-600 border-sky-500/30"
                          }
                        >
                          {surg.status.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-[11px] gap-1"
                          onClick={() => {
                            setSelectedSurgery(surg);
                            setIsStatusModalOpen(true);
                          }}
                        >
                          Update Status
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Book Surgery Modal */}
      <Dialog open={isBookModalOpen} onOpenChange={setIsBookModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={handleBook}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Scissors className="size-5 text-primary" />
                Book Surgical Procedure
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Patient *</Label>
                <Select
                  value={bookForm.patientName}
                  onValueChange={(val) => {
                    const pat = patients.find((p) => `${p.firstName} ${p.lastName}` === val);
                    setBookForm({
                      ...bookForm,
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

              <div className="space-y-1.5">
                <Label>Procedure Name *</Label>
                <Input
                  placeholder="e.g. Laparoscopic Cholecystectomy"
                  value={bookForm.procedure}
                  onChange={(e) => setBookForm({ ...bookForm, procedure: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Lead Surgeon *</Label>
                  <Input
                    placeholder="e.g. Dr. O. Adeleke"
                    value={bookForm.leadSurgeon}
                    onChange={(e) => setBookForm({ ...bookForm, leadSurgeon: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Anesthesiologist</Label>
                  <Input
                    placeholder="e.g. Dr. S. Eze"
                    value={bookForm.anesthetist}
                    onChange={(e) => setBookForm({ ...bookForm, anesthetist: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Theatre Suite</Label>
                  <Select
                    value={bookForm.theatreSuite}
                    onValueChange={(val) => setBookForm({ ...bookForm, theatreSuite: val })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Main Operating Suite 1">Main Operating Suite 1</SelectItem>
                      <SelectItem value="Labour & Delivery Theatre 2">Labour & Delivery Theatre 2</SelectItem>
                      <SelectItem value="Endoscopy & Minor Suite 3">Endoscopy & Minor Suite 3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Duration (Minutes)</Label>
                  <Input
                    type="number"
                    min={15}
                    value={bookForm.estimatedDurationMinutes}
                    onChange={(e) => setBookForm({ ...bookForm, estimatedDurationMinutes: Number(e.target.value) })}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsBookModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={bookMutation.isPending}>
                Schedule Surgery
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Status Update Modal */}
      <Dialog open={isStatusModalOpen} onOpenChange={setIsStatusModalOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleStatusSubmit}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="size-5 text-primary" />
                Update Surgery Status & Post-Op Notes
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Surgery Status</Label>
                <Select
                  value={statusUpdateForm.status}
                  onValueChange={(val) => setStatusUpdateForm({ ...statusUpdateForm, status: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                    <SelectItem value="POSTPONED">Postponed</SelectItem>
                    <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Post-Op Clinical Notes</Label>
                <Textarea
                  placeholder="Estimated blood loss, implants used, transfer to recovery ward..."
                  value={statusUpdateForm.postOpNotes}
                  onChange={(e) => setStatusUpdateForm({ ...statusUpdateForm, postOpNotes: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsStatusModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateStatusMutation.isPending}>
                Save Status
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
