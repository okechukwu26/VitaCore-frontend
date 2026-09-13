"use client";

import { useState } from "react";
import {
  CheckCircle2,
  KeyRound,
  Minus,
  Plus,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Permission, Role } from "@/interface/role";

interface PermissionMatrixProps {
  role: Role | null;
  allPermissions: Permission[];
  isLoadingPerms: boolean;
  onAssign: (roleId: string, permissionIds: string[]) => void;
  onRemove: (roleId: string, permissionIds: string[]) => void;
  isPending: boolean;
}

export function PermissionMatrix({
  role,
  allPermissions,
  isLoadingPerms,
  onAssign,
  onRemove,
  isPending,
}: PermissionMatrixProps) {
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isRemoveModalOpen, setIsRemoveModalOpen] = useState(false);
  const [toAdd, setToAdd] = useState<string[]>([]);
  const [toRemove, setToRemove] = useState<string[]>([]);
  console.log(role?.rolePermission);

  const activePermissions: Permission[] =
    role?.rolePermission?.flatMap((rp) => rp.permission ?? []) ?? [];

  const activePermissionIds = new Set(activePermissions.map((p) => p.id));

  const unassignedPermissions = allPermissions.filter(
    (p) => !activePermissionIds.has(p.id),
  );

  const permissionsByModule = activePermissions.reduce<
    Record<string, Permission[]>
  >((acc, perm) => {
    const mod = perm.module || "General";
    if (!acc[mod]) acc[mod] = [];
    acc[mod].push(perm);
    return acc;
  }, {});

  const unassignedByModule = unassignedPermissions.reduce<
    Record<string, Permission[]>
  >((acc, perm) => {
    const mod = perm.module || "General";
    if (!acc[mod]) acc[mod] = [];
    acc[mod].push(perm);
    return acc;
  }, {});

  const assignedByModule = activePermissions.reduce<
    Record<string, Permission[]>
  >((acc, perm) => {
    const mod = perm.module || "General";
    if (!acc[mod]) acc[mod] = [];
    acc[mod].push(perm);
    return acc;
  }, {});

  function toggleAdd(id: string) {
    setToAdd((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function toggleRemove(id: string) {
    setToRemove((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function handleAssignDone() {
    if (!role || toAdd.length === 0) {
      setIsAssignModalOpen(false);
      return;
    }
    onAssign(role.id, toAdd);
    setToAdd([]);
    setIsAssignModalOpen(false);
  }

  function handleRemoveDone() {
    if (!role || toRemove.length === 0) {
      setIsRemoveModalOpen(false);
      return;
    }
    onRemove(role.id, toRemove);
    setToRemove([]);
    setIsRemoveModalOpen(false);
  }

  return (
    <>
      <Card className="lg:col-span-2 border-border/60 bg-card/60 backdrop-blur-md rounded-2xl flex flex-col lg:h-[640px]">
        <CardHeader className="pb-4 border-b border-border/60 shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <KeyRound className="size-4 text-primary" />
                {role ? role.name : "Role Permissions"}
              </CardTitle>
              <CardDescription className="text-xs">
                {role?.description ||
                  "Select a role to inspect granted permissions."}
              </CardDescription>
            </div>
            {role && (
              <div className="flex items-center gap-2 self-start flex-wrap">
                <Badge
                  variant="outline"
                  className="font-mono text-xs border-primary/30 text-primary"
                >
                  CODE: {role.code}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {activePermissions.length} permissions
                </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 rounded-lg text-xs"
                  onClick={() => {
                    setToAdd([]);
                    setIsAssignModalOpen(true);
                  }}
                >
                  <Plus className="size-3 mr-1" />
                  Assign
                </Button>
                {!role.isSystem && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 rounded-lg text-xs border-destructive/40 text-destructive hover:bg-destructive/5"
                    onClick={() => {
                      setToRemove([]);
                      setIsRemoveModalOpen(true);
                    }}
                    disabled={activePermissions.length === 0}
                  >
                    <Minus className="size-3 mr-1" />
                    Remove
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-6 flex-1 min-h-0 overflow-y-auto">
          {!role ? (
            <div className="py-12 text-center text-xs text-muted-foreground">
              <ShieldAlert className="size-8 mx-auto mb-2 opacity-40" />
              <p className="font-semibold text-sm">No role selected</p>
              <p className="text-xs">
                Select a role from the left to view its permissions.
              </p>
            </div>
          ) : activePermissions.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground">
              <ShieldAlert className="size-8 mx-auto mb-2 opacity-40" />
              <p className="font-semibold text-sm">No permissions assigned</p>
              <p className="text-xs">
                This role has no permissions configured.
              </p>
            </div>
          ) : (
            <div className="space-y-6 pr-2">
              {Object.entries(permissionsByModule).map(([mod, perms]) => (
                <div key={mod} className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-primary" />
                    {mod} Module ({perms.length})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {perms.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-start gap-2 p-2 rounded-lg border border-border/40 bg-background/40 text-xs"
                      >
                        <CheckCircle2 className="size-3.5 text-emerald-500 mt-0.5 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-foreground">
                            {p.name}
                          </p>
                          <p className="font-mono text-[10px] text-muted-foreground">
                            {p.code ?? `${p.resource}:${p.action}`}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assign Permission Modal */}
      {isAssignModalOpen && role && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-xl border-border/80 bg-card shadow-2xl rounded-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <CardHeader className="border-b border-border/60 flex flex-row items-center justify-between pb-4 shrink-0">
              <div>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <ShieldCheck className="size-5 text-primary" />
                  Assign Permissions
                </CardTitle>
                <CardDescription className="text-xs">
                  Select permissions to add to{" "}
                  <span className="font-semibold">{role.name}</span>.
                  {role.isSystem && (
                    <span className="ml-1 text-amber-500">
                      (system role — can add but not remove)
                    </span>
                  )}
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsAssignModalOpen(false)}
                className="rounded-full size-8"
              >
                <X className="size-4" />
              </Button>
            </CardHeader>
            <div className="overflow-y-auto p-6 space-y-3 flex-1 min-h-0">
              {isLoadingPerms ? (
                <p className="text-xs text-muted-foreground text-center py-8">
                  Loading permissions...
                </p>
              ) : unassignedPermissions.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-8">
                  All available permissions are already assigned to this role.
                </p>
              ) : (
                Object.entries(unassignedByModule).map(([mod, perms]) => (
                  <div key={mod} className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      {mod}
                    </p>
                    {perms.map((p) => {
                      const isChecked = toAdd.includes(p.id);
                      return (
                        <label
                          key={p.id}
                          className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer text-xs transition-colors ${
                            isChecked
                              ? "border-primary/50 bg-primary/5"
                              : "border-border/40 bg-background/40 hover:bg-muted/40"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleAdd(p.id)}
                            className="rounded border-input text-primary focus:ring-primary size-4"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-foreground">
                              {p.name}
                            </p>
                            <p className="font-mono text-[10px] text-muted-foreground">
                              {p.code ?? `${p.resource}:${p.action}`}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
            <div className="p-4 border-t border-border/60 flex items-center justify-between shrink-0">
              <span className="text-xs text-muted-foreground">
                {toAdd.length} selected
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl"
                  onClick={() => setIsAssignModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  className="rounded-xl bg-gradient-to-r from-primary to-sky-600 text-white"
                  disabled={toAdd.length === 0 || isPending}
                  onClick={handleAssignDone}
                >
                  {isPending
                    ? "Saving..."
                    : `Add ${toAdd.length > 0 ? `(${toAdd.length})` : ""}`}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Remove Permission Modal */}
      {isRemoveModalOpen && role && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-xl border-border/80 bg-card shadow-2xl rounded-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <CardHeader className="border-b border-border/60 flex flex-row items-center justify-between pb-4 shrink-0">
              <div>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Minus className="size-5 text-destructive" />
                  Remove Permissions
                </CardTitle>
                <CardDescription className="text-xs">
                  Select permissions to remove from{" "}
                  <span className="font-semibold">{role.name}</span>.
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsRemoveModalOpen(false)}
                className="rounded-full size-8"
              >
                <X className="size-4" />
              </Button>
            </CardHeader>
            <div className="overflow-y-auto p-6 space-y-3 flex-1 min-h-0">
              {activePermissions.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-8">
                  This role has no permissions to remove.
                </p>
              ) : (
                Object.entries(assignedByModule).map(([mod, perms]) => (
                  <div key={mod} className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      {mod}
                    </p>
                    {perms.map((p) => {
                      const isChecked = toRemove.includes(p.id);
                      return (
                        <label
                          key={p.id}
                          className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer text-xs transition-colors ${
                            isChecked
                              ? "border-destructive/50 bg-destructive/5"
                              : "border-border/40 bg-background/40 hover:bg-muted/40"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleRemove(p.id)}
                            className="rounded border-input text-destructive focus:ring-destructive size-4"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-foreground">
                              {p.name}
                            </p>
                            <p className="font-mono text-[10px] text-muted-foreground">
                              {p.code ?? `${p.resource}:${p.action}`}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
            <div className="p-4 border-t border-border/60 flex items-center justify-between shrink-0">
              <span className="text-xs text-muted-foreground">
                {toRemove.length} selected
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl"
                  onClick={() => setIsRemoveModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="rounded-xl"
                  disabled={toRemove.length === 0 || isPending}
                  onClick={handleRemoveDone}
                >
                  {isPending
                    ? "Removing..."
                    : `Remove ${toRemove.length > 0 ? `(${toRemove.length})` : ""}`}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
