import { PaginatedDataRes } from "@/interface/http";
import { apiClient } from "./client";
import { buildQueryString } from "./queryBuilder";
import { Membership } from "@/interface/role";
const PATH = "/membership";

export const MemberShipApi = {
  getPaginatedMember: async (
    params: any,
  ): Promise<PaginatedDataRes<Membership>> => {
    const queryString = buildQueryString(params);
    const { data } = await apiClient.get(`${PATH}${queryString}`);
    return data;
  },
};
