import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { useState } from "react";

import { Invite, IVerifyInviteResponse } from "@/interface/invite";
import { PaginatedDataRes } from "@/interface/http";
import { inviteApi } from "@/lib/api/invite";
import { AxiosError } from "axios";

export interface InviteQuery {
  page: number;
  limit: number;
  search: string;
  status?: string;
}

export type InviteQueryOptions = Omit<
  UseQueryOptions<PaginatedDataRes<Invite>, Error>,
  "queryKey" | "queryFn"
>;

export type VerifyInviteQueryOptions = Omit<
  UseQueryOptions<IVerifyInviteResponse, AxiosError>,
  "queryKey" | "queryFn" | "enabled"
>;

export const inviteQueryKeys = {
  paginated: (query: InviteQuery) => [
    "get_paginated_invites",
    query.page,
    query.limit,
    query.search,
    query.status,
  ],
  verify: (token: string | null) => ["verify_invite", token],
};

export function useGetPaginatedInvite(options?: InviteQueryOptions) {
  const [query, setQuery] = useState<InviteQuery>({
    page: 1,
    limit: 10,
    search: "",
    status: "",
  });

  const queryResult = useQuery<PaginatedDataRes<Invite>, Error>({
    ...options,
    queryKey: inviteQueryKeys.paginated(query),
    queryFn: () => inviteApi.getPaginatedInvites(query),
  });

  return {
    ...queryResult,
    query,
    setQuery,
    updateQuery: (updates: Partial<InviteQuery>) => {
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
      });
    },
  };
}

export function useVerifyInviteToken(
  token: string | null,
  options?: VerifyInviteQueryOptions,
) {
  return useQuery<IVerifyInviteResponse, AxiosError>({
    ...options,
    queryKey: inviteQueryKeys.verify(token),
    queryFn: () => inviteApi.verifyInviteToken(token as string),
    enabled: !!token,
    retry: false,
    staleTime: 0,
  });
}
