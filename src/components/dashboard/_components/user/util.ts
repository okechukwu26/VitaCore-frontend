import { useEffect, useState } from "react";
import {
  InviteWithEmail,
  MembershipWithUser,
  MAX_STAFF,
  Subscription,
} from "./types";

export const avatarColors = [
  "bg-indigo-500",
  "bg-teal-600",
  "bg-rose-500",
  "bg-emerald-600",
  "bg-violet-500",
];

export function avatarColor(index: number) {
  return avatarColors[index % avatarColors.length];
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function getMembershipName(member: MembershipWithUser) {
  const first = member.user?.firstName ?? "";
  const last = member.user?.lastName ?? "";
  const full = `${first} ${last}`.trim();
  return full || member.user?.email || "Unnamed member";
}

export function getMembershipEmail(member: MembershipWithUser) {
  return member.user?.email ?? "";
}

/** A membership can hold multiple roles; the first is treated as primary. */
export function getPrimaryRole(member: MembershipWithUser) {
  return member.roles?.[0]?.role;
}
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timeout);
  }, [value, delayMs]);
  return debounced;
}
export function getInviteName(invite: InviteWithEmail) {
  const full = `${invite.firstName ?? ""} ${invite.lastName ?? ""}`.trim();
  return full || invite.email || "Pending invite";
}

export function getInviteRole(invite: InviteWithEmail) {
  return invite.role?.[0];
}

/**
 * Reads the staff-seat limit off the active plan.
 * Returns `null` when the plan has no matching limit entry, which we
 * treat as "unlimited" rather than "zero".
 */
export function getStaffSeatLimit(
  subscription?: Subscription | null,
): number | null {
  const entry = subscription?.plan?.limits?.find(
    (limit) => limit.key === MAX_STAFF,
  );

  return entry ? entry.value : null;
}

export interface SeatUsage {
  limit: number | null;
  used: number;
  remaining: number | null;
  isExhausted: boolean;
}

export function getSeatUsage(
  subscription: Subscription | null | undefined,
  members: MembershipWithUser[],
  invites: InviteWithEmail[],
): SeatUsage {
  const limit = getStaffSeatLimit(subscription);
  const activeMembers = members?.length;
  const pendingInvites = invites?.filter((i) => i.status === "PENDING").length;
  const used = activeMembers + pendingInvites;
  const remaining = limit === null ? null : Math.max(limit - used, 0);
  const isExhausted = limit !== null && remaining === 0;
  return { limit, used, remaining, isExhausted };
}
