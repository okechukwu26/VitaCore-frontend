"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  Calendar,
  FileCheck2,
  MapPin,
  Plus,
  Star,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useGetDepartmentByLocationId,
  useStaffProfilesQuery,
} from "@/hooks";
import {
  useCreateStaffAssignment,
  useEndStaffAssignment,
  useMakePrimaryAssignment,
  useMakeSecondaryAssignment,
} from "@/hooks/mutation/staff-assignment";
import { useGetAllLocations } from "@/hooks/query/location";
import { useTenantStaffAssignments } from "@/hooks/query/staff-assignment";
import { usePendingCredentials } from "@/hooks/query/staff-credential";
import { StaffApi } from "@/lib/api/staff";
import { useAuthStore } from "@/stores/auth-store";
import { useQuery } from "@tanstack/react-query";
import { CredentialList } from "./_components/staff/credentialsPanel";
import { EditStaffDialog } from "./_components/staff/editStaffDialog";
import { StaffCard } from "./_components/staff/staffCard";
import {
  StaffFilters,
  type StaffFilterState,
} from "./_components/staff/staffFilters";
import { StaffPagination } from "./_components/staff/staffPagination";
import { StaffSummaryCards } from "./_components/staff/staffSummaryCards";
import { StaffTable } from "./_components/staff/staffTable";
import {
  ALL,
  formatDate,
  NONE,
  staffFullName,
  type StaffProfile,
} from "./_components/staff/types";

