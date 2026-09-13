"use client";

import { useState } from "react";
import {
  Clock,
  LogIn,
  LogOut,
  Calendar,
  CheckCircle2,
  XCircle,
  Plus,
  Search,
  UserCheck,
  AlertCircle,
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
import {
  useTodayAttendanceQuery,
  useLeaveRequestsQuery,
} from "@/hooks/query/operations";
import {
  useClockInMutation,
  useClockOutMutation,
  useApplyLeaveMutation,
  useUpdateLeaveStatusMutation,
} from "@/hooks/mutation/operations";
import type { LeaveRequest } from "@/lib/api/attendance";

export function AttendanceLeaveView() {
  const [activeTab, setActiveTab] = useState<"attendance" | "leave">("attendance");
  const [clockStaffName, setClockStaffName] = useState("");
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [leaveSearch, setLeaveSearch] = useState("");
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);

  const [leaveForm, setLeaveForm] = useState({
    staffName: "",
    role: "Medical Officer",
    department: "Clinical Services",
    leaveType: "ANNUAL" as "ANNUAL" | "SICK" | "MATERNITY" | "PATERNITY" | "CASUAL" | "STUDY",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    daysCount: 7,
    reason: "",
  });

  const { data: attendanceList = [], isLoading: loadingAttendance } = useTodayAttendanceQuery();
  const { data: leaveRequests = [], isLoading: loadingLeave } = useLeaveRequestsQuery();

  const clockInMutation = useClockInMutation();
  const clockOutMutation = useClockOutMutation();
  const applyLeaveMutation = useApplyLeaveMutation();
  const updateLeaveStatusMutation = useUpdateLeaveStatusMutation(selectedLeave?.id ?? "");

  const filteredLeaves = leaveRequests.filter((l) => {
    const q = leaveSearch.toLowerCase();
    return l.staffName.toLowerCase().includes(q) || l.leaveType.toLowerCase().includes(q) || l.reason.toLowerCase().includes(q);
  });

  function handleClockIn() {
    if (!clockStaffName.trim()) {
      toast.error("Please enter staff full name to clock in");
      return;
    }
    clockInMutation.mutate(clockStaffName, {
      onSuccess: () => setClockStaffName(""),
    });
  }

  function handleClockOut() {
    if (!clockStaffName.trim()) {
      toast.error("Please enter staff full name to clock out");
      return;
    }
    clockOutMutation.mutate(clockStaffName, {
      onSuccess: () => setClockStaffName(""),
    });
  }

  function handleApplyLeave(e: React.FormEvent) {
    e.preventDefault();
    if (!leaveForm.staffName || !leaveForm.reason) {
      toast.error("Staff name and reason are required");
      return;
    }

    applyLeaveMutation.mutate(
      {
        ...leaveForm,
        daysCount: Number(leaveForm.daysCount) || 1,
        status: "PENDING",
      },
      {
        onSuccess: () => {
          setIsLeaveModalOpen(false);
          setLeaveForm({
            staffName: "",
            role: "Medical Officer",
            department: "Clinical Services",
            leaveType: "ANNUAL",
            startDate: new Date().toISOString().slice(0, 10),
            endDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
            daysCount: 7,
            reason: "",
          });
        },
      }
    );
  }

  function handleUpdateLeaveStatus(id: string, status: "APPROVED" | "REJECTED") {
    setSelectedLeave(leaveRequests.find((l) => l.id === id) ?? null);
    updateLeaveStatusMutation.mutate(status);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Clock className="h-6 w-6 text-primary" />
            Attendance & Leave Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time biometric & web time-tracking, punctuality audits, and staff leave approvals.
          </p>
        </div>
        <Button onClick={() => setIsLeaveModalOpen(true)} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" />
          Apply for Leave
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab("attendance")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
            activeTab === "attendance"
              ? "border-primary text-primary font-semibold"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Today&apos;s Time Clock ({attendanceList.length} Clocked)
        </button>
        <button
          onClick={() => setActiveTab("leave")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
            activeTab === "leave"
              ? "border-primary text-primary font-semibold"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Leave Applications & Approvals ({leaveRequests.length})
        </button>
      </div>

      {activeTab === "attendance" ? (
        <div className="space-y-4">
          {/* Quick Clock-in/out widget */}
          <Card className="border-border/60 bg-muted/20 shadow-xs">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="relative flex-1 w-full">
                  <Input
                    placeholder="Enter employee name to clock in or clock out..."
                    value={clockStaffName}
                    onChange={(e) => setClockStaffName(e.target.value)}
                    className="h-10 bg-background"
                  />
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Button
                    onClick={handleClockIn}
                    disabled={clockInMutation.isPending}
                    className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white h-10 flex-1 sm:flex-initial"
                  >
                    <LogIn className="h-4 w-4" />
                    Clock In
                  </Button>
                  <Button
                    onClick={handleClockOut}
                    disabled={clockOutMutation.isPending}
                    variant="outline"
                    className="gap-2 h-10 flex-1 sm:flex-initial"
                  >
                    <LogOut className="h-4 w-4" />
                    Clock Out
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Today's Attendance Table */}
          <Card className="border-border/60 shadow-xs">
            <CardHeader>
              <CardTitle className="text-base">Today&apos;s Presence Log</CardTitle>
              <CardDescription>
                Timestamped arrivals and departures for {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted/50 border-y border-border text-xs uppercase text-muted-foreground font-semibold">
                    <tr>
                      <th className="px-4 py-3">Staff Member</th>
                      <th className="px-4 py-3">Role & Dept</th>
                      <th className="px-4 py-3">Clock In</th>
                      <th className="px-4 py-3">Clock Out</th>
                      <th className="px-4 py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {loadingAttendance ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                          Loading attendance records...
                        </td>
                      </tr>
                    ) : attendanceList.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                          No staff clocked in yet today.
                        </td>
                      </tr>
                    ) : (
                      attendanceList.map((rec) => (
                        <tr key={rec.id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3 font-semibold text-foreground">
                            {rec.staffName}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <div className="text-foreground">{rec.role}</div>
                            <div className="text-muted-foreground">{rec.department}</div>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                            {rec.clockInTime || "—"}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                            {rec.clockOutTime || "On Duty (Active)"}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
                              {rec.status}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        /* Leave Requests Tab */
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search staff, reason..."
                  value={leaveSearch}
                  onChange={(e) => setLeaveSearch(e.target.value)}
                  className="pl-9 h-9"
                />
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted/50 border-y border-border text-xs uppercase text-muted-foreground font-semibold">
                  <tr>
                    <th className="px-4 py-3">Staff Member</th>
                    <th className="px-4 py-3">Leave Type</th>
                    <th className="px-4 py-3">Period & Duration</th>
                    <th className="px-4 py-3">Reason</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right">Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {loadingLeave ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                        Loading leave requests...
                      </td>
                    </tr>
                  ) : filteredLeaves.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                        No leave applications found.
                      </td>
                    </tr>
                  ) : (
                    filteredLeaves.map((req) => (
                      <tr key={req.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-foreground">{req.staffName}</div>
                          <div className="text-xs text-muted-foreground">{req.role}</div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="text-xs font-semibold">
                            {req.leaveType}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <div className="font-medium text-foreground">
                            {new Date(req.startDate).toLocaleDateString()} — {new Date(req.endDate).toLocaleDateString()}
                          </div>
                          <div className="text-muted-foreground">{req.daysCount} calendar days</div>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground max-w-[200px] truncate">
                          {req.reason}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {req.status === "APPROVED" ? (
                            <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
                              Approved
                            </Badge>
                          ) : req.status === "PENDING" ? (
                            <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20">
                              Pending
                            </Badge>
                          ) : (
                            <Badge variant="destructive">Rejected</Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {req.status === "PENDING" ? (
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                size="sm"
                                className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                                onClick={() => handleUpdateLeaveStatus(req.id, "APPROVED")}
                              >
                                Approve
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs text-destructive hover:bg-destructive/10"
                                onClick={() => handleUpdateLeaveStatus(req.id, "REJECTED")}
                              >
                                Reject
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">Decided</span>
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
      )}

      {/* Apply Leave Modal */}
      <Dialog open={isLeaveModalOpen} onOpenChange={setIsLeaveModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Apply for Clinical Leave</DialogTitle>
            <DialogDescription>
              Submit an annual, sick, casual, or study leave application for departmental endorsement.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleApplyLeave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="leaveStaff">Staff Full Name</Label>
              <Input
                id="leaveStaff"
                placeholder="e.g. Dr. David Adeleke"
                value={leaveForm.staffName}
                onChange={(e) => setLeaveForm({ ...leaveForm, staffName: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="leaveType">Leave Type</Label>
                <Select
                  value={leaveForm.leaveType}
                  onValueChange={(val: any) => setLeaveForm({ ...leaveForm, leaveType: val })}
                >
                  <SelectTrigger id="leaveType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ANNUAL">Annual Leave</SelectItem>
                    <SelectItem value="SICK">Medical / Sick Leave</SelectItem>
                    <SelectItem value="CASUAL">Casual / Compassionate</SelectItem>
                    <SelectItem value="MATERNITY">Maternity Leave</SelectItem>
                    <SelectItem value="PATERNITY">Paternity Leave</SelectItem>
                    <SelectItem value="STUDY">Study / CME Leave</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="daysCount">Number of Days</Label>
                <Input
                  id="daysCount"
                  type="number"
                  min={1}
                  value={leaveForm.daysCount}
                  onChange={(e) => setLeaveForm({ ...leaveForm, daysCount: Number(e.target.value) })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={leaveForm.startDate}
                  onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={leaveForm.endDate}
                  onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reason">Justification & Handover Remarks</Label>
              <Textarea
                id="reason"
                placeholder="Details of duty handover and contact during absence..."
                rows={3}
                value={leaveForm.reason}
                onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                required
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsLeaveModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={applyLeaveMutation.isPending}>
                {applyLeaveMutation.isPending ? "Submitting..." : "Submit Application"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
