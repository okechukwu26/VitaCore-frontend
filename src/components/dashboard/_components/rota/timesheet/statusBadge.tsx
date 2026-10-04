import {
    CheckCircle2,
    Clock,
    Clock3,
    XCircle,
    type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { TimesheetStatus } from "@/lib/api/timesheet";

export const STATUS_CONFIG: Record<
    TimesheetStatus,
    { label: string; className: string; icon: LucideIcon }
> = {
    OPEN: {
        label: "Draft / Open",
        className:
            "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/30",
        icon: Clock,
    },
    SUBMITTED: {
        label: "Awaiting Review",
        className:
            "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
        icon: Clock3,
    },
    APPROVED: {
        label: "Approved",
        className:
            "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
        icon: CheckCircle2,
    },
    REJECTED: {
        label: "Rejected",
        className:
            "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30",
        icon: XCircle,
    },
};

export function StatusBadge({ status }: { status: TimesheetStatus }) {
    const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.OPEN;
    const Icon = cfg.icon;
    return (
        <Badge
            variant="outline"
            className={`gap-1 px-2.5 py-0.5 text-xs font-bold ${cfg.className}`}
        >
            <Icon className="h-3.5 w-3.5" />
            {cfg.label}
        </Badge>
    );
}