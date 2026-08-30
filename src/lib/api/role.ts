import { apiClient, unwrapApiResponse } from "@/lib/api/client";
import { Role, RolePermission } from "@/lib/api/auth";

export interface CreateRoleInput {
  name: string;
  code: string;
  description: string;
  permissionIds?: string[];
}

export interface UpdateRoleInput {
  name?: string;
  description?: string;
  permissionIds?: string[];
}

export interface AssignRoleInput {
  membershipId: string;
  roleId: string;
}

export const RoleApi = {
  async getRoles(): Promise<Role[]> {
    return unwrapApiResponse<Role[]>(apiClient.get("/role"));
  },

  async getPermissions(): Promise<RolePermission[]> {
    return unwrapApiResponse<RolePermission[]>(apiClient.get("/role/permission"));
  },

  async createRole(input: CreateRoleInput): Promise<Role> {
    return unwrapApiResponse<Role>(apiClient.post("/role", input));
  },

  async updateRole(id: string, input: UpdateRoleInput): Promise<Role> {
    return unwrapApiResponse<Role>(apiClient.patch(`/role/${id}`, input));
  },

  async assignRole(input: AssignRoleInput): Promise<{ message: string }> {
    return unwrapApiResponse(apiClient.post("/role/assign", input));
  },

  async deleteRole(id: string): Promise<{ success: boolean }> {
    return unwrapApiResponse(apiClient.delete(`/role/${id}`));
  },
};
