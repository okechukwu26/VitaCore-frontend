import { IAssignRole, IChangeRole } from "@/interface/memberRole";
import { apiClient } from "./client";

const PATH = "/membershipRole";

export const MembershipRoleApi = {
  assignRole: async (body: IAssignRole) =>
    await apiClient.post(`${PATH}/assign-role`, body),
  changeRole: async (body: IChangeRole) =>
    await apiClient.post(`${PATH}/change-role`, body),
  removeRole: async (body: IAssignRole) =>
    await apiClient.post(`${PATH}/remove-role`, body),
};
