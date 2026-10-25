import { Building2, Calendar, Edit2, Mail, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  const location = staffLocation(staff);
  const department = staffDepartment(staff);
  const roles = staff.membership.roles.map((r) => r.role.name);
  const employmentLabel = EMPLOYMENT_TYPES.find(
    (t) => t.value === staff.employmentType,
  )?.label;

  return (
    <div className="rounded-xl border border-border/60 bg-card p-4 shadow-xs">
      {/* Identity + status */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
            {staffInitials(staff)}
          </div>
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
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400"
            }
          >
            {staff.isActive ? "Active" : "Inactive"}
          </Badge>
          {staff.membership.type === "OWNER" && (
            <div className="mt-1 text-[10px] uppercase tracking-wide text-muted-foreground">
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
                className="px-1.5 py-0 text-[10px]"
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
      <div className="mt-3 space-y-1 border-t border-border/50 pt-3 text-xs">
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
      <div className="mt-3 space-y-1 border-t border-border/50 pt-3 text-xs">
        <div className="font-mono text-foreground">
          {staff.licenseNumber ?? <Muted>No license</Muted>}
        </div>
        <div className="text-muted-foreground">{employmentLabel ?? "—"}</div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Calendar className="h-3 w-3 shrink-0" />
          {formatDate(staff.hireDate)}
        </div>
      </div>

      <Button
        variant="outline"
        size="sm"
        className="mt-4 h-9 w-full gap-1 text-xs"
        onClick={() => onEdit(staff)}
      >
        <Edit2 className="h-3 w-3" />
        Edit
      </Button>
    </div>
  );
}
