import { Building2, Calendar, Edit2, Eye, Mail, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/dashboard/_components/profile-avatar-upload";
import { useAuthStore } from "@/stores/auth-store";
import {
  EMPLOYMENT_TYPES,
  formatDate,
  staffDepartment,
  staffFullName,
  staffInitials,
  staffLocation,
  type StaffProfile,
} from "./types";

const Muted = ({ children }: { children: React.ReactNode }) => (
  <span className="text-muted-foreground">{children}</span>
);

export function StaffCard({
  staff,
  onEdit,
}: {
  staff: StaffProfile;
  onEdit: (s: StaffProfile) => void;
}) {
  const canEditProfile = useAuthStore((s) =>
    s.hasPermission("staff-profile:update"),
  );
  const canManageOtherTabs = useAuthStore((s) =>
    s.hasAnyPermission([
      "staff-assignment:read",
      "staff-assignment:create",
      "staff-assignment:update",
      "staff-credential:read",
      "staff-credential:upload",
      "staff-credential:approve",
    ]),
  );
  const canOpenActions = canEditProfile || canManageOtherTabs;

  const location = staffLocation(staff);
  const department = staffDepartment(staff);
  const roles = staff.membership.roles.map((r) => r.role.name);
  const employmentLabel = EMPLOYMENT_TYPES.find(
    (t) => t.value === staff.employmentType,
  )?.label;

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      {/* Identity + status */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar
            src={staff.membership.user.profileUrl}
            alt={staffFullName(staff)}
            initials={staffInitials(staff)}
            className="h-10 w-10"
          />
          <div className="min-w-0">
            <div className="truncate font-semibold text-foreground">
              {staffFullName(staff)}
            </div>
            <div className="font-mono text-xs text-muted-foreground">
              {staff.employeeNo}
            </div>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <Badge
            className={
              staff.isActive
                ? "border-success bg-success-subtle text-success"
                : "border-warning bg-warning-subtle text-warning"
            }
          >
            {staff.isActive ? "Active" : "Inactive"}
          </Badge>
          {staff.membership.type === "OWNER" && (
            <div className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
              Owner
            </div>
          )}
        </div>
      </div>

      {/* Job & roles */}
      <div className="mt-3 text-xs">
        <div className="font-medium text-foreground">
          {staff.jobTitle ?? <Muted>No job title</Muted>}
        </div>
        <div className="text-muted-foreground">{staff.specialty ?? "—"}</div>
        <div className="mt-1 flex flex-wrap gap-1">
          {roles.length > 0 ? (
            roles.map((r) => (
              <Badge
                key={r}
                variant="secondary"
                className="px-1.5 py-0 text-xs"
              >
                {r}
              </Badge>
            ))
          ) : (
            <Muted>No role</Muted>
          )}
        </div>
      </div>

      {/* Placement + contact */}
      <div className="mt-3 space-y-1 border-t border-border pt-3 text-xs">
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3 w-3 shrink-0 text-muted-foreground" />
          {location ? location.name : <Muted>Unassigned</Muted>}
        </div>
        <div className="flex items-center gap-1.5">
          <Building2 className="h-3 w-3 shrink-0 text-muted-foreground" />
          {department ? department.name : <Muted>Unassigned</Muted>}
        </div>
        <div className="flex items-center gap-1.5">
          <Mail className="h-3 w-3 shrink-0 text-muted-foreground" />
          <span className="truncate">{staff.membership.user.email}</span>
        </div>
      </div>

      {/* License & employment */}
      <div className="mt-3 space-y-1 border-t border-border pt-3 text-xs">
        <div className="font-mono text-foreground">
          {staff.licenseNumber ?? <Muted>No license</Muted>}
        </div>
        <div className="text-muted-foreground">{employmentLabel ?? "—"}</div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Calendar className="h-3 w-3 shrink-0" />
          {formatDate(staff.hireDate)}
        </div>
      </div>

      {canOpenActions && (
        <Button
          variant="outline"
          size="sm"
          className="mt-4 h-9 w-full gap-1 text-xs"
          onClick={() => onEdit(staff)}
        >
          {canEditProfile ? (
            <>
              <Edit2 className="h-3 w-3" />
              Edit
            </>
          ) : (
            <>
              <Eye className="h-3 w-3" />
              Manage
            </>
          )}
        </Button>
      )}
    </div>
  );
}
