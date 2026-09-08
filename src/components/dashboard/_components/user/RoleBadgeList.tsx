// components/dashboard/_components/user/RoleBadgeList.tsx
import { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RoleBadge } from "./RoleBadge"; // adjust path to your existing badge
import type { MembershipRole } from "@/interface/role";
import { cn } from "@/lib/utils";

interface RoleBadgeListProps {
  memberRoles: MembershipRole[];
  max?: number;
  className?: string;
}

export function RoleBadgeList({
  memberRoles,
  max = 2,
  className,
}: RoleBadgeListProps) {
  const [open, setOpen] = useState(false);

  if (memberRoles.length === 0) return null;

  const visible = memberRoles.slice(0, max);
  const overflow = memberRoles.slice(max);

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {visible.map((mr) => (
        <RoleBadge key={mr.id} name={mr.role.name} />
      ))}

      {overflow.length > 0 && (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
            >
              +{overflow.length} more
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-56 p-2">
            <p className="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              All roles
            </p>
            <div className="flex flex-wrap gap-1.5 px-1">
              {memberRoles.map((mr) => (
                <RoleBadge key={mr.id} name={mr.role.name} />
              ))}
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
