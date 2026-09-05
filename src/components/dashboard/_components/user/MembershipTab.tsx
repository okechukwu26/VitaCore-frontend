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

import { RoleBadge, UserStatusBadge } from "./Badges";
import { UserActions } from "./RowActions";
import { Role } from "@/interface/role";
import { InitialsAvatar } from "./Avatar";
import { MembershipQuery } from "@/hooks/query/membership";

export function MembersTab({
  members,
  roles,
  query,
  updateQuery,
}: {
  members: MembershipWithUser[];
  roles: Role[];
  query: MembershipQuery;
  updateQuery: (updates: Partial<MembershipQuery>) => void;
}) {
  const [searchInput, setSearchInput] = useState(query.search);
  const debouncedSearch = useDebouncedValue(searchInput, 350);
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
            className="rounded-xl border-slate-200 bg-white pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Select
            value={query.roleId ?? "all"}
            onValueChange={(v) =>
              updateQuery({ roleId: v === "all" ? undefined : v, page: 1 })
            }
          >
            <SelectTrigger className="w-full rounded-xl border-slate-200 sm:w-36">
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
            <SelectTrigger className="w-full rounded-xl border-slate-200 sm:w-40">
              <SelectValue placeholder="All status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All status</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {members.map((member, index) => {
          const role = getPrimaryRole(member);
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
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">
                    {getMembershipName(member)}
                  </p>
                  <p className="truncate text-sm text-slate-500">
                    {getMembershipEmail(member)}
                  </p>
                </div>
                <div className="sm:hidden">
                  <UserActions status={member.status ?? ""} member={member} />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pl-14 sm:flex-nowrap sm:pl-0">
                {role && <RoleBadge name={role.name} />}
                <UserStatusBadge status={member.status ?? ""} />
                <div className="hidden sm:block">
                  <UserActions status={member.status ?? ""} member={member} />
                </div>
              </div>
            </div>
          );
        })}

        {members.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <p className="font-medium text-slate-900">No users found</p>
            <p className="mt-1 text-sm text-slate-500">
              Try a different search, role, or status filter.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
