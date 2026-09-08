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
  susependMember: async (id: string) => {
    const { data } = await apiClient.patch(`${PATH}/suspend/${id}`);
    return data;
  },
  reactivateMember: async (id: string) => {
    const { data } = await apiClient.patch(`${PATH}/reactivate/${id}`);
    return data;
  },
  deactivateMember: async (id: string) => {
    const { data } = await apiClient.delete(`${PATH}/deactivate/${id}`);
    return data;
  },
  getActiveSeat: async () => {
    const { data } = await apiClient.get(`${PATH}/active/seat`);
    return data.data;
  },
};
