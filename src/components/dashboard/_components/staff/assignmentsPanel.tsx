"use client";

import { useState } from "react";
import { Building2, Calendar, MapPin, Plus, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetDepartmentByLocationId } from "@/hooks";
import { useGetAllLocations } from "@/hooks/query/location";
import { useStaffAssignments } from "@/hooks/query/staff-assignment";
import {
  useCreateStaffAssignment,
  useEndStaffAssignment,
  useMakePrimaryAssignment,
  useMakeSecondaryAssignment,
} from "@/hooks/mutation/staff-assignment";
import { formatDate, NONE } from "./types";

interface AssignmentsPanelProps {
  staffProfileId: string;
  canCreate?: boolean;
  canUpdate?: boolean;
}

export function AssignmentsPanel({
  staffProfileId,
  canCreate = false,
  canUpdate = false,
}: AssignmentsPanelProps) {
  const { data, isLoading, refetch } = useStaffAssignments(staffProfileId);
  const assignments = data?.data ?? [];

  const createMutation = useCreateStaffAssignment();
  const endMutation = useEndStaffAssignment();
  const makePrimaryMutation = useMakePrimaryAssignment();
  const makeSecondaryMutation = useMakeSecondaryAssignment();

  const [showAdd, setShowAdd] = useState(false);
  const [newAssignment, setNewAssignment] = useState({
    locationId: NONE,
    departmentId: NONE,
    startDate: "",
    isPrimary: false,
  });

  const { data: locations = [] } = useGetAllLocations();
  const hasLocation = newAssignment.locationId !== NONE;
  const { data: departments = [] } = useGetDepartmentByLocationId(
    hasLocation ? newAssignment.locationId : "",
  );

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (newAssignment.locationId === NONE) return;

    createMutation.mutate(
      {
        staffProfileId,
        locationId: newAssignment.locationId,
        departmentId:
          newAssignment.departmentId === NONE
            ? undefined
            : newAssignment.departmentId,
        startDate: newAssignment.startDate
          ? new Date(newAssignment.startDate).toISOString()
          : undefined,
        isPrimary: newAssignment.isPrimary,
      },
      {
        onSuccess: () => {
          setShowAdd(false);
          setNewAssignment({
            locationId: NONE,
            departmentId: NONE,
            startDate: "",
            isPrimary: false,
          });
          refetch();
        },
      },
    );
  }

  return (
    <div className="space-y-4">
      {isLoading ? (
        <p className="py-4 text-sm text-muted-foreground">
          Loading location assignments...
        </p>
      ) : assignments.length === 0 ? (
        <div className="rounded-lg border border-border bg-muted/30 p-6 text-center">
          <p className="text-sm font-medium text-foreground">
            No location assignments yet
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Assign this staff member to primary or additional clinic locations.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {assignments.map((a) => (
            <div
              key={a.id}
              className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-card p-3 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  <span>{a.location?.name ?? "Location unavailable"}</span>
                  {a.isPrimary && (
                    <Badge variant="secondary" className="gap-1 text-xs">
                      <Star className="h-3 w-3" />
                      Primary
                    </Badge>
                  )}
                  {a.isActive ? (
                    <Badge className="border-success bg-success-subtle text-success">
                      Active
                    </Badge>
                  ) : (
                    <Badge variant="secondary">Ended</Badge>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  {a.department && (
                    <span className="flex items-center gap-1">
                      <Building2 className="h-3 w-3" />
                      {a.department.name}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    Started: {formatDate(a.startDate)}
                    {a.endDate ? ` · Ended: ${formatDate(a.endDate)}` : ""}
                  </span>
                </div>
              </div>

              {a.isActive && canUpdate && (
                <div className="flex flex-wrap items-center gap-2">
                  {!a.isPrimary ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs"
                      disabled={makePrimaryMutation.isPending}
                      onClick={() =>
                        makePrimaryMutation.mutate(
                          { id: a.id, staffProfileId },
                          { onSuccess: () => refetch() },
                        )
                      }
                    >
                      Make primary
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs"
                      disabled={makeSecondaryMutation.isPending}
                      onClick={() =>
                        makeSecondaryMutation.mutate(
                          { id: a.id, staffProfileId },
                          { onSuccess: () => refetch() },
                        )
                      }
                    >
                      Set secondary
                    </Button>
                  )}

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs text-destructive"
                    disabled={endMutation.isPending}
                    onClick={() =>
                      endMutation.mutate(
                        { id: a.id, staffProfileId },
                        { onSuccess: () => refetch() },
                      )
                    }
                  >
                    End assignment
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {canCreate &&
        (!showAdd ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setShowAdd(true)}
          >
            <Plus className="h-3.5 w-3.5" />
            Assign to location
          </Button>
        ) : (
          <form
            onSubmit={handleCreate}
            className="space-y-3 rounded-lg border border-border bg-muted/40 p-4"
          >
            <p className="text-sm font-semibold text-foreground">
              Assign to another location
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Location</Label>
                <Select
                  value={newAssignment.locationId}
                  onValueChange={(v) =>
                    setNewAssignment((prev) => ({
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
                  value={newAssignment.departmentId}
                  disabled={!hasLocation}
                  onValueChange={(v) =>
                    setNewAssignment((prev) => ({ ...prev, departmentId: v }))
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
                <Label htmlFor="assStartDate">Start date (optional)</Label>
                <Input
                  id="assStartDate"
                  type="date"
                  value={newAssignment.startDate}
                  onChange={(e) =>
                    setNewAssignment((prev) => ({
                      ...prev,
                      startDate: e.target.value,
                    }))
                  }
                />
              </div>

              <label className="flex h-10 items-center gap-2 text-sm text-foreground">
                <input
                  type="checkbox"
                  className="rounded border-input"
                  checked={newAssignment.isPrimary}
                  onChange={(e) =>
                    setNewAssignment((prev) => ({
                      ...prev,
                      isPrimary: e.target.checked,
                    }))
                  }
                />
                Set as primary location
              </label>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <Button
                type="submit"
                size="sm"
                disabled={
                  newAssignment.locationId === NONE || createMutation.isPending
                }
              >
                {createMutation.isPending ? "Assigning..." : "Create assignment"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAdd(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        ))}
    </div>
  );
}
