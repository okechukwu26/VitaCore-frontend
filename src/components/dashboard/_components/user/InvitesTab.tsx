import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Mail, Search } from "lucide-react";
import type { InviteWithEmail } from "./types";
import { getInvitedByName, getInviteName, getInviteRole } from "./util";
import { EmailAvatar } from "./Avatar";

import { InviteActions } from "./RowActions";
import { InviteExpiry } from "./InviteExpiry";
import type { InviteQuery } from "@/hooks/query/invite";
import { useResendInvite, useRevokeInvite } from "@/hooks/mutation/invite";
import { InviteStatusBadge } from "./invitedStatusBadge";
import { RoleBadgeList } from "./RoleBadgeList";
import { Skeleton } from "@/components/ui/skeleton";

interface InvitesTabProps {
  invites: InviteWithEmail[];
  query: InviteQuery;
  updateQuery: (updates: Partial<InviteQuery>) => void;
  refetch: () => void;
  isLoading?: boolean;
}

export function InvitesTab({
  invites,
  query,
  updateQuery,
  refetch,
  isLoading = false,
}: InvitesTabProps) {
  // Local, uncontrolled-feeling input so typing feels instant,
  // debounced before it hits the backend-driven query.
  const { mutate, isPending } = useResendInvite({
    onSuccess(data) {
      refetch();
    },
  });

  const { mutate: mutateOnCancel, isPending: cancelPending } = useRevokeInvite({
    onSuccess(data) {
      refetch();
    },
  });
  const [searchInput, setSearchInput] = useState(query.search);

  useEffect(() => {
    const handle = setTimeout(() => {
      updateQuery({ search: searchInput, page: 1 });
    }, 400);

    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search invites..."
            className="rounded-lg border-border bg-card pl-9"
          />
        </div>
        <Select
          value={query.status || "all"}
          onValueChange={(value) =>
            updateQuery({ status: value === "all" ? "" : value, page: 1 })
          }
        >
          <SelectTrigger className="w-full rounded-lg border-border sm:w-40">
            <SelectValue placeholder="All status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All status</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="REVOKED">Revoked</SelectItem>
            <SelectItem value="ACCEPTED">Accepted</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="divide-y divide-slate-100" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Skeleton className="size-10 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-36 max-w-full" />
                  <Skeleton className="h-3.5 w-48 max-w-full" />
                  <Skeleton className="h-3 w-44 max-w-full" />
                </div>
              </div>
              <div className="flex items-center gap-2 pl-14 sm:pl-0">
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="size-8 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      ) : (
      <div className="divide-y divide-slate-100">
        {invites.map((invite, index) => {
          const role = getInviteRole(invite);
          const invitedBy = getInvitedByName(invite);
          return (
            <div
              key={invite.id}
              className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <EmailAvatar index={index} />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-semibold text-foreground">
                      {getInviteName(invite)}
                    </p>
                    {invite.status === "REVOKED" && (
                      <span className="inline-flex shrink-0 items-center rounded-full bg-destructive-subtle px-2 py-0.5 text-xs font-medium text-destructive ring-1 ring-inset ring-red-600/10">
                        Revoked
                      </span>
                    )}
                  </div>

                  <p className="truncate text-sm text-muted-foreground">
                    {invite.email ?? "—"}
                  </p>

                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    Invited by {invitedBy ?? "—"}
                    {invite.invitedAt ? ` · ${invite.invitedAt}` : ""}
                    {invite.status === "REVOKED" && invite.revokedBy && (
                      <>
                        {" "}
                        · Revoked by {invite.revokedBy.firstName}{" "}
                        {invite.revokedBy.lastName}
                      </>
                    )}
                  </p>
                </div>

                <div className="sm:hidden">
                  <InviteActions
                    resendLoading={isPending}
                    cancelLoading={cancelPending}
                    onResend={() => mutate(invite.id)}
                    onCancel={() => mutateOnCancel(invite.id)}
                    invite={invite}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pl-14 sm:flex-nowrap sm:pl-0">
                {invite.status === "PENDING" && invite.expiresAt && (
                  <InviteExpiry
                    expiresAt={invite.expiresAt}
                    className="mr-auto sm:mr-0 sm:w-32 sm:shrink-0 sm:justify-end"
                  />
                )}

                <RoleBadgeList memberRoles={invite.roles ?? []} max={2} />

                <InviteStatusBadge
                  status={invite.status}
                  revokedBy={invite.revokedBy}
                  deletedAt={invite.deletedAt}
                />
                <div className="hidden sm:block">
                  <InviteActions
                    resendLoading={isPending}
                    cancelLoading={cancelPending}
                    onResend={() => mutate(invite.id)}
                    onCancel={() => mutateOnCancel(invite.id)}
                    invite={invite}
                  />
                </div>
              </div>
            </div>
          );
        })}

        {invites.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <Mail className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="font-medium text-foreground">No invites found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different search or status filter.
            </p>
          </div>
        )}
      </div>
      )}
    </div>
  );
}
