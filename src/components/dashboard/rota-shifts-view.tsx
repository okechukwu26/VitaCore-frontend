"use client";

import { useState } from "react";
import {
  CalendarDays,
  Plus,
  Search,
  Clock,
  Sun,
  Sunset,
  Moon,
  Trash2,
  Users,
  MapPin,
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
import { useStaffShiftsQuery } from "@/hooks/query/operations";
import {
  useScheduleShiftMutation,
  useDeleteShiftMutation,
} from "@/hooks/mutation/operations";
import type { StaffShift } from "@/lib/api/rota";

export function RotaShiftsView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [shiftFilter, setShiftFilter] = useState("ALL");
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [shiftToDelete, setShiftToDelete] = useState<string | null>(null);

  const [shiftForm, setShiftForm] = useState({
    staffName: "",
    role: "Staff Nurse",
    department: "Inpatient Services",
    shiftType: "MORNING" as "MORNING" | "AFTERNOON" | "NIGHT" | "ON_CALL",
    shiftDate: new Date().toISOString().slice(0, 10),
    startTime: "07:00",
    endTime: "15:00",
    wardOrLocation: "Female Surgical Ward",
  });

  const { data: shifts = [], isLoading } = useStaffShiftsQuery();
  const scheduleMutation = useScheduleShiftMutation();
  const deleteMutation = useDeleteShiftMutation(shiftToDelete ?? "");

  const filteredShifts = shifts.filter((s) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      s.staffName.toLowerCase().includes(q) ||
      s.role.toLowerCase().includes(q) ||
      s.wardOrLocation.toLowerCase().includes(q);
    const matchesShift = shiftFilter === "ALL" || s.shiftType === shiftFilter;
    return matchesSearch && matchesShift;
  });

  const morningCount = shifts.filter((s) => s.shiftType === "MORNING").length;
  const afternoonCount = shifts.filter((s) => s.shiftType === "AFTERNOON").length;
  const nightOrCallCount = shifts.filter((s) => s.shiftType === "NIGHT" || s.shiftType === "ON_CALL").length;

  function handleSchedule(e: React.FormEvent) {
    e.preventDefault();
    if (!shiftForm.staffName || !shiftForm.wardOrLocation) {
      toast.error("Staff name and ward / location are required");
      return;
    }

    scheduleMutation.mutate(
      {
        ...shiftForm,
        status: "SCHEDULED",
      },
      {
        onSuccess: () => {
          setIsScheduleModalOpen(false);
          setShiftForm({
            staffName: "",
            role: "Staff Nurse",
            department: "Inpatient Services",
            shiftType: "MORNING",
            shiftDate: new Date().toISOString().slice(0, 10),
            startTime: "07:00",
            endTime: "15:00",
            wardOrLocation: "Female Surgical Ward",
          });
        },
      }
    );
  }

  function handleDelete(id: string) {
    setShiftToDelete(id);
    deleteMutation.mutate(undefined, {
      onSuccess: () => {
        setShiftToDelete(null);
      },
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-primary" />
            Duty Rota & Shifts Roster
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Coordinate clinical shifts, on-call schedules, theatre rotations, and inpatient duty assignments.
          </p>
        </div>
        <Button onClick={() => setIsScheduleModalOpen(true)} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" />
          Schedule Shift
        </Button>
      </div>

      {/* Shift Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Total Scheduled</span>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold">{shifts.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">Active roster shifts</div>
          </CardContent>
        </Card>

        <Card className="border-amber-500/20 bg-amber-500/5 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-amber-600 dark:text-amber-400">
              <span>Morning Shifts</span>
              <Sun className="h-4 w-4 text-amber-600" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              {morningCount}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-amber-600/80">07:00 — 15:00 Day roster</div>
          </CardContent>
        </Card>

        <Card className="border-blue-500/20 bg-blue-500/5 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-blue-600 dark:text-blue-400">
              <span>Afternoon Shifts</span>
              <Sunset className="h-4 w-4 text-blue-600" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {afternoonCount}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-blue-600/80">14:00 — 21:00 Evening roster</div>
          </CardContent>
        </Card>

        <Card className="border-purple-500/20 bg-purple-500/5 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-purple-600 dark:text-purple-400">
              <span>Night & On-Call</span>
              <Moon className="h-4 w-4 text-purple-600" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {nightOrCallCount}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-purple-600/80">Overnight emergency coverage</div>
          </CardContent>
        </Card>
      </div>

      {/* Rota Table */}
      <Card className="border-border/60 shadow-xs">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search staff, location, ward..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Select value={shiftFilter} onValueChange={setShiftFilter}>
                <SelectTrigger className="h-9 w-full sm:w-44">
                  <SelectValue placeholder="All Shifts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Shifts</SelectItem>
                  <SelectItem value="MORNING">Morning (Day)</SelectItem>
                  <SelectItem value="AFTERNOON">Afternoon</SelectItem>
                  <SelectItem value="NIGHT">Night Duty</SelectItem>
                  <SelectItem value="ON_CALL">Emergency On-Call</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 border-y border-border text-xs uppercase text-muted-foreground font-semibold">
                <tr>
                  <th className="px-4 py-3">Shift Type</th>
                  <th className="px-4 py-3">Assigned Staff</th>
                  <th className="px-4 py-3">Department & Ward</th>
                  <th className="px-4 py-3">Date & Working Hours</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      Loading duty schedule...
                    </td>
                  </tr>
                ) : filteredShifts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      No duty shifts scheduled for selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredShifts.map((shift) => (
                    <tr key={shift.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        {shift.shiftType === "MORNING" ? (
                          <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 gap-1">
                            <Sun className="h-3 w-3" /> Morning
                          </Badge>
                        ) : shift.shiftType === "AFTERNOON" ? (
                          <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 gap-1">
                            <Sunset className="h-3 w-3" /> Afternoon
                          </Badge>
                        ) : shift.shiftType === "NIGHT" ? (
                          <Badge className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20 gap-1">
                            <Moon className="h-3 w-3" /> Night
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="gap-1 font-semibold">
                            <Clock className="h-3 w-3" /> On-Call
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-foreground">{shift.staffName}</div>
                        <div className="text-xs text-muted-foreground">{shift.role}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="flex items-center gap-1 font-medium text-foreground">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <span>{shift.wardOrLocation}</span>
                        </div>
                        <div className="text-muted-foreground mt-0.5">{shift.department}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="font-medium text-foreground">
                          {new Date(shift.shiftDate).toLocaleDateString(undefined, {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          })}
                        </div>
                        <div className="text-muted-foreground font-mono">
                          {shift.startTime} — {shift.endTime}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
                          {shift.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDelete(shift.id)}
                        >
                          <Trash2 className="h-4 w-4" />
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

      {/* Schedule Shift Modal */}
      <Dialog open={isScheduleModalOpen} onOpenChange={setIsScheduleModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Duty Shift</DialogTitle>
            <DialogDescription>
              Schedule clinician or nursing staff to an operational shift and ward location.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSchedule} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="staffName">Staff Full Name</Label>
              <Input
                id="staffName"
                placeholder="e.g. Nurse Chioma Okafor"
                value={shiftForm.staffName}
                onChange={(e) => setShiftForm({ ...shiftForm, staffName: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="shiftRole">Role</Label>
                <Input
                  id="shiftRole"
                  placeholder="e.g. SNO / Senior Nurse"
                  value={shiftForm.role}
                  onChange={(e) => setShiftForm({ ...shiftForm, role: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="shiftType">Shift Type</Label>
                <Select
                  value={shiftForm.shiftType}
                  onValueChange={(val: any) => setShiftForm({ ...shiftForm, shiftType: val })}
                >
                  <SelectTrigger id="shiftType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MORNING">Morning (07:00 - 15:00)</SelectItem>
                    <SelectItem value="AFTERNOON">Afternoon (14:00 - 21:00)</SelectItem>
                    <SelectItem value="NIGHT">Night Duty (20:00 - 08:00)</SelectItem>
                    <SelectItem value="ON_CALL">Emergency On-Call</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="wardLoc">Ward / Location</Label>
                <Input
                  id="wardLoc"
                  placeholder="e.g. Intensive Care Unit"
                  value={shiftForm.wardOrLocation}
                  onChange={(e) => setShiftForm({ ...shiftForm, wardOrLocation: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="shiftDate">Shift Date</Label>
                <Input
                  id="shiftDate"
                  type="date"
                  value={shiftForm.shiftDate}
                  onChange={(e) => setShiftForm({ ...shiftForm, shiftDate: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="startTime">Start Time</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={shiftForm.startTime}
                  onChange={(e) => setShiftForm({ ...shiftForm, startTime: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="endTime">End Time</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={shiftForm.endTime}
                  onChange={(e) => setShiftForm({ ...shiftForm, endTime: e.target.value })}
                  required
                />
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsScheduleModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={scheduleMutation.isPending}>
                {scheduleMutation.isPending ? "Assigning..." : "Confirm Schedule"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
