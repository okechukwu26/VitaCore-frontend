"use client";

import { useAuthStore } from "@/stores/auth-store";
import { ReactNode } from "react";

interface PermissionGateProps {
  permissions: string[];
  requireAll?: boolean;
  fallback?: ReactNode;
  children: ReactNode;
}

export function PermissionGate({
  permissions,
  requireAll = false,
  fallback = null,
  children,
}: PermissionGateProps) {
  const { hasPermission, hasAnyPermission, isOwner, member } = useAuthStore();

  // Owner/Super Admin bypass
  if (isOwner() || member?.type === "OWNER") return <>{children}</>;

  // Empty permissions means visible to all authenticated users
  if (!permissions || permissions.length === 0) return <>{children}</>;

  const hasAccess = requireAll
    ? permissions.every((p) => hasPermission(p))
    : hasAnyPermission(permissions);

  return hasAccess ? <>{children}</> : <>{fallback}</>;
}
