import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  ShieldCheck,
  PenLine,
  Lock,
  X,
  ArrowLeftRight,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { MembershipRole, Permission, Role } from "@/interface/role";
import type { MembershipWithUser } from "./types";
import { getMembershipName } from "./util";
import {
  useAssignRole,
  useChangeRole,
  useRemoveRole,
} from "@/hooks/mutation/memberRole";

function getFlattenedPermissions(memberRoles: MembershipRole[]): Permission[] {
  const seen = new Set<string>();
  const result: Permission[] = [];
  for (const mr of memberRoles) {
    const perms = mr.role.rolePermissions || mr.role.rolePermission || [];
    for (const rp of perms) {
      if (!seen.has(rp.permission.id)) {
        seen.add(rp.permission.id);
        result.push(rp.permission);
      }
    }
  }
  return result;
}

function groupByCategory(
  permissions: Permission[],
): Record<string, Permission[]> {
  return permissions.reduce<Record<string, Permission[]>>((acc, perm) => {
    (acc[perm.group] ??= []).push(perm);
    return acc;
  }, {});
}

const actionStyles: Record<string, string> = {
  read: "bg-info-subtle text-info ring-sky-600/20",
  create: "bg-success-subtle text-success ring-emerald-600/20",
  update: "bg-warning-subtle text-warning ring-amber-600/20",
  delete: "bg-destructive-subtle text-destructive ring-red-600/20",
};

interface EditRoleDialogProps {
  member: MembershipWithUser;
  roles: Role[];
  trigger?: React.ReactNode;
  onSuccess?: () => void;
}

export function EditRoleDialog({
  member,
  roles,
  trigger,
  onSuccess,
}: EditRoleDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [changingRoleId, setChangingRoleId] = useState<string | null>(null);
  const [addRoleId, setAddRoleId] = useState("");

  const memberRoles: MembershipRole[] = member.roles ?? [];
  const assignedRoleIds = useMemo(
    () => new Set(memberRoles.map((mr) => mr.role.id)),
    [memberRoles],
  );
  const unassignedRoles = useMemo(
    () => roles.filter((r) => !assignedRoleIds.has(r.id)),
    [roles, assignedRoleIds],
  );
  const nonSystemCount = memberRoles.filter((mr) => !mr.role.isSystem).length;

  const flattenedPermissions = useMemo(
    () => getFlattenedPermissions(memberRoles),
    [memberRoles],
  );
  const groupedPermissions = useMemo(
    () => groupByCategory(flattenedPermissions),
    [flattenedPermissions],
  );

  // Hooks already toast + invalidate ["memberships"] on success/error —
  // these mutate()-level callbacks only handle local dialog state.
  const assignRole = useAssignRole();
  const removeRole = useRemoveRole();
  const changeRole = useChangeRole();

  const handleAdd = () => {
    if (!addRoleId) return;
    assignRole.mutate(
      { membershipId: member.id, roleId: addRoleId },
      {
        onSuccess: () => {
          setAddRoleId("");
          onSuccess?.();
        },
      },
    );
  };

  const handleRemove = (roleId: string) => {
    removeRole.mutate(
      { membershipId: member.id, roleId },
      {
        onSuccess: () => {
          onSuccess?.();
        },
      },
    );
  };

  const handleChange = (fromRoleId: string, toRoleId: string) => {
    changeRole.mutate(
      { membershipId: member.id, fromRoleId, toRoleId },
      {
        onSuccess: () => {
          setChangingRoleId(null);
          setIsOpen(false);
          onSuccess?.();
        },
      },
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="ghost" size="sm" className="gap-2">
            <PenLine className="h-4 w-4" />
            Edit roles
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-lg overflow-hidden rounded-lg p-0">
        <DialogHeader className="border-b bg-muted/20 px-6 py-5">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-semibold">
                Edit roles
              </DialogTitle>
              <DialogDescription className="mt-1 text-sm">
                Manage what {getMembershipName(member)} can access.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="max-h-[65vh] space-y-6 overflow-y-auto px-6 py-6">
          {/* Assigned roles — each row supports change + remove independently */}
          <section>
            <h3 className="mb-2 text-sm font-semibold text-slate-900">
              Assigned roles
            </h3>
            <div className="space-y-2">
              {memberRoles.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No roles assigned.
                </p>
              )}
              {memberRoles.map((mr) => {
                const isSwapping = changingRoleId === mr.role.id;
                const swapTargets = roles.filter(
                  (r) => r.id !== mr.role.id && !assignedRoleIds.has(r.id),
                );
                return (
                  <div
                    key={mr.id}
                    className="flex items-center gap-2 rounded-lg border px-3 py-2"
                  >
                    {mr.role.isSystem && (
                      <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    )}

                    {isSwapping ? (
                      <Select
                        value=""
                        onValueChange={(toRoleId) =>
                          handleChange(mr.role.id, toRoleId)
                        }
                      >
                        <SelectTrigger className="h-8 flex-1 rounded-md text-sm">
                          <SelectValue
                            placeholder={`Replace ${mr.role.name} with…`}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {swapTargets.map((r) => (
                            <SelectItem key={r.id} value={r.id}>
                              {r.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <span className="flex-1 text-sm font-medium text-slate-700">
                        {mr.role.name}
                      </span>
                    )}

                    {!isSwapping && (
                      <>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          title="Change role"
                          onClick={() => setChangingRoleId(mr.role.id)}
                          disabled={changeRole.isPending}
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          title="Remove role"
                          onClick={() => handleRemove(mr.role.id)}
                          disabled={removeRole.isPending}
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </>
                    )}

                    {isSwapping && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7"
                        onClick={() => setChangingRoleId(null)}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Add role */}
          <section>
            <h3 className="mb-2 text-sm font-semibold text-slate-900">
              Add role
            </h3>
            <div className="flex gap-2">
              <Select value={addRoleId} onValueChange={setAddRoleId}>
                <SelectTrigger className="h-10 flex-1 rounded-lg">
                  <SelectValue placeholder="Select role to add" />
                </SelectTrigger>
                <SelectContent>
                  {unassignedRoles.map((role) => (
                    <SelectItem key={role.id} value={role.id}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                className="h-10 gap-1.5 rounded-lg"
                onClick={handleAdd}
                disabled={!addRoleId || assignRole.isPending}
              >
                {assignRole.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Add
                  </>
                )}
              </Button>
            </div>
          </section>

          {/* Flattened permissions across all currently assigned roles */}
          <section>
            <h3 className="mb-1 text-sm font-semibold text-slate-900">
              Permissions granted
            </h3>
            <p className="mb-3 text-xs text-muted-foreground">
              {flattenedPermissions.length} unique permission
              {flattenedPermissions.length === 1 ? "" : "s"} across all assigned
              roles.
            </p>
            <div className="space-y-4 rounded-lg border bg-card p-4">
              {Object.entries(groupedPermissions).map(([group, perms]) => (
                <div key={group}>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {group}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {perms.map((perm) => (
                      <span
                        key={perm.id}
                        title={perm.description}
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
                          actionStyles[perm.action] ??
                            "bg-slate-50 text-slate-600 ring-slate-500/20",
                        )}
                      >
                        {perm.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
              {flattenedPermissions.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No permissions granted.
                </p>
              )}
            </div>
          </section>
        </div>

        <DialogFooter className="border-t bg-muted/20 px-6 py-4">
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-lg"
            onClick={() => setIsOpen(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
