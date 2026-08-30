// components/dashboard/coming-soon-view.tsx
import { Construction } from "lucide-react";
import type { SidebarTabKey } from "@/components/dashboard/staff-sidebar";

const LABELS: Partial<Record<SidebarTabKey, string>> = {
  "patient-portal": "Patient portal access",
  "patient-transfers": "Inter-facility transfers",
  appointments: "Appointments",
  queue: "Queue management",
  admissions: "Admissions",
  "wards-beds": "Wards & bed management",
  nursing: "Nursing & care plans",
  theatre: "Theatre & surgery",
  "blood-bank": "Blood bank",
  inventory: "Inventory & supplies",
  procurement: "Procurement",
  assets: "Assets & maintenance",
  "insurance-hmo": "Insurance & HMO claims",
  payroll: "Payroll",
  "staff-directory": "Staff directory",
  "rota-shifts": "Rota & shifts",
  "attendance-leave": "Attendance & leave",
  organization: "Locations & departments",
  users: "Users & invitations",
  "audit-log": "Audit log",
  settings: "Tenant settings",
};

export function ComingSoonView({ tab }: { tab: SidebarTabKey }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border py-24 text-center">
      <Construction className="size-8 text-muted-foreground" />
      <p className="font-semibold text-foreground">
        {LABELS[tab] ?? "This module"} is coming soon
      </p>
      <p className="max-w-sm text-sm text-muted-foreground">
        This part of VitalCore is still being built. Check back once the backend
        logic for this module is ready.
      </p>
    </div>
  );
}
