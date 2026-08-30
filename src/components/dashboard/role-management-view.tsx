"use client";

import { useState } from "react";
import {
  Check,
  CheckCircle2,
  KeyRound,
  Lock,
  Plus,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  X,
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
import { useAuthStore } from "@/stores/auth-store";
import { useRolesQuery, usePermissionsQuery } from "@/hooks/query/role";
import { useCreateRoleMutation } from "@/hooks/mutation/role";

export function RoleManagementView() {
  const isOwnerOrAdmin = useAuthStore((state) => state.isOwnerOrAdmin());
  const hasPermission = useAuthStore((state) => state.hasPermission);

  const canCreateRole = isOwnerOrAdmin || hasPermission("role:create") || hasPermission("role:write");

  const [searchRole, setSearchRole] = useState("");
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const { data: roles = [], isLoading: isLoadingRoles } = useRolesQuery();
  const { data: permissions = [], isLoading: isLoadingPerms } = usePermissionsQuery();
  const createRoleMutation = useCreateRoleMutation();

  const [newRole, setNewRole] = useState({
    name: "",
    code: "",
    description: "",
    selectedPermissions: [] as string[],
  });

  const activeRoleDetails = roles.find((r) => r.id === selectedRole) || roles[0] || null;

  function togglePermission(permId: string) {
    if (newRole.selectedPermissions.includes(permId)) {
      setNewRole({
        ...newRole,
        selectedPermissions: newRole.selectedPermissions.filter((id) => id !== permId),
      });
    } else {
      setNewRole({
        ...newRole,
        selectedPermissions: [...newRole.selectedPermissions, permId],
      });
    }
  }

  function handleCreateRole(e: React.FormEvent) {
    e.preventDefault();
    if (!newRole.name || !newRole.code) {
      toast.error("Please enter role name and code");
      return;
    }

    createRoleMutation.mutate(
      {
        name: newRole.name,
        code: newRole.code.toUpperCase().replace(/\s+/g, "_"),
        description: newRole.description,
        permissionIds: newRole.selectedPermissions,
      },
      {
        onSuccess: () => {
          setIsCreateModalOpen(false);
          setNewRole({
            name: "",
            code: "",
            description: "",
            selectedPermissions: [],
          });
        },
      }
    );
  }

  // Group permissions by module
  const permissionsByModule = permissions.reduce<Record<string, typeof permissions>>((acc, perm) => {
    const mod = perm.module || "General";
    if (!acc[mod]) acc[mod] = [];
    acc[mod].push(perm);
    return acc;
  }, {});

  return (
    <div className="space-y-8 pb-10">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary">
              <ShieldCheck className="size-3.5 mr-1" />
              Access Control & RBAC
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold">
              {roles.length} Roles Configured
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl text-foreground">
            Roles & Permission Governance
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Manage granular clinical, administrative, and financial access control matrices.
          </p>
        </div>

        {canCreateRole && (
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="rounded-xl bg-gradient-to-r from-primary to-sky-600 text-white font-semibold shadow-md hover:shadow-lg self-start sm:self-auto"
          >
            <Plus className="size-4 mr-2" />
            <span>Create Custom Role</span>
          </Button>
        )}
      </div>

      {/* Grid Layout: Roles List & Permission Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Roles Selector */}
        <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold flex items-center justify-between">
              <span>Facility Roles</span>
              <Badge variant="secondary" className="text-xs">
                {roles.length}
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              Select a role to inspect active permissions
            </CardDescription>
            <div className="relative mt-2">
              <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
              <Input
                placeholder="Search roles..."
                value={searchRole}
                onChange={(e) => setSearchRole(e.target.value)}
                className="pl-8 h-8 rounded-lg bg-background/60 text-xs"
              />
            </div>
          </CardHeader>
          <CardContent className="space-y-2 p-4 pt-0">
            {isLoadingRoles ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-12 rounded-xl bg-muted/40 animate-pulse" />
                ))}
              </div>
            ) : (
              roles
                .filter((r) => r.name.toLowerCase().includes(searchRole.toLowerCase()) || r.code.toLowerCase().includes(searchRole.toLowerCase()))
                .map((r) => {
                  const isSelected = (activeRoleDetails?.id === r.id);
                  return (
                    <button
                      key={r.id}
                      onClick={() => setSelectedRole(r.id)}
                      type="button"
                      className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                        isSelected
                          ? "border-primary bg-primary/10 shadow-sm"
                          : "border-border/60 hover:bg-muted/40"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-foreground">{r.name}</span>
                          {r.isSystem && (
                            <Badge variant="outline" className="text-[9px] py-0 border-muted-foreground/30">
                              System
                            </Badge>
                          )}
                        </div>
                        <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{r.code}</p>
                      </div>
                      <Shield className={`size-4 ${isSelected ? "text-primary" : "text-muted-foreground/40"}`} />
                    </button>
                  );
                })
            )}
          </CardContent>
        </Card>

        {/* Right Column: Permission Matrix */}
        <Card className="lg:col-span-2 border-border/60 bg-card/60 backdrop-blur-md rounded-2xl">
          <CardHeader className="pb-4 border-b border-border/60">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <KeyRound className="size-4 text-primary" />
                  {activeRoleDetails ? activeRoleDetails.name : "Role Permissions"}
                </CardTitle>
                <CardDescription className="text-xs">
                  {activeRoleDetails?.description || "Select a role to inspect granted permissions."}
                </CardDescription>
              </div>
              {activeRoleDetails && (
                <Badge variant="outline" className="font-mono text-xs border-primary/30 text-primary self-start">
                  CODE: {activeRoleDetails.code}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {isLoadingPerms ? (
              <div className="py-12 text-center text-xs text-muted-foreground">Loading permission catalog...</div>
            ) : permissions.length === 0 ? (
              <div className="py-12 text-center text-xs text-muted-foreground">
                <ShieldAlert className="size-8 mx-auto mb-2 opacity-40" />
                <p className="font-semibold text-sm">System Default Permissions Active</p>
                <p className="text-xs">This role grants authorized access to assigned clinical and operational modules.</p>
              </div>
            ) : (
              <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2">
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
                          <div>
                            <p className="font-semibold text-foreground">{p.name}</p>
                            <p className="font-mono text-[10px] text-muted-foreground">{p.code}</p>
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
      </div>

      {/* Create Custom Role Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-xl border-border/80 bg-card shadow-2xl rounded-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <CardHeader className="border-b border-border/60 flex flex-row items-center justify-between pb-4">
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
                onClick={() => setIsCreateModalOpen(false)}
                className="rounded-full size-8"
              >
                <X className="size-4" />
              </Button>
            </CardHeader>

            <form onSubmit={handleCreateRole} className="overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="roleName" className="text-xs">Role Name *</Label>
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
                  <Label htmlFor="roleCode" className="text-xs">Role Code *</Label>
                  <Input
                    id="roleCode"
                    required
                    placeholder="e.g. TRIAGE_COORDINATOR"
                    value={newRole.code}
                    onChange={(e) => setNewRole({ ...newRole, code: e.target.value.toUpperCase() })}
                    className="h-9 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="roleDesc" className="text-xs">Description</Label>
                <Input
                  id="roleDesc"
                  placeholder="Describes duties and access privileges"
                  value={newRole.description}
                  onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
                  className="h-9 rounded-xl text-xs"
                />
              </div>

              {/* Permissions Checklist */}
              <div className="space-y-2 pt-2">
                <Label className="text-xs font-bold">Assign Permissions ({newRole.selectedPermissions.length} selected)</Label>
                <div className="border border-border/60 rounded-xl p-3 max-h-48 overflow-y-auto space-y-2 bg-background/50">
                  {permissions.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-4">
                      Permissions will be inherited from the base role.
                    </p>
                  ) : (
                    permissions.map((p) => {
                      const isChecked = newRole.selectedPermissions.includes(p.id);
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
                          <span className="font-semibold text-foreground">{p.name}</span>
                          <span className="font-mono text-[10px] text-muted-foreground">({p.code})</span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-border/60">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={createRoleMutation.isPending}
                  className="rounded-xl bg-gradient-to-r from-primary to-sky-600 text-white font-semibold"
                >
                  {createRoleMutation.isPending ? "Creating..." : "Save Role"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
