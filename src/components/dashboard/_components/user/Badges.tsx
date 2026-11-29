import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Clock,
  ShieldOff,
  CheckCircle2,
  UserX,
  HelpCircle,
} from "lucide-react";

export function InviteStatusBadge({ status }: { status: string }) {
  const s = status?.toLowerCase();
  if (s === "pending") {
    return (
      <Badge
        variant="outline"
        className="gap-1 whitespace-nowrap rounded-full border-warning bg-warning-subtle px-2.5 py-1 font-medium text-warning"
      >
        <Clock className="h-3 w-3" />
        Pending
      </Badge>
    );
  }
  if (s === "expired" || s === "revoked" || s === "rejected") {
    return (
      <Badge
        variant="outline"
        className="gap-1 whitespace-nowrap rounded-full border-slate-200 bg-destructive-subtle px-2.5 py-1 font-medium text-destructive"
      >
        <ShieldOff className="h-3 w-3" />
        {s}
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="gap-1 whitespace-nowrap rounded-full border-slate-200 bg-slate-100 px-2.5 py-1 font-medium text-slate-500"
    >
      <HelpCircle className="h-3 w-3" />
      {status}
    </Badge>
  );
}

export function UserStatusBadge({ status }: { status: string }) {
  const s = status?.toLowerCase();
  if (s === "active") {
    return (
      <Badge
        variant="outline"
        className="gap-1 whitespace-nowrap rounded-full border-success bg-success-subtle px-2.5 py-1 font-medium text-success"
      >
        <CheckCircle2 className="h-3 w-3" />
        Active
      </Badge>
    );
  }
  if (s === "suspended") {
    return (
      <Badge
        variant="outline"
        className="gap-1 whitespace-nowrap rounded-full border-destructive bg-destructive-subtle px-2.5 py-1 font-medium text-destructive"
      >
        <UserX className="h-3 w-3" />
        Suspended
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="gap-1 whitespace-nowrap rounded-full border-slate-200 bg-slate-100 px-2.5 py-1 font-medium text-slate-500"
    >
      <HelpCircle className="h-3 w-3" />
      {status}
    </Badge>
  );
}
