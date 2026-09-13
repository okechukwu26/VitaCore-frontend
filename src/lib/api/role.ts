import { apiClient, unwrapApiResponse } from "@/lib/api/client";
import { Permission, Role, RolePermission } from "@/interface/role";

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
const PATH = "/role";

export const RoleApi = {
  async getRoles(): Promise<Role[]> {
    return unwrapApiResponse<Role[]>(apiClient.get(`${PATH}`));
  },

  async getPermissions(): Promise<Permission[]> {
    return unwrapApiResponse<Permission[]>(apiClient.get(`${PATH}/permission`));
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
  async assignPermission(
    id: string,
    payload: { permissionIds: string[] },
  ): Promise<{ message: string }> {
    return unwrapApiResponse(
      apiClient.post(`${PATH}/${id}/permissions`, payload),
    );
  },

  async removePermission(
    id: string,
    payload: { permissionIds: string[] },
  ): Promise<{ message: string }> {
    return unwrapApiResponse(
      apiClient.post(`${PATH}/${id}/remove/permissions`, payload),
    );
  },
  // async deleteRole(id:string){
  //   return apiClient.delete(`${PATH}/${id}`)
  // },

  async deleteRole(id: string): Promise<{ success: boolean }> {
    return unwrapApiResponse(apiClient.delete(`${PATH}/${id}`));
  },
};
