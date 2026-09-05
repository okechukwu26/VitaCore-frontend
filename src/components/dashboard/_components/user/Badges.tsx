import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Clock,
  ShieldOff,
  CheckCircle2,
  UserX,
  HelpCircle,
} from "lucide-react";

export function RoleBadge({ name }: { name: string }) {
  return (
    <Badge
      variant="outline"
      className="gap-1 whitespace-nowrap rounded-full border-slate-200 bg-slate-100 px-2.5 py-1 font-medium text-slate-700"
    >
      <Shield className="h-3 w-3" />
      {name}
    </Badge>
  );
}

export function InviteStatusBadge({ status }: { status: string }) {
  const s = status?.toLowerCase();
  if (s === "pending") {
    return (
      <Badge
        variant="outline"
        className="gap-1 whitespace-nowrap rounded-full border-amber-200 bg-amber-100 px-2.5 py-1 font-medium text-amber-700"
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
        className="gap-1 whitespace-nowrap rounded-full border-slate-200 bg-red-500 px-2.5 py-1 font-medium text-white"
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
        className="gap-1 whitespace-nowrap rounded-full border-emerald-200 bg-emerald-100 px-2.5 py-1 font-medium text-emerald-700"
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
        className="gap-1 whitespace-nowrap rounded-full border-red-200 bg-red-100 px-2.5 py-1 font-medium text-red-600"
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
