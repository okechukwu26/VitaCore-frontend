"use client";

import { useState } from "react";
import {
  Radio,
  Plus,
  Search,
  UserCheck,
  ShieldCheck,
  ShieldAlert,
  Mail,
  KeyRound,
  Lock,
  Unlock,
  Send,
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
import { usePortalUsersQuery } from "@/hooks/query/operations";
import { usePatientsQuery } from "@/hooks/query/patient";
import {
  useInvitePortalUserMutation,
  useTogglePortalAccessMutation,
} from "@/hooks/mutation/operations";
import type { PatientPortalUser } from "@/lib/api/portal";

export function PatientPortalView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<PatientPortalUser | null>(null);

  const [inviteForm, setInviteForm] = useState({ patientId: "", email: "" });

  const { data: portalUsers = [], isLoading } = usePortalUsersQuery();
  const { data: patients = [] } = usePatientsQuery();

  const inviteMutation = useInvitePortalUserMutation();
  const toggleAccessMutation = useTogglePortalAccessMutation(selectedUser?.id ?? "");

  const filteredUsers = portalUsers.filter((u) => {
    const name = u.patientName.toLowerCase();
    const email = u.email.toLowerCase();
    const mrn = u.mrn.toLowerCase();
    const q = searchQuery.toLowerCase();
    return name.includes(q) || email.includes(q) || mrn.includes(q);
  });

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteForm.patientId || !inviteForm.email) {
      toast.error("Please select a patient and provide their email");
      return;
    }

    inviteMutation.mutate(inviteForm, {
      onSuccess: () => {
        setIsInviteOpen(false);
        setInviteForm({ patientId: "", email: "" });
      },
    });
  }

  function handleToggleAccess(user: PatientPortalUser) {
    setSelectedUser(user);
    const newStatus = user.portalAccessStatus === "ACTIVE" ? "DISABLED" : "ACTIVE";
    toggleAccessMutation.mutate(newStatus);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Radio className="size-6 text-primary" />
            Patient Portal Access
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage patient self-service portal credentials, medical record access, invitations, and security policies.
          </p>
        </div>

        <Button
          onClick={() => setIsInviteOpen(true)}
          className="gap-2 bg-gradient-to-r from-primary to-sky-600 text-white shadow-md shadow-primary/20"
        >
          <Mail className="size-4" />
          Invite Patient to Portal
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Active Portal Users</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                {portalUsers.filter((u) => u.portalAccessStatus === "ACTIVE").length}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <ShieldCheck className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pending Invitations</p>
              <p className="text-2xl font-extrabold text-amber-600 mt-1">
                {portalUsers.filter((u) => u.portalAccessStatus === "INVITED").length}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
              <Mail className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Enrolled</p>
              <p className="text-2xl font-extrabold text-foreground mt-1">{portalUsers.length}</p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <UserCheck className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card className="glass-card border-border/60 bg-card/60">
        <CardContent className="p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by patient name, email, or MRN..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-background/50"
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="glass-card border-border/60 bg-card/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Enrolled Portal Accounts</CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {filteredUsers.length} portal accounts registered
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border/60 bg-muted/40 text-muted-foreground font-semibold">
                <tr>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">MRN</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Portal Status</th>
                  <th className="px-4 py-3">Last Login</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-muted-foreground">
                      Loading portal accounts...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-muted-foreground">
                      <Radio className="mx-auto size-8 text-muted-foreground/40 mb-2" />
                      No portal users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-semibold text-foreground">{user.patientName}</td>
                      <td className="px-4 py-3 text-muted-foreground font-mono">{user.mrn}</td>
                      <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                      <td className="px-4 py-3">
                        <Badge
                          variant="outline"
                          className={
                            user.portalAccessStatus === "ACTIVE"
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                              : user.portalAccessStatus === "INVITED"
                              ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                              : "bg-rose-500/10 text-rose-600 border-rose-500/30"
                          }
                        >
                          {user.portalAccessStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : "Never"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-[11px] gap-1"
                          onClick={() => handleToggleAccess(user)}
                        >
                          {user.portalAccessStatus === "ACTIVE" ? (
                            <>
                              <Lock className="size-3 text-rose-600" />
                              Disable
                            </>
                          ) : (
                            <>
                              <Unlock className="size-3 text-emerald-600" />
                              Enable
                            </>
                          )}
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

      {/* Invite Modal */}
      <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleInvite}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Mail className="size-5 text-primary" />
                Invite Patient to Portal
              </DialogTitle>
              <DialogDescription>
                Send secure access instructions and activation link to patient's email.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Select Patient *</Label>
                <Select
                  value={inviteForm.patientId}
                  onValueChange={(val) => {
                    const pat = patients.find((p) => p.id === val);
                    setInviteForm({
                      patientId: val,
                      email: pat?.email || "",
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose patient" />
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
                <Label>Patient Email Address *</Label>
                <Input
                  type="email"
                  placeholder="patient@example.com"
                  value={inviteForm.email}
                  onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsInviteOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={inviteMutation.isPending}>
                Send Invitation
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
