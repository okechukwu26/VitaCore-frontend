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
  Calendar,
  Filter,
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
import { useDebouncedValue } from "@/hooks/query/useDebounceSearch";
import { AppPagination } from "@/components/dashboard/_components/AppPagination";
import {
  useBookSurgeryMutation,
  useUpdateSurgeryStatusMutation,
} from "@/hooks/mutation/operations";
import type { SurgerySchedule } from "@/lib/api/theatre";

export function TheatreSurgeryView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedSurgery, setSelectedSurgery] = useState<SurgerySchedule | null>(null);

  const debouncedSearch = useDebouncedValue(searchQuery, 350);

  const [bookForm, setBookForm] = useState({
    patientName: "",
    mrn: "",
    procedure: "",
    theatreSuite: "Main Operating Suite 1",
    leadSurgeon: "",
    anesthetist: "",
    scheduledStart: new Date(Date.now() + 3600000).toISOString().slice(0, 16),
    estimatedDurationMinutes: 120,
  });
  const [statusUpdateForm, setStatusUpdateForm] = useState({ status: "COMPLETED", postOpNotes: "" });

  const { data: schedules = [], isLoading } = useTheatreSchedulesQuery({
    search: debouncedSearch || undefined,
    status: statusFilter !== "ALL" ? statusFilter : undefined,
  });
  const { data: patients = [] } = usePatientsQuery();

  const totalItems = schedules.length;
  const paginatedSchedules = schedules.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const bookMutation = useBookSurgeryMutation();
  const updateStatusMutation = useUpdateSurgeryStatusMutation(selectedSurgery?.id ?? "");

  function handleBook(e: React.FormEvent) {
    e.preventDefault();
    if (!bookForm.patientName || !bookForm.procedure || !bookForm.leadSurgeon) {
      toast.error("Please fill patient, procedure, and lead surgeon");
      return;
    }

    bookMutation.mutate(
      {
        ...bookForm,
        scheduledStart: bookForm.scheduledStart
          ? new Date(bookForm.scheduledStart).toISOString()
          : new Date().toISOString(),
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
            scheduledStart: new Date(Date.now() + 3600000).toISOString().slice(0, 16),
            estimatedDurationMinutes: 120,
          });
        },
      }
    );
  }

  function handleStatusSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSurgery) return;

    updateStatusMutation.mutate(
      {
        id: selectedSurgery.id,
        status: statusUpdateForm.status,
        postOpNotes: statusUpdateForm.postOpNotes,
      },
      {
        onSuccess: () => {
          setIsStatusModalOpen(false);
          setSelectedSurgery(null);
          setStatusUpdateForm({ status: "COMPLETED", postOpNotes: "" });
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
            <Scissors className="size-6 text-primary" />
            Operating Theatre & Surgery
          </h1>
          <p className="text-sm text-muted-foreground">
            Surgical bookings, operating theatre schedules, surgical team assignments, and post-op documentation.
          </p>
        </div>

        <Button
          onClick={() => setIsBookModalOpen(true)}
          className="gap-2 bg-primary text-primary-foreground"
        >
          <Plus className="size-4" />
          Book Surgery
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">In Progress</p>
              <p className="text-2xl font-semibold text-warning mt-1">
                {schedules.filter((s) => s.status === "IN_PROGRESS").length}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-warning-subtle text-warning">
              <Activity className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Scheduled Sessions</p>
              <p className="text-2xl font-semibold text-info mt-1">
                {schedules.filter((s) => s.status === "SCHEDULED").length}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-info-subtle text-info">
              <Clock className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Completed Surgeries</p>
              <p className="text-2xl font-semibold text-success mt-1">
                {schedules.filter((s) => s.status === "COMPLETED").length}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-lg bg-success-subtle text-success">
              <CheckCircle2 className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table & Controls */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-3 border-b border-border">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle className="text-base font-semibold">Theatre Schedule & Surgeries</CardTitle>
              <CardDescription className="text-xs text-muted-foreground mt-0.5">
                {totalItems} surgical session{totalItems === 1 ? "" : "s"} logged
              </CardDescription>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
              <div className="flex items-center gap-1">
                {(["ALL", "SCHEDULED", "IN_PROGRESS", "COMPLETED"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => {
                      setStatusFilter(status);
                      setCurrentPage(1);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold border transition-all ${
                      statusFilter === status
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {status.replace("_", " ")}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-60">
                <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search procedure, surgeon, patient..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-8 h-8 text-xs rounded-lg"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-muted text-muted-foreground font-semibold">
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
                ) : paginatedSchedules.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-muted-foreground">
                      <Scissors className="mx-auto size-8 text-muted-foreground/40 mb-2" />
                      No surgical sessions found matching filters.
                    </td>
                  </tr>
                ) : (
                  paginatedSchedules.map((surg) => (
                    <tr key={surg.id} className="hover:bg-muted transition-colors">
                      <td className="px-4 py-3 font-semibold text-foreground">
                        {surg.patientName}
                        <span className="block text-xs text-muted-foreground font-mono">{surg.mrn}</span>
                      </td>
                      <td className="px-4 py-3 text-foreground font-medium max-w-[220px]">
                        {surg.procedure}
                        {surg.postOpNotes && (
                          <span className="block text-xs text-muted-foreground truncate italic mt-0.5">
                            Notes: {surg.postOpNotes}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{surg.theatreSuite}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        <span className="font-semibold text-foreground block">{surg.leadSurgeon}</span>
                        <span className="text-xs">Anes: {surg.anesthetist || "Unassigned"}</span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        <span className="font-semibold text-foreground">
                          {new Date(surg.scheduledStart).toLocaleDateString()}{" "}
                          {new Date(surg.scheduledStart).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                        <span className="block text-xs">({surg.estimatedDurationMinutes} mins)</span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant="outline"
                          className={
                            surg.status === "IN_PROGRESS"
                              ? "bg-warning-subtle text-warning border-warning font-semibold"
                              : surg.status === "COMPLETED"
                              ? "bg-success-subtle text-success border-success font-semibold"
                              : "bg-info-subtle text-info border-info font-semibold"
                          }
                        >
                          {surg.status.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2.5 text-xs gap-1"
                          onClick={() => {
                            setSelectedSurgery(surg);
                            setStatusUpdateForm({
                              status:
                                surg.status === "SCHEDULED"
                                  ? "IN_PROGRESS"
                                  : surg.status === "IN_PROGRESS"
                                  ? "COMPLETED"
                                  : surg.status,
                              postOpNotes: surg.postOpNotes || "",
                            });
                            setIsStatusModalOpen(true);
                          }}
                        >
                          <FileText className="size-3" />
                          <span>Update Status</span>
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {totalItems > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-border text-xs text-muted-foreground">
              <span>
                Showing {Math.min((currentPage - 1) * pageSize + 1, totalItems)} to{" "}
                {Math.min(currentPage * pageSize, totalItems)} of {totalItems} entries
              </span>
              <AppPagination
                page={currentPage}
                limit={pageSize}
                total={totalItems}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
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
              <DialogDescription>
                Assign theatre suite, surgical team, and time slot for a patient operation.
              </DialogDescription>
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
                      mrn: pat?.medicalRecordNo ?? "",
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
                      <SelectItem value="Orthopaedic Suite 4">Orthopaedic Suite 4</SelectItem>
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

              <div className="space-y-1.5">
                <Label>Scheduled Date & Time *</Label>
                <Input
                  type="datetime-local"
                  value={bookForm.scheduledStart}
                  onChange={(e) => setBookForm({ ...bookForm, scheduledStart: e.target.value })}
                />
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
              <DialogDescription>
                {selectedSurgery?.procedure} • {selectedSurgery?.patientName}
              </DialogDescription>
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
                    <SelectItem value="SCHEDULED">Scheduled</SelectItem>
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
