import {
  CreateDepartmentInput,
  Department,
  UpdateDepartmentInput,
} from "@/interface/department";
import { apiClient } from "./client";
import { PaginatedDataRes } from "@/interface/http";
import { buildQueryString } from "./queryBuilder";
const PATH = "/departments";
export async function fetchDepartments(): Promise<Department[]> {
  const { data } = await apiClient.get(`${PATH}`);
  return data.data;
}
export async function getPaginatedDepartments(
  params: any,
): Promise<PaginatedDataRes<Department>> {
  const queryString = buildQueryString(params);

  const data = await apiClient.get(`${PATH}${queryString}`);
  return data.data;
}
export async function getDepartment(id: string): Promise<Department> {
  const { data } = await apiClient.get(`${PATH}/${id}`);
  return data.data;
}
export async function getDepartmentStats(): Promise<{
  active: number;
  inActive: number;
}> {
  const { data } = await apiClient.get(`${PATH}/all/stats`);
  return data.data;
}
export const getDepartmentByLocationId = async (
  id: string,
): Promise<Department[]> => {
  const { data } = await apiClient.get(`${PATH}/${id}/all`);
  return data.data;
};

export async function createDepartment(input: FormData): Promise<Department> {
  const { data } = await apiClient.post(`${PATH}`, input, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
  // const { data } = await apiClient.post(`${PATH}`, input);
  // return data.data;
}

export async function updateDepartment(
  id: string,
  input: FormData,
): Promise<Department> {
  const { data } = await apiClient.patch(`${PATH}/edit/${id}`, input, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
}

export async function deactivateDepartment(id: string): Promise<void> {
  await apiClient.patch(`${PATH}/${id}`, { status: "INACTIVE" });
}

export const DepartmentApi = {
  updateDepartment,
  createDepartment,
  fetchDepartments,
  deactivateDepartment,
  getPaginatedDepartments,
  getDepartment,
  getDepartmentStats,
  getDepartmentByLocationId,
};
