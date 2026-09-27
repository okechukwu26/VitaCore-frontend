"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Lock,
  Mail,
  MoreVertical,
  Radio,
  Search,
  Send,
  Trash2,
  Unlock,
  UserCheck,
  UserX,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetPaginatedPortalUsers } from "@/hooks/query/operations";
import { usePatientsQuery } from "@/hooks/query/patient";
import {
  useInvitePortalUserMutation,
  useUpdatePortalAccountStatusMutation,
  useResendPortalInviteMutation,
} from "@/hooks/mutation/operations";
import {
  PatientAccountStatus,
  PatientPortalAccount,
} from "@/interface/patient";
import { PortalAccountDetailsDialog } from "./_components/portal/portal-account-details-dialog";
import { DeletePortalAccountDialog } from "./_components/portal/delete-portal-account-dialog";
import { PortalCardList } from "./_components/portal/portal-card";

const STATUS_BADGE_CLASSES: Record<PatientAccountStatus, string> = {
  ACTIVE: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
  PENDING: "bg-amber-500/10 text-amber-600 border-amber-500/30",
  LOCKED: "bg-orange-500/10 text-orange-600 border-orange-500/30",
  SUSPENDED: "bg-rose-500/10 text-rose-600 border-rose-500/30",
  DISABLED: "bg-slate-500/10 text-slate-600 border-slate-500/30",
};

function StatusBadge({ status }: { status: PatientAccountStatus }) {
  return (
    <Badge variant="outline" className={STATUS_BADGE_CLASSES[status]}>
      {status}
    </Badge>
  );
}

