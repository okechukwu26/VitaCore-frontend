import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { useState } from "react";

import { Membership } from "@/interface/role";
import { AxiosError, PaginatedDataRes } from "@/interface/http";
import { MemberShipApi } from "@/lib/api/membership";

export interface MembershipQuery {
  page: number;
  limit: number;
  search: string;
  status?: string;
  roleId?: string;
}

export type MembershipQueryOptions = Omit<
  UseQueryOptions<PaginatedDataRes<Membership>, Error>,
  "queryKey" | "queryFn"
>;
export type MembershipActiveSeat = Omit<
  UseQueryOptions<number, AxiosError>,
  "queryKey" | "queryFn"
>;

export const membershipQueryKeys = {
  paginated: (query: MembershipQuery) => [
    "get_paginated_memberships",
    query.page,
    query.limit,
    query.search,
    query.status,
    query.roleId,
  ],
  activeSeat: ["active_seat"] as const,
};

export function useGetMembeship(options?: MembershipQueryOptions) {
  const [query, setQuery] = useState<MembershipQuery>({
    page: 1,
    limit: 20,
    search: "",
    status: "",
    roleId: "",
  });

  const queryResult = useQuery<PaginatedDataRes<Membership>, Error>({
    ...options,
    queryKey: membershipQueryKeys.paginated(query),
    queryFn: () => MemberShipApi.getPaginatedMember(query),
  });

  return {
    ...queryResult,
    query,
    setQuery,
    updateQuery: (updates: Partial<MembershipQuery>) => {
      setQuery((previous) => ({
        ...previous,
        ...updates,
      }));
    },
    resetQuery: () => {
      setQuery({
        page: 1,
        limit: 10,
        search: "",
        status: "",
        roleId: "",
      });
    },
  };
}

export function useGetActiveSeat() {
  return useQuery<number, AxiosError>({
    queryKey: ["active seat"],
    queryFn: () => MemberShipApi.getActiveSeat(),
    staleTime: 30_000,
  });
}
