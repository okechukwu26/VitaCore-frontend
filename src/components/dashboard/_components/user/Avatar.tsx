import { Mail } from "lucide-react";
import { avatarColor, getInitials } from "./util";

export function EmailAvatar({ index }: { index: number }) {
  return (
    <div
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ${avatarColor(
        index,
      )}`}
    >
      <Mail className="h-4 w-4" />
    </div>
  );
}

export function InitialsAvatar({
  name,
  index,
}: {
  name: string;
  index: number;
}) {
  return (
    <div
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${avatarColor(
        index,
      )}`}
    >
      {getInitials(name)}
    </div>
  );
}
