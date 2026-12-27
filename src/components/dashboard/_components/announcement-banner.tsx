"use client";

import { AlertTriangle, Info, Megaphone, Wrench } from "lucide-react";
import {
  useActiveAnnouncementsQuery,
  usePublicFlagsQuery,
} from "@/hooks/query/ticket-admin";
import { useAuthStore } from "@/stores/auth-store";

export function AnnouncementBanner() {
  const tenantId = useAuthStore((s) => s.tenant?.id);
  const { data: flagsData } = usePublicFlagsQuery(tenantId);
  const { data: announcements } = useActiveAnnouncementsQuery(true, tenantId);

  const maintenanceMode = Boolean(flagsData?.maintenanceMode);
  const activeList = announcements ?? [];

  if (!maintenanceMode && activeList.length === 0) return null;

  return (
    <div className="space-y-1 border-b border-border bg-muted/40 px-3 py-2 sm:px-6">
      {maintenanceMode && (
        <div className="flex items-center gap-2 rounded-md border border-warning bg-warning-subtle px-3 py-1.5 text-xs font-medium text-warning">
          <Wrench className="size-3.5 shrink-0" />
          <span>
            System maintenance mode is active. Some write operations may be
            temporarily restricted.
          </span>
        </div>
      )}

      {activeList.map((a) => {
        const tone =
          a.severity === "CRITICAL"
            ? "border-destructive bg-destructive-subtle text-destructive"
            : a.severity === "WARNING"
              ? "border-warning bg-warning-subtle text-warning"
              : "border-info bg-info-subtle text-info";
        const Icon =
          a.severity === "CRITICAL"
            ? AlertTriangle
            : a.severity === "WARNING"
              ? Megaphone
              : Info;

        return (
          <div
            key={a.id}
            className={`flex items-start gap-2 rounded-md border px-3 py-1.5 text-xs ${tone}`}
          >
            <Icon className="mt-0.5 size-3.5 shrink-0" />
            <div className="min-w-0">
              <span className="font-semibold">{a.title}: </span>
              <span>{a.message}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
