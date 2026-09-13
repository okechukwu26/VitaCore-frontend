"use client";

import { useState } from "react";
import {
  CalendarCheck,
  Plus,
  Search,
  Clock,
  User,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Building2,
  UserCheck,
  RotateCcw,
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
import { useAppointmentsQuery } from "@/hooks/query/appointments";
import { usePatientsQuery } from "@/hooks/query/patient";
import { useGetAllLocations } from "@/hooks/query/location";
import { useDepartmentsQuery } from "@/hooks/query/department";
import {
  useBookAppointmentMutation,
  useRescheduleAppointmentMutation,
  useUpdateAppointmentStatusMutation,
  useCancelAppointmentMutation,
} from "@/hooks/mutation/appointments";
import type { Appointment } from "@/lib/api/appointments";

export function AppointmentsView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Modals
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  // Forms
  const [bookForm, setBookForm] = useState({
    patientId: "",
    locationId: "",
    departmentId: "",
    reason: "",
    scheduledAt: "",
    durationMinutes: 30,
    notes: "",
  });
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [cancelReason, setCancelReason] = useState("");

  // Data Queries
  const { data: appointments = [], isLoading } = useAppointmentsQuery();
  const { data: patients = [] } = usePatientsQuery();
  const { data: locations = [] } = useGetAllLocations();
  const { data: departments = [] } = useDepartmentsQuery();

  // Mutations
  const bookMutation = useBookAppointmentMutation();
  const rescheduleMutation = useRescheduleAppointmentMutation(selectedAppointment?.id ?? "");
  const updateStatusMutation = useUpdateAppointmentStatusMutation(selectedAppointment?.id ?? "");
  const cancelMutation = useCancelAppointmentMutation(selectedAppointment?.id ?? "");

  const filteredAppointments = appointments.filter((apt) => {
    const patientName = `${apt.patient?.firstName ?? ""} ${apt.patient?.lastName ?? ""}`.toLowerCase();
    const mrn = (apt.patient?.medicalRecordNo ?? "").toLowerCase();
    const reason = (apt.reason ?? "").toLowerCase();
    const query = searchQuery.toLowerCase();

    const matchesSearch = patientName.includes(query) || mrn.includes(query) || reason.includes(query);
    const matchesStatus = statusFilter === "ALL" || apt.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const pendingCount = appointments.filter((a) => a.status === "PENDING" || a.status === "CONFIRMED").length;
  const checkedInCount = appointments.filter((a) => a.status === "CHECKED_IN" || a.status === "IN_PROGRESS").length;
  const completedCount = appointments.filter((a) => a.status === "COMPLETED").length;

  function handleBook(e: React.FormEvent) {
    e.preventDefault();
    if (!bookForm.patientId || !bookForm.scheduledAt) {
      toast.error("Please select a patient and scheduled date/time");
      return;
    }
    const locationId = bookForm.locationId || locations[0]?.id || "loc-main";

    bookMutation.mutate(
      {
        patientId: bookForm.patientId,
        locationId,
        departmentId: bookForm.departmentId || undefined,
        reason: bookForm.reason || "General Consultation",
        scheduledAt: new Date(bookForm.scheduledAt).toISOString(),
        durationMinutes: Number(bookForm.durationMinutes) || 30,
        notes: bookForm.notes,
      },
      {
        onSuccess: () => {
          setIsBookOpen(false);
          setBookForm({
            patientId: "",
            locationId: "",
            departmentId: "",
            reason: "",
            scheduledAt: "",
            durationMinutes: 30,
            notes: "",
          });
        },
      }
    );
  }

  function handleReschedule(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAppointment || !rescheduleDate) {
      toast.error("Please select a new date and time");
      return;
    }
    rescheduleMutation.mutate(
      { scheduledAt: new Date(rescheduleDate).toISOString() },
      {
        onSuccess: () => {
          setIsRescheduleOpen(false);
          setSelectedAppointment(null);
          setRescheduleDate("");
        },
      }
    );
  }

  function handleCancel(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAppointment) return;
    cancelMutation.mutate(cancelReason, {
      onSuccess: () => {
        setIsCancelOpen(false);
        setSelectedAppointment(null);
        setCancelReason("");
      },
    });
  }

  function handleQuickStatus(apt: Appointment, newStatus: string) {
    setSelectedAppointment(apt);
    updateStatusMutation.mutate(newStatus);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <CalendarCheck className="size-6 text-primary" />
            Appointments
          </h1>
          <p className="text-sm text-muted-foreground">
            Schedule outpatient consults, manage bookings, check-in arrivals, and track physician availability.
          </p>
        </div>

        <Button
          onClick={() => setIsBookOpen(true)}
          className="gap-2 bg-gradient-to-r from-primary to-sky-600 text-white shadow-md shadow-primary/20 hover:opacity-90"
        >
          <Plus className="size-4" />
          Book Appointment
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Upcoming</p>
              <p className="text-2xl font-extrabold text-foreground mt-1">{pendingCount}</p>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600">
              <Calendar className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Checked In</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1">{checkedInCount}</p>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <UserCheck className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Completed</p>
              <p className="text-2xl font-extrabold text-foreground mt-1">{completedCount}</p>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600">
              <CheckCircle2 className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Bookings</p>
              <p className="text-2xl font-extrabold text-foreground mt-1">{appointments.length}</p>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <CalendarCheck className="size-4" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card className="glass-card border-border/60 bg-card/60">
        <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by patient name, MRN, or reason..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-background/50"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="size-4 text-muted-foreground" />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px] bg-background/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                <SelectItem value="CHECKED_IN">Checked In</SelectItem>
                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
                <SelectItem value="NO_SHOW">No Show</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Appointments Table */}
      <Card className="glass-card border-border/60 bg-card/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Appointment Schedule</CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {filteredAppointments.length} appointments listed
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/60 bg-muted/40 text-muted-foreground font-semibold">
                <tr>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">MRN</th>
                  <th className="px-4 py-3">Date & Time</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-muted-foreground">
                      Loading appointments...
                    </td>
                  </tr>
                ) : filteredAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-muted-foreground">
                      <CalendarCheck className="mx-auto size-8 text-muted-foreground/40 mb-2" />
                      No appointments matching criteria.
                    </td>
                  </tr>
                ) : (
                  filteredAppointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-semibold text-foreground">
                        {apt.patient?.firstName} {apt.patient?.lastName}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground font-mono">
                        {apt.patient?.medicalRecordNo || "N/A"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-foreground">
                          {new Date(apt.scheduledAt).toLocaleDateString()}
                        </span>
                        <span className="block text-[10px] text-muted-foreground">
                          {new Date(apt.scheduledAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ({apt.durationMinutes} min)
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {apt.department?.name || "General Medicine"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground max-w-[180px] truncate">
                        {apt.reason || "Consultation"}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant="outline"
                          className={
                            apt.status === "CONFIRMED"
                              ? "bg-sky-500/10 text-sky-600 border-sky-500/30"
                              : apt.status === "CHECKED_IN"
                              ? "bg-teal-500/10 text-teal-600 border-teal-500/30"
                              : apt.status === "COMPLETED"
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                              : apt.status === "CANCELLED"
                              ? "bg-rose-500/10 text-rose-600 border-rose-500/30"
                              : "bg-muted text-muted-foreground"
                          }
                        >
                          {apt.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {apt.status === "CONFIRMED" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 px-2 text-[11px] gap-1 text-teal-600 hover:bg-teal-500/10"
                              onClick={() => handleQuickStatus(apt, "CHECKED_IN")}
                            >
                              <UserCheck className="size-3" />
                              Check In
                            </Button>
                          )}

                          {apt.status === "CHECKED_IN" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 px-2 text-[11px] gap-1 text-emerald-600 hover:bg-emerald-500/10"
                              onClick={() => handleQuickStatus(apt, "COMPLETED")}
                            >
                              <CheckCircle2 className="size-3" />
                              Complete
                            </Button>
                          )}

                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-[11px] gap-1"
                            onClick={() => {
                              setSelectedAppointment(apt);
                              setIsRescheduleOpen(true);
                            }}
                          >
                            <RotateCcw className="size-3" />
                            Reschedule
                          </Button>

                          {apt.status !== "CANCELLED" && apt.status !== "COMPLETED" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 px-2 text-[11px] gap-1 border-rose-500/30 text-rose-600 hover:bg-rose-500/10"
                              onClick={() => {
                                setSelectedAppointment(apt);
                                setIsCancelOpen(true);
                              }}
                            >
                              <XCircle className="size-3" />
                              Cancel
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
        </CardContent>
      </Card>

      {/* Book Appointment Modal */}
      <Dialog open={isBookOpen} onOpenChange={setIsBookOpen}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={handleBook}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CalendarCheck className="size-5 text-primary" />
                Book Appointment
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Patient *</Label>
                <Select
                  value={bookForm.patientId}
                  onValueChange={(val) => setBookForm({ ...bookForm, patientId: val })}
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

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Department</Label>
                  <Select
                    value={bookForm.departmentId}
                    onValueChange={(val) => setBookForm({ ...bookForm, departmentId: val })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((d) => (
                        <SelectItem key={d.id} value={d.id}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Location</Label>
                  <Select
                    value={bookForm.locationId}
                    onValueChange={(val) => setBookForm({ ...bookForm, locationId: val })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Facility location" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map((loc) => (
                        <SelectItem key={loc.id} value={loc.id}>
                          {loc.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Date & Time *</Label>
                  <Input
                    type="datetime-local"
                    value={bookForm.scheduledAt}
                    onChange={(e) => setBookForm({ ...bookForm, scheduledAt: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Duration (Minutes)</Label>
                  <Select
                    value={String(bookForm.durationMinutes)}
                    onValueChange={(val) => setBookForm({ ...bookForm, durationMinutes: Number(val) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="45">45 minutes</SelectItem>
                      <SelectItem value="60">60 minutes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Reason for Visit</Label>
                <Input
                  placeholder="e.g. Follow-up on hypertension, headache, routine check"
                  value={bookForm.reason}
                  onChange={(e) => setBookForm({ ...bookForm, reason: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Clinical Notes</Label>
                <Textarea
                  placeholder="Additional notes for clinician..."
                  value={bookForm.notes}
                  onChange={(e) => setBookForm({ ...bookForm, notes: e.target.value })}
                  rows={2}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsBookOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={bookMutation.isPending}>
                Confirm Booking
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Reschedule Modal */}
      <Dialog open={isRescheduleOpen} onOpenChange={setIsRescheduleOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleReschedule}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <RotateCcw className="size-5 text-primary" />
                Reschedule Appointment
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>New Date & Time *</Label>
                <Input
                  type="datetime-local"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsRescheduleOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={rescheduleMutation.isPending}>
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Cancel Modal */}
      <Dialog open={isCancelOpen} onOpenChange={setIsCancelOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleCancel}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-rose-600">
                <XCircle className="size-5" />
                Cancel Appointment
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Cancellation Reason</Label>
                <Input
                  placeholder="e.g. Patient requested cancellation, emergency conflict"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCancelOpen(false)}>
                Keep Appointment
              </Button>
              <Button type="submit" variant="destructive">
                Confirm Cancel
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
