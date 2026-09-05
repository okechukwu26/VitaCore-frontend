// components/dashboard/_components/user/InviteExpiry.tsx
import { formatDistanceToNow, isPast } from "date-fns";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface InviteExpiryProps {
  expiresAt: Date | string;
  className?: string;
}

export function InviteExpiry({ expiresAt, className }: InviteExpiryProps) {
  const date = typeof expiresAt === "string" ? new Date(expiresAt) : expiresAt;
  const expired = isPast(date);

  const hoursLeft = (date.getTime() - Date.now()) / (1000 * 60 * 60);
  const isUrgent = !expired && hoursLeft <= 2;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[11px] sm:gap-1.5 sm:text-xs",
        expired
          ? "text-destructive"
          : isUrgent
            ? "text-amber-600"
            : "text-slate-400",
        className,
      )}
    >
      <Clock className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
      {expired ? (
        <span>Expired</span>
      ) : (
        <span>Expires {formatDistanceToNow(date, { addSuffix: true })}</span>
      )}
    </span>
  );
}
