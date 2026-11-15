import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { Invite } from "@/interface/invite";

interface InviteStatusBadgeProps {
  status: string;
  revokedBy?: Invite["revokedBy"];
  deletedAt?: string | null;
}

const statusStyles: Record<string, string> = {
  PENDING: "bg-warning-subtle text-warning ring-amber-600/20",
  ACCEPTED: "bg-success-subtle text-success ring-emerald-600/20",
  REVOKED: "bg-slate-100 text-slate-600 ring-slate-500/20",
  REJECTED: "bg-destructive-subtle text-destructive ring-red-600/20",
};

export function InviteStatusBadge({
  status,
  revokedBy,
  deletedAt,
}: InviteStatusBadgeProps) {
  const badge = (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        statusStyles[status] ?? "bg-slate-100 text-slate-600 ring-slate-500/20",
      )}
    >
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );

  if (status !== "REVOKED" || !revokedBy) {
    return badge;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="cursor-default">{badge}</span>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-xs">
          <p className="font-medium">
            Revoked by {revokedBy.firstName} {revokedBy.lastName}
          </p>
          <p className="text-muted-foreground">{revokedBy.email}</p>
          {deletedAt && (
            <p className="mt-1 text-muted-foreground">
              {new Date(deletedAt).toLocaleString()}
            </p>
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
