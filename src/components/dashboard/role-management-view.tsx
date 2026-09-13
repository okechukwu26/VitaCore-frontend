"use client";

import { useState } from "react";
import { Plus, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuthStore } from "@/stores/auth-store";
import { useRolesQuery, usePermissionsQuery } from "@/hooks/query/role";
import {
  useCreateRoleMutation,
  useDeleteRoleMutation,
  useAddPermissionToRoleMutation,
  useRemovePermissionFromRoleMutation,
} from "@/hooks/mutation/role";
import { Role } from "@/interface/role";
import { RoleList } from "./_components/role/RoleList";
import { PermissionMatrix } from "./_components/role/PermissionMatrix";
import { CreateRoleModal } from "./_components/role/CreateRoleModal";

export function RoleManagementView() {
  const isOwnerOrAdmin = useAuthStore((state) => state.isOwner());
  const hasPermission = useAuthStore((state) => state.hasPermission);

  const canCreateRole =
    isOwnerOrAdmin ||
    hasPermission("role:create") ||
    hasPermission("role:write");

  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [pendingDeleteRole, setPendingDeleteRole] = useState<Role | null>(null);

  const {
    data: roles = [],
    isLoading: isLoadingRoles,
    refetch,
  } = useRolesQuery();
  const { data: allPermissions = [], isLoading: isLoadingPerms } =
    usePermissionsQuery();
  const createRoleMutation = useCreateRoleMutation();
  const deleteRoleMutation = useDeleteRoleMutation();

  const activeRoleDetails =
    roles.find((r) => r.id === selectedRole) || roles[0] || null;
  const addPermissionMutation = useAddPermissionToRoleMutation(
    activeRoleDetails?.id ?? "",
  );
  const removePermissionMutation = useRemovePermissionFromRoleMutation(
    activeRoleDetails?.id ?? "",
  );

  function handleDeleteRole() {
    if (!pendingDeleteRole) return;
    deleteRoleMutation.mutate(pendingDeleteRole.id, {
      onSuccess: () => {
        setPendingDeleteRole(null);
        if (selectedRole === pendingDeleteRole.id) setSelectedRole(null);
        refetch();
      },
    });
  }

  function handleAssign(roleId: string, permissionIds: string[]) {
    addPermissionMutation.mutate(
      { permissionIds },
      { onSuccess: () => refetch() },
    );
  }

  function handleRemove(roleId: string, permissionIds: string[]) {
    removePermissionMutation.mutate(
      { permissionIds },
      { onSuccess: () => refetch() },
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="border-primary/40 bg-primary/10 text-primary"
            >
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
            Manage granular access control matrices.
          </p>
        </div>
        {canCreateRole && (
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="rounded-xl bg-gradient-to-r from-primary to-sky-600 text-white font-semibold shadow-md hover:shadow-lg self-start sm:self-auto"
          >
            <Plus className="size-4 mr-2" />
            Create Custom Role
          </Button>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:items-start">
        <RoleList
          roles={roles}
          isLoading={isLoadingRoles}
          activeRoleId={activeRoleDetails?.id}
          onSelect={setSelectedRole}
          onDelete={setPendingDeleteRole}
        />
        <PermissionMatrix
          role={activeRoleDetails}
          allPermissions={allPermissions}
          isLoadingPerms={isLoadingPerms}
          onAssign={handleAssign}
          onRemove={handleRemove}
          isPending={
            addPermissionMutation.isPending ||
            removePermissionMutation.isPending
          }
        />
      </div>

      <CreateRoleModal
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        allPermissions={allPermissions}
        isLoadingPerms={isLoadingPerms}
        onCreate={(data) =>
          createRoleMutation.mutate(data, {
            onSuccess: () => {
              setIsCreateModalOpen(false);
              refetch();
            },
          })
        }
        isPending={createRoleMutation.isPending}
      />

      <AlertDialog
        open={Boolean(pendingDeleteRole)}
        onOpenChange={(open) => !open && setPendingDeleteRole(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {pendingDeleteRole?.name}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the role and remove it from all staff
              members. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              size="sm"
              disabled={deleteRoleMutation.isPending}
              onClick={handleDeleteRole}
              className="rounded-xl"
            >
              {deleteRoleMutation.isPending ? "Deleting..." : "Delete Role"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
