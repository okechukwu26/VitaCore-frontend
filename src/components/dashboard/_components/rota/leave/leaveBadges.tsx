import { Badge } from "@/components/ui/badge";
import type { LeaveStatus, LeaveType } from "@/lib/api/leave";
import { STATUS_CONFIG, typeConfig } from "./leave-utils";

export function LeaveTypeBadge({
    type,
    compact = false,
}: {
    type: LeaveType;
    compact?: boolean;
}) {
    const cfg = typeConfig(type);
    return (
        <Badge
            variant="outline"
            className={`font-semibold ${compact ? "text-[11px]" : "text-xs"} ${cfg.color}`}
        >
            {cfg.label}
        </Badge>
    );
}

export function LeaveStatusBadge({
    status,
    compact = false,
}: {
    status: LeaveStatus;
    compact?: boolean;
}) {
    const cfg = STATUS_CONFIG[status];
    const Icon = cfg.icon;
    return (
        <Badge
            variant="outline"
            className={`flex w-fit items-center gap-1 font-semibold ${compact ? "text-[11px]" : "text-xs"
                } ${cfg.className}`}
        >
            <Icon className="h-3 w-3" />
            {cfg.label}
        </Badge>
    );
}