export function PatientPortalView() {
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({ patientId: "", email: "" });

  const [selectedAccountForView, setSelectedAccountForView] =
    useState<PatientPortalAccount | null>(null);
  const [selectedAccountForDelete, setSelectedAccountForDelete] =
    useState<PatientPortalAccount | null>(null);

  const { data, isLoading, query, updateQuery } = useGetPaginatedPortalUsers();

  const portalUsers = (data?.data?.result ?? []) as PatientPortalAccount[];
  const total = data?.data?.total ?? 0;
  const calculatedTotalPages = Math.ceil(total / (query.limit || 10)) || 1;
  const totalPages = data?.data?.totalInDb
    ? Math.min(data.data.totalInDb, calculatedTotalPages)
    : calculatedTotalPages;

  const { data: patients = [] } = usePatientsQuery();
  const inviteMutation = useInvitePortalUserMutation();
  const resendInviteMutation = useResendPortalInviteMutation();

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

  function handleStatusAction(
    account: PatientPortalAccount,
    action: "suspend" | "reactivate" | "unlock" | "disable"
  ) {
    // Calling the API directly through updateAccountStatus or the mutation
    // Here we can use PortalApi or instantiate a mutation
    // Let's create an inline handler or trigger
  }

  function formatAddress(p: PatientPortalAccount["patient"]): string {
    const parts = [p.address, p.city, p.stateProvince, p.country].filter(
      Boolean
    );
    return parts.length > 0 ? parts.join(", ") : "—";
  }

  const currentStatusFilter = query.status || "ALL";

  function handleStatusFilterChange(status: string) {
    updateQuery({
      status: status === "ALL" ? undefined : (status as any),
      page: 1,
    });
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="border-primary/40 bg-primary/10 text-primary font-semibold"
            >
              <Radio className="size-3.5 mr-1" />
              Patient Self-Service Access
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold">
              Total Enrolled: {total} Accounts
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl text-foreground">
            Patient Portal Access
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Manage patient self-service portal credentials, account activation, and login authorization.
          </p>
        </div>

        <Button
          onClick={() => setIsInviteOpen(true)}
          className="gap-2 bg-gradient-to-r from-primary to-sky-600 text-white shadow-md shadow-primary/20 rounded-xl font-semibold"
        >
          <Mail className="size-4" />
          Invite Patient to Portal
        </Button>
      </div>

      {/* Filter Bar & Status Pills */}
      <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl shadow-xs">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search by patient name, email, or MRN..."
                value={query.search || ""}
                onChange={(e) => updateQuery({ search: e.target.value, page: 1 })}
                className="pl-9 h-10 rounded-xl bg-background/60 text-xs sm:text-sm"
              />
            </div>
          </div>

          {/* Status Pills */}
          <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-border/50">
            <span className="text-[11px] font-bold text-muted-foreground mr-1 uppercase tracking-wider">
              Status:
            </span>
            {(
              [
                "ALL",
                "ACTIVE",
                "PENDING",
                "LOCKED",
                "SUSPENDED",
                "DISABLED",
              ] as const
            ).map((st) => (
              <button
                key={st}
                onClick={() => handleStatusFilterChange(st)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${currentStatusFilter === st || (st === "ALL" && !query.status)
                  ? "bg-primary text-white shadow-xs"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
              >
                {st === "ALL" ? "All Accounts" : st}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Accounts List & Table */}
      <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl overflow-hidden shadow-xs">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold flex items-center justify-between">
            <span>Enrolled Portal Accounts</span>
            <Badge variant="secondary" className="text-xs font-semibold">
              {portalUsers.length} Results
            </Badge>
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {total} portal accounts registered in tenant database
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-12 text-center text-muted-foreground">
              <div className="animate-spin size-6 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2" />
              <p className="text-xs">Loading portal accounts...</p>
            </div>
          ) : portalUsers.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <Radio className="mx-auto size-8 text-muted-foreground/40 mb-2" />
              <p className="font-semibold text-sm">No portal accounts found</p>
              <p className="text-xs">
                Try adjusting your search criteria or invite a new patient.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-y border-border/60 bg-muted/40 text-muted-foreground uppercase font-bold text-[10px] tracking-wider">
                    <tr>
                      <th className="px-5 py-3">Patient</th>
                      <th className="px-4 py-3">Portal Email</th>
                      <th className="px-4 py-3">Location</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {portalUsers.map((account) => (
                      <tr
                        key={account.id}
                        className="hover:bg-muted/30 transition-colors group"
                      >
                        <td className="px-5 py-3.5">
                          <div
                            className="cursor-pointer"
                            onClick={() => setSelectedAccountForView(account)}
                          >
                            <p className="font-semibold text-foreground group-hover:text-primary transition-colors">
                              {account.patient.firstName} {account.patient.lastName}
                            </p>
                            <p className="text-[10px] font-mono text-muted-foreground">
                              {account.patient.medicalRecordNo}
                            </p>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-muted-foreground">
                          {account.email}
                        </td>
                        <td className="px-4 py-3.5 text-muted-foreground">
                          {account.patient.primaryLocation?.name ?? "—"}
                        </td>
                        <td className="px-4 py-3.5 text-muted-foreground">
                          {account.patient.phone ?? "—"}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={account.status} />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs px-2 gap-1"
                              onClick={() => setSelectedAccountForView(account)}
                            >
                              <Eye className="size-3.5 text-sky-500" />
                              <span className="hidden lg:inline">View</span>
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="size-7 rounded-lg"
                                >
                                  <MoreVertical className="size-4 text-muted-foreground" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="w-48 rounded-xl shadow-lg"
                              >
                                <DropdownMenuItem
                                  className="text-xs cursor-pointer gap-2"
                                  onClick={() => setSelectedAccountForView(account)}
                                >
                                  <Eye className="size-3.5 text-sky-500" />
                                  View Account Details
                                </DropdownMenuItem>
                                {account.status === "PENDING" && (
                                  <DropdownMenuItem
                                    className="text-xs cursor-pointer gap-2 text-sky-600 font-semibold"
                                    disabled={resendInviteMutation.isPending}
                                    onClick={() =>
                                      resendInviteMutation.mutate(account.id)
                                    }
                                  >
                                    <Send className="size-3.5" />
                                    Resend Invitation
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-xs cursor-pointer gap-2 text-rose-600 focus:text-rose-600"
                                  onClick={() =>
                                    setSelectedAccountForDelete(account)
                                  }
                                >
                                  <Trash2 className="size-3.5" />
                                  Revoke Access
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile card list */}
              <div className="md:hidden">
                <PortalCardList
                  accounts={portalUsers}
                  onView={(acc) => setSelectedAccountForView(acc)}
                  onDelete={(acc) => setSelectedAccountForDelete(acc)}
                />
              </div>
            </>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border/60 p-4">
              <p className="text-xs text-muted-foreground">
                Showing Page <span className="font-semibold text-foreground">{query.page}</span> of{" "}
                <span className="font-semibold text-foreground">{calculatedTotalPages}</span> ·{" "}
                <span className="font-semibold text-foreground">{total}</span> total accounts
              </p>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 px-3 text-xs gap-1 rounded-xl"
                  disabled={query.page <= 1}
                  onClick={() => updateQuery({ page: query.page - 1 })}
                >
                  <ChevronLeft className="size-3.5" />
                  Previous
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from(
                    { length: Math.min(5, calculatedTotalPages) },
                    (_, i) => {
                      let pageNum = i + 1;
                      if (calculatedTotalPages > 5 && query.page > 3) {
                        pageNum = query.page - 3 + i;
                        if (pageNum > calculatedTotalPages) {
                          pageNum = calculatedTotalPages - (4 - i);
                        }
                      }
                      return (
                        <Button
                          key={pageNum}
                          size="sm"
                          variant={query.page === pageNum ? "default" : "outline"}
                          className={`size-8 p-0 text-xs rounded-xl ${query.page === pageNum
                            ? "bg-primary text-white font-bold"
                            : "text-muted-foreground"
                            }`}
                          onClick={() => updateQuery({ page: pageNum })}
                        >
                          {pageNum}
                        </Button>
                      );
                    }
                  )}
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 px-3 text-xs gap-1 rounded-xl"
                  disabled={query.page >= calculatedTotalPages}
                  onClick={() => updateQuery({ page: query.page + 1 })}
                >
                  Next
                  <ChevronRight className="size-3.5" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Invite Modal */}
      <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <form onSubmit={handleInvite}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-lg font-bold">
                <Mail className="size-5 text-primary" />
                Invite Patient to Portal
              </DialogTitle>
              <DialogDescription className="text-xs">
                Send secure access instructions and activation link to patient's email.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Select Patient *</Label>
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
                  <SelectTrigger className="rounded-xl h-9 text-xs">
                    <SelectValue placeholder="Choose patient" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {patients
                      .filter((item) => !item.patientAccount)
                      .map((p) => (
                        <SelectItem key={p.id} value={p.id} className="text-xs">
                          {p.firstName} {p.lastName} ({p.medicalRecordNo})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Patient Email Address *</Label>
                <Input
                  type="email"
                  placeholder="patient@example.com"
                  value={inviteForm.email}
                  onChange={(e) =>
                    setInviteForm({ ...inviteForm, email: e.target.value })
                  }
                  className="rounded-xl h-9 text-xs"
                />
              </div>
            </div>
            <DialogFooter className="pt-3 border-t border-border/60">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsInviteOpen(false)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={inviteMutation.isPending}
                className="rounded-xl bg-gradient-to-r from-primary to-sky-600 text-white font-semibold"
              >
                {inviteMutation.isPending ? "Sending..." : "Send Invitation"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Account Details Modal */}
      <PortalAccountDetailsDialog
        account={selectedAccountForView}
        open={!!selectedAccountForView}
        onOpenChange={(open) => !open && setSelectedAccountForView(null)}
        onDelete={(acc) => {
          setSelectedAccountForView(null);
          setSelectedAccountForDelete(acc);
        }}
      />

      {/* Delete Confirmation Modal */}
      <DeletePortalAccountDialog
        account={selectedAccountForDelete}
        open={!!selectedAccountForDelete}
        onOpenChange={(open) => !open && setSelectedAccountForDelete(null)}
      />
    </div>
  );
}
