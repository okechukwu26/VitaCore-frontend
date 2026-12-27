import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
import type { MembershipWithUser } from "./types";
import {
  getMembershipName,
  getMembershipEmail,
  getPrimaryRole,
  useDebouncedValue,
} from "./util";

import { UserStatusBadge } from "./Badges";
import { UserActions } from "./RowActions";
import { Role } from "@/interface/role";
import { InitialsAvatar } from "./Avatar";
import { MembershipQuery } from "@/hooks/query/membership";
import { RoleBadgeList } from "./RoleBadgeList";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/stores/auth-store";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function MembersTab({
  members,
  roles,
  query,
  updateQuery,
  refetch,
  isLoading = false,
}: {
  members: MembershipWithUser[];
  roles: Role[];
  query: MembershipQuery;
  refetch: () => void;
  updateQuery: (updates: Partial<MembershipQuery>) => void;
  isLoading?: boolean;
}) {
  const [searchInput, setSearchInput] = useState(query.search);
  const debouncedSearch = useDebouncedValue(searchInput, 350);
  const { member: loggedInMember } = useAuthStore();
  const [roleId, setRoleId] = useState("all");
  const [status, setStatus] = useState("all");
  useEffect(() => {
    if (debouncedSearch !== query.search) {
      updateQuery({ search: debouncedSearch, page: 1 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search users..."
            className="rounded-lg border-border bg-card pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Select
            value={query.roleId ?? "all"}
            onValueChange={(v) =>
              updateQuery({ roleId: v === "all" ? undefined : v, page: 1 })
            }
          >
            <SelectTrigger className="w-full rounded-lg border-border sm:w-36">
              <SelectValue placeholder="All roles" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              {roles?.map((role) => (
                <SelectItem key={role.id} value={role.id}>
                  {role.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={query.status ?? "all"}
            onValueChange={(v) =>
              updateQuery({ status: v === "all" ? undefined : v, page: 1 })
            }
          >
            <SelectTrigger className="w-full rounded-lg border-border sm:w-40">
              <SelectValue placeholder="All status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All status</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="SUSPENDED">Suspended</SelectItem>
              <SelectItem value="DEACTIVATED">Deactivated</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <TooltipProvider>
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
                    <Skeleton className="h-4 w-40 max-w-full" />
                    <Skeleton className="h-3.5 w-52 max-w-full" />
                  </div>
                </div>
                <div className="flex items-center gap-2 pl-14 sm:pl-0">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-14 rounded-full" />
                  <Skeleton className="size-8 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        ) : (
        <div className="divide-y divide-slate-100">
          {members.map((member, index) => {
            return (
              <div
                key={member.id}
                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <InitialsAvatar
                    name={getMembershipName(member)}
                    index={index}
                  />
                  {/* <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-foreground">
                    {getMembershipName(member)}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    {getMembershipEmail(member)}
                  </p>
                </div> */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-foreground">
                      {getMembershipName(member)}
                    </p>

                    <p className="truncate text-sm text-muted-foreground">
                      {getMembershipEmail(member)}
                    </p>

                    {member.status === "DEACTIVATED" &&
                      member.deactivatedAt &&
                      member.deactivatedBy && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="cursor-help">
                              <UserStatusBadge status={member.status} />
                            </div>
                          </TooltipTrigger>

                          <TooltipContent>
                            <div className="space-y-1">
                              <p className="font-medium">
                                Deactivated by {member.deactivatedBy.firstName}{" "}
                                {member.deactivatedBy.lastName}
                              </p>

                              <p className="text-xs text-muted-foreground">
                                {new Date(
                                  member.deactivatedAt,
                                ).toLocaleString()}
                              </p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      )}
                  </div>
                  <div className="sm:hidden">
                    {member.type !== "OWNER" &&
                      member.id !== loggedInMember?.id &&
                      member.status !== "DEACTIVATED" && (
                        <UserActions
                          status={member.status ?? ""}
                          member={member}
                          roles={roles}
                          refetch={refetch}
                        />
                      )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pl-14 sm:flex-nowrap sm:pl-0">
                  <RoleBadgeList memberRoles={member.roles ?? []} max={2} />
                  <UserStatusBadge status={member.status ?? ""} />
                  <div className="hidden sm:block">
                    {member.type !== "OWNER" &&
                      member.id !== loggedInMember?.id &&
                      member.status !== "DEACTIVATED" && (
                        <UserActions
                          status={member.status ?? ""}
                          member={member}
                          roles={roles}
                          refetch={refetch}
                        />
                      )}
                  </div>
                </div>
              </div>
            );
          })}

          {members.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <Search className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="font-medium text-foreground">No users found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try a different search, role, or status filter.
              </p>
            </div>
          )}
        </div>
        )}
      </TooltipProvider>
    </div>
  );
}
