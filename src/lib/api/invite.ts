import { PaginatedDataRes } from "@/interface/http";
import { apiClient } from "./client";
import { buildQueryString } from "./queryBuilder";
import { Invite, IVerifyInviteResponse } from "@/interface/invite";
import { SendInviteInput } from "@/components/dashboard/_components/user/InviteUsageDialog";
const PATH = "/invite";
export const inviteApi = {
  getAllInvite: async (): Promise<Invite[]> => apiClient.get(`${PATH}`),
  getPaginatedInvites: async (
    params: any,
  ): Promise<PaginatedDataRes<Invite>> => {
    const queryString = buildQueryString(params);
    const { data } = await apiClient.get(`${PATH}${queryString}`);
    return data;
  },

  createInvite: async (invite: SendInviteInput) =>
    await apiClient.post(`${PATH}`, invite),
  verifyInviteToken: async (token: string): Promise<IVerifyInviteResponse> => {
    const { data } = await apiClient.get(`${PATH}/${token}`);
    return data.data;
  },
  rejectInvite: async (token: string) => {
    apiClient.patch(`${PATH}/${token}`);
  },

  acceptInvite: async (payload: { rawToken: string; password: string }) =>
    apiClient.post(`${PATH}/accept`, payload),
  resendInvite: async (inviteId: string) =>
    apiClient.post(`${PATH}/resend`, { inviteId }),

  revokeInvite: async (id: string) => apiClient.put(`${PATH}/revoke/${id}`),
  bulkInvite: async (body: any) => {
    const { data } = await apiClient.post(`${PATH}/bulk`, body);
    return data;
  },
};
