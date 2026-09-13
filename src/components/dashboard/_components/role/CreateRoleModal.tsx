"use client";

import { useState } from "react";
import { ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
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
import type { Permission } from "@/interface/role";

interface CreateRoleModalProps {
  open: boolean;
  onClose: () => void;
  allPermissions: Permission[];
  isLoadingPerms: boolean;
  onCreate: (data: {
    name: string;
    code: string;
    description: string;
    permissionIds: string[];
  }) => void;
  isPending: boolean;
}

export function CreateRoleModal({
  open,
  onClose,
  allPermissions,
  isLoadingPerms,
  onCreate,
  isPending,
}: CreateRoleModalProps) {
  const [newRole, setNewRole] = useState({
    name: "",
    code: "",
    description: "",
    selectedPermissions: [] as string[],
  });

  const allPermissionsByModule = allPermissions.reduce<
    Record<string, Permission[]>
  >((acc, perm) => {
    const mod = perm.module || "General";
    if (!acc[mod]) acc[mod] = [];
    acc[mod].push(perm);
    return acc;
  }, {});

  function togglePermission(permId: string) {
    setNewRole((prev) => ({
      ...prev,
      selectedPermissions: prev.selectedPermissions.includes(permId)
        ? prev.selectedPermissions.filter((id) => id !== permId)
        : [...prev.selectedPermissions, permId],
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newRole.name || !newRole.code) {
      toast.error("Please enter role name and code");
      return;
    }
    onCreate({
      name: newRole.name,
      code: newRole.code.toUpperCase().replace(/\s+/g, "_"),
      description: newRole.description,
      permissionIds: newRole.selectedPermissions,
    });
    setNewRole({
      name: "",
      code: "",
      description: "",
      selectedPermissions: [],
    });
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <Card className="w-full max-w-xl border-border/80 bg-card shadow-2xl rounded-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <CardHeader className="border-b border-border/60 flex flex-row items-center justify-between pb-4 shrink-0">
          <div>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <ShieldCheck className="size-5 text-primary" />
              Create Custom Role
            </CardTitle>
            <CardDescription className="text-xs">
              Define a tailored permission profile for specific staff members.
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="rounded-full size-8"
          >
            <X className="size-4" />
          </Button>
        </CardHeader>
        <form
          onSubmit={handleSubmit}
          className="overflow-y-auto p-6 space-y-4 flex-1 min-h-0"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="roleName" className="text-xs">
                Role Name *
              </Label>
              <Input
                id="roleName"
                required
                placeholder="e.g. Triage Coordinator"
                value={newRole.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setNewRole({
                    ...newRole,
                    name,
                    code: name.toUpperCase().replace(/\s+/g, "_"),
                  });
                }}
                className="h-9 rounded-xl text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="roleCode" className="text-xs">
                Role Code *
              </Label>
              <Input
                id="roleCode"
                required
                placeholder="e.g. TRIAGE_COORDINATOR"
                value={newRole.code}
                onChange={(e) =>
                  setNewRole({ ...newRole, code: e.target.value.toUpperCase() })
                }
                className="h-9 rounded-xl text-xs font-mono"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="roleDesc" className="text-xs">
              Description
            </Label>
            <Input
              id="roleDesc"
              placeholder="Describes duties and access privileges"
              value={newRole.description}
              onChange={(e) =>
                setNewRole({ ...newRole, description: e.target.value })
              }
              className="h-9 rounded-xl text-xs"
            />
          </div>
          <div className="space-y-2 pt-2">
            <Label className="text-xs font-bold">
              Assign Permissions ({newRole.selectedPermissions.length} selected)
            </Label>
            <div className="border border-border/60 rounded-xl p-3 max-h-48 overflow-y-auto space-y-3 bg-background/50">
              {isLoadingPerms ? (
                <p className="text-xs text-muted-foreground text-center py-4">
                  Loading permissions...
                </p>
              ) : allPermissions.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">
                  Permissions will be inherited from the base role.
                </p>
              ) : (
                Object.entries(allPermissionsByModule).map(([mod, perms]) => (
                  <div key={mod} className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      {mod}
                    </p>
                    {perms.map((p) => {
                      const isChecked = newRole.selectedPermissions.includes(
                        p.id,
                      );
                      return (
                        <label
                          key={p.id}
                          className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-muted/40 cursor-pointer text-xs"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => togglePermission(p.id)}
                            className="rounded border-input text-primary focus:ring-primary size-4"
                          />
                          <span className="font-semibold text-foreground">
                            {p.name}
                          </span>
                          <span className="font-mono text-[10px] text-muted-foreground">
                            ({p.code ?? `${p.resource}:${p.action}`})
                          </span>
                        </label>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-border/60">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isPending}
              className="rounded-xl bg-gradient-to-r from-primary to-sky-600 text-white font-semibold"
            >
              {isPending ? "Creating..." : "Save Role"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