// ─── Assign Staff Modal (tenant-wide) ────────────────────────────────────
function AssignStaffModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const createMutation = useCreateStaffAssignment();
  const { data: locations = [] } = useGetAllLocations();
  const { data: staffRes } = useQuery({
    queryKey: ["staff-profiles", "assign-picker"],
    queryFn: () => StaffApi.getStaffProfiles({ page: 1, limit: 100 }),
    enabled: open,
  });
  const staffList = staffRes?.data?.result ?? [];

  const [form, setForm] = useState({
    staffProfileId: NONE,
    locationId: NONE,
    departmentId: NONE,
    startDate: "",
    isPrimary: false,
  });

  const hasLocation = form.locationId !== NONE;
  const { data: departments = [] } = useGetDepartmentByLocationId(
    hasLocation ? form.locationId : "",
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.staffProfileId === NONE || form.locationId === NONE) return;

    createMutation.mutate(
      {
        staffProfileId: form.staffProfileId,
        locationId: form.locationId,
        departmentId:
          form.departmentId === NONE ? undefined : form.departmentId,
        startDate: form.startDate
          ? new Date(form.startDate).toISOString()
          : undefined,
        isPrimary: form.isPrimary,
      },
      {
        onSuccess: () => {
          setForm({
            staffProfileId: NONE,
            locationId: NONE,
            departmentId: NONE,
            startDate: "",
            isPrimary: false,
          });
          onCreated();
          onClose();
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg shadow-lg">
        <DialogHeader>
          <DialogTitle>Assign staff to location</DialogTitle>
          <DialogDescription>
            Assign a staff member to an additional or primary facility location.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Staff member</Label>
            <Select
              value={form.staffProfileId}
              onValueChange={(v) =>
                setForm((prev) => ({ ...prev, staffProfileId: v }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select staff member" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>Select staff member...</SelectItem>
                {staffList.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {staffFullName(s)} ({s.employeeNo})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Location</Label>
              <Select
                value={form.locationId}
                onValueChange={(v) =>
                  setForm((prev) => ({
                    ...prev,
                    locationId: v,
                    departmentId: NONE,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Select location...</SelectItem>
                  {locations.map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      {l.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Department (optional)</Label>
              <Select
                value={form.departmentId}
                disabled={!hasLocation}
                onValueChange={(v) =>
                  setForm((prev) => ({ ...prev, departmentId: v }))
                }
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      !hasLocation ? "Select location first" : "Select..."
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>None</SelectItem>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="tenantAssStart">Start date (optional)</Label>
              <Input
                id="tenantAssStart"
                type="date"
                value={form.startDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, startDate: e.target.value }))
                }
              />
            </div>

            <label className="flex h-10 items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                className="rounded border-input"
                checked={form.isPrimary}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, isPrimary: e.target.checked }))
                }
              />
              Set as primary location
            </label>
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                form.staffProfileId === NONE ||
                form.locationId === NONE ||
                createMutation.isPending
              }
            >
              {createMutation.isPending ? "Assigning..." : "Create assignment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Tenant-wide Location Assignments Tab ────────────────────────────────
function LocationAssignmentsTab() {
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canCreate = hasPermission("staff-assignment:create");
  const canUpdate = hasPermission("staff-assignment:update");

  const [page, setPage] = useState(1);
  const [locationFilter, setLocationFilter] = useState(ALL);
  const [statusFilter, setStatusFilter] = useState<"true" | "false" | "all">(
    "true",
  );
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  const { data: locations = [] } = useGetAllLocations();
  const { data, isLoading, refetch } = useTenantStaffAssignments({
    page,
    limit: 15,
    ...(locationFilter !== ALL && { locationId: locationFilter }),
    ...(statusFilter !== "all" && { isActive: statusFilter }),
  });

  const makePrimaryMutation = useMakePrimaryAssignment();
  const makeSecondaryMutation = useMakeSecondaryAssignment();
  const endMutation = useEndStaffAssignment();

  const assignments = data?.data?.result ?? [];
  const totalPages = Math.max(data?.data?.totalPages ?? 1, 1);

  return (
    <div className="space-y-4">
      <Card className="border-border">
        <CardHeader className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
          <div>
            <CardTitle className="text-base font-semibold">
              Cross-location staff assignments
            </CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Assign staff members to primary or secondary hospital locations.
            </p>
          </div>
          {canCreate && (
            <Button
              size="sm"
              className="gap-1.5"
              onClick={() => setAssignModalOpen(true)}
            >
              <Plus className="h-4 w-4" />
              Assign to location
            </Button>
          )}
        </CardHeader>

        <CardContent className="space-y-4 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-full sm:w-56">
              <Select
                value={locationFilter}
                onValueChange={(v) => {
                  setLocationFilter(v);
                  setPage(1);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All locations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All locations</SelectItem>
                  {locations.map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      {l.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-full sm:w-44">
              <Select
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v as "true" | "false" | "all");
                  setPage(1);
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Active assignments</SelectItem>
                  <SelectItem value="false">Ended assignments</SelectItem>
                  <SelectItem value="all">All statuses</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Staff member</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Period</th>
                  <th className="px-4 py-3">Priority & status</th>
                  {canUpdate && <th className="px-4 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={canUpdate ? 6 : 5}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      Loading assignments...
                    </td>
                  </tr>
                ) : assignments.length === 0 ? (
                  <tr>
                    <td
                      colSpan={canUpdate ? 6 : 5}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      No location assignments match your filter.
                    </td>
                  </tr>
                ) : (
                  assignments.map((a) => {
                    const user = a.staffProfile?.membership?.user;
                    const name = user
                      ? `${user.firstName} ${user.lastName}`.trim()
                      : "Unknown staff";
                    return (
                      <tr key={a.id} className="hover:bg-muted/40">
                        <td className="px-4 py-3">
                          <div className="font-medium text-foreground">
                            {name}
                          </div>
                          {user?.email && (
                            <div className="text-xs text-muted-foreground">
                              {user.email}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <div className="flex items-center gap-1.5 font-medium text-foreground">
                            <MapPin className="h-3.5 w-3.5 text-primary" />
                            {a.location?.name ?? "—"}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5" />
                            {a.department?.name ?? "Unassigned"}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5" />
                            {formatDate(a.startDate)}
                            {a.endDate ? ` — ${formatDate(a.endDate)}` : ""}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {a.isPrimary && (
                              <Badge variant="secondary" className="gap-1 text-xs">
                                <Star className="h-3 w-3" />
                                Primary
                              </Badge>
                            )}
                            <Badge
                              className={
                                a.isActive
                                  ? "border-success bg-success-subtle text-success"
                                  : "border-border bg-muted text-muted-foreground"
                              }
                            >
                              {a.isActive ? "Active" : "Ended"}
                            </Badge>
                          </div>
                        </td>
                        {canUpdate && (
                          <td className="px-4 py-3 text-right">
                            {a.isActive ? (
                              <div className="flex justify-end gap-1.5">
                                {!a.isPrimary ? (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 text-xs"
                                    disabled={makePrimaryMutation.isPending}
                                    onClick={() =>
                                      makePrimaryMutation.mutate(
                                        {
                                          id: a.id,
                                          staffProfileId: a.staffProfileId,
                                        },
                                        { onSuccess: () => refetch() },
                                      )
                                    }
                                  >
                                    Make primary
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 text-xs"
                                    disabled={makeSecondaryMutation.isPending}
                                    onClick={() =>
                                      makeSecondaryMutation.mutate(
                                        {
                                          id: a.id,
                                          staffProfileId: a.staffProfileId,
                                        },
                                        { onSuccess: () => refetch() },
                                      )
                                    }
                                  >
                                    Set secondary
                                  </Button>
                                )}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-8 text-xs text-destructive"
                                  disabled={endMutation.isPending}
                                  onClick={() =>
                                    endMutation.mutate(
                                      {
                                        id: a.id,
                                        staffProfileId: a.staffProfileId,
                                      },
                                      { onSuccess: () => refetch() },
                                    )
                                  }
                                >
                                  End
                                </Button>
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                —
                              </span>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <AssignStaffModal
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        onCreated={() => refetch()}
      />
    </div>
  );
}

// ─── Credential Approvals Tab ────────────────────────────────────────────
function CredentialApprovalsTab() {
  const member = useAuthStore((s) => s.member);
  const isOwner = useAuthStore((s) => s.isOwner());
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<"PENDING" | "APPROVED" | "REJECTED" | "ALL">(
    "PENDING",
  );

  const { data, isLoading, refetch } = usePendingCredentials(page, 20, status);
  const credentials = data?.data?.result ?? [];
  const totalPages = Math.max(data?.data?.totalPages ?? 1, 1);

  return (
    <Card className="border-border">
      <CardHeader className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
        <div>
          <CardTitle className="text-base font-semibold">
            Credential verification queue
          </CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Review academic degrees, licenses, and certificates uploaded by staff.
          </p>
        </div>

        <div className="w-full sm:w-48">
          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v as typeof status);
              setPage(1);
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PENDING">Pending review</SelectItem>
              <SelectItem value="APPROVED">Approved</SelectItem>
              <SelectItem value="REJECTED">Rejected</SelectItem>
              <SelectItem value="ALL">All statuses</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-4">
        <CredentialList
          credentials={credentials}
          isLoading={isLoading}
          canApprove={true}
          canDelete={false}
          currentMembershipId={member?.id}
          isOwner={isOwner}
          showStaffOwner={true}
          onChanged={() => refetch()}
        />

        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-muted-foreground">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Main Staff Directory View ───────────────────────────────────────────
// ─── Main Staff Directory View ───────────────────────────────────────────
export function StaffDirectoryView() {
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const hasAnyPermission = useAuthStore((s) => s.hasAnyPermission);

  const canViewDirectory = hasAnyPermission([
    "org:staff:read",
    "staff-profile:read",
    "staff-profile:update",
  ]);
  const canViewAssignments = hasAnyPermission([
    "staff-assignment:read",
    "staff-assignment:create",
    "staff-assignment:update",
  ]);
  const canApproveCredentials = hasPermission("staff-credential:approve");

  const { data: pendingCredsData } = usePendingCredentials(
    1,
    1,
    "PENDING",
    canApproveCredentials,
  );
  const pendingCount = pendingCredsData?.data?.totalInDb ?? 0;

  const {
    data,
    isLoading,
    isFetching,
    isPlaceholderData,
    query,
    updateQuery,
    refetch,
  } = useStaffProfilesQuery({
    enabled: canViewDirectory,
  });

  const [editing, setEditing] = useState<StaffProfile | null>(null);

  const staff = data?.data.result ?? [];
  const total = data?.data?.total ?? 0;
  const totalPages = Math.max(data?.data?.totalPages ?? 1, 1);

  const [searchInput, setSearchInput] = useState(query.search ?? "");
  const [debouncedSearch, setDebouncedSearch] = useState(searchInput);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    const next = debouncedSearch.trim();
    if (next !== (query.search ?? ""))
      updateQuery({ search: next || undefined, page: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, updateQuery]);

  useEffect(() => {
    if (!isPlaceholderData && data && query.page > totalPages) {
      updateQuery({ page: totalPages });
    }
  }, [data, isPlaceholderData, query.page, totalPages, updateQuery]);

  const filters: StaffFilterState = {
    search: searchInput,
    locationId: query.locationId ?? ALL,
    departmentId: query.departmentId ?? ALL,
  };

  function handleFilterChange(patch: Partial<StaffFilterState>) {
    if (patch.search !== undefined) setSearchInput(patch.search);

    const updates: Parameters<typeof updateQuery>[0] = {};
    if (patch.locationId !== undefined)
      updates.locationId =
        patch.locationId === ALL ? undefined : patch.locationId;
    if (patch.departmentId !== undefined)
      updates.departmentId =
        patch.departmentId === ALL ? undefined : patch.departmentId;

    if (Object.keys(updates).length > 0) updateQuery({ ...updates, page: 1 });
  }

  const defaultTab = canViewDirectory
    ? "directory"
    : canViewAssignments
      ? "assignments"
      : canApproveCredentials
        ? "approvals"
        : "directory";

  const triggerClass =
    "gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground " +
    "data-[state=active]:bg-primary/10 data-[state=active]:text-primary " +
    "data-[state=active]:shadow-none";

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-foreground">
            <Users className="h-6 w-6 text-primary" />
            Hospital staff directory
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage staff profiles, cross-location assignments, and credential
            approvals.
          </p>
        </div>
      </div>

      <Tabs
        defaultValue={defaultTab}
        orientation="horizontal"
        className="flex w-full min-w-0 flex-col gap-4"
      >
        {/* Tab bar: its own block at the top */}
        <div className="w-full overflow-x-auto rounded-xl border border-border bg-card p-1.5">
          <TabsList className="flex h-auto w-full min-w-max justify-start gap-1 bg-transparent p-0">
            {canViewDirectory && (
              <TabsTrigger value="directory" className={triggerClass}>
                <Users className="h-4 w-4" />
                Staff directory
              </TabsTrigger>
            )}
            {canViewAssignments && (
              <TabsTrigger value="assignments" className={triggerClass}>
                <MapPin className="h-4 w-4" />
                Location assignments
              </TabsTrigger>
            )}
            {canApproveCredentials && (
              <TabsTrigger value="approvals" className={triggerClass}>
                <FileCheck2 className="h-4 w-4" />
                Credential approvals
                {pendingCount > 0 && (
                  <Badge className="ml-1 border-warning bg-warning-subtle px-1.5 py-0 text-xs text-warning tabular-nums">
                    {pendingCount}
                  </Badge>
                )}
              </TabsTrigger>
            )}
          </TabsList>
        </div>

        {canViewDirectory && (
          <TabsContent value="directory" className="mt-0 space-y-6">
            <StaffSummaryCards staff={staff} total={total} />

            <Card className="border-border">
              <CardHeader className="pb-3">
                <StaffFilters
                  filters={filters}
                  onChange={handleFilterChange}
                  isFetching={isFetching && !isLoading}
                />
              </CardHeader>

              <CardContent className="p-0">
                <div
                  className={
                    isPlaceholderData
                      ? "opacity-60 transition-opacity"
                      : "transition-opacity"
                  }
                >
                  {/* Mobile: cards */}
                  <div className="space-y-3 p-4 md:hidden">
                    {isLoading ? (
                      <p className="py-8 text-center text-sm text-muted-foreground">
                        Loading staff directory...
                      </p>
                    ) : staff.length === 0 ? (
                      <p className="py-8 text-center text-sm text-muted-foreground">
                        No staff members found matching criteria.
                      </p>
                    ) : (
                      staff.map((s) => (
                        <StaffCard key={s.id} staff={s} onEdit={setEditing} />
                      ))
                    )}
                  </div>

                  {/* md and up: table */}
                  <div className="hidden md:block">
                    <StaffTable
                      staff={staff}
                      isLoading={isLoading}
                      onEdit={setEditing}
                    />
                  </div>
                </div>

                <StaffPagination
                  page={query.page}
                  limit={query.limit}
                  total={total}
                  totalPages={totalPages}
                  disabled={isPlaceholderData}
                  onPageChange={(page) => updateQuery({ page })}
                  onLimitChange={(limit) => updateQuery({ limit, page: 1 })}
                />
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {canViewAssignments && (
          <TabsContent value="assignments" className="mt-0">
            <LocationAssignmentsTab />
          </TabsContent>
        )}

        {canApproveCredentials && (
          <TabsContent value="approvals" className="mt-0">
            <CredentialApprovalsTab />
          </TabsContent>
        )}
      </Tabs>

      {editing && (
        <EditStaffDialog
          key={editing.id}
          staff={editing}
          onClose={() => setEditing(null)}
          refetch={refetch}
        />
      )}
    </div>
  );
}
