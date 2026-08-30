import {
  Location,
  CreateLocationInput,
  LocationStatus,
  UpdateLocationInput,
} from "@/interface/location";
import { apiClient } from "./client";
import { PaginatedDataRes } from "@/interface/http";

const PATH = "/locations";

export async function fetchLocations(): Promise<Location[]> {
  const { data } = await apiClient.get(`${PATH}`);
  return data.data;
}

export async function getPaginatedLocations(
  params: any,
): Promise<PaginatedDataRes<Location>> {
  const data = await apiClient.get(
    `${PATH}?page=${params.page}&limit=${params.limit}&search=${params.search}&status=${params.status}`,
  );
  return data.data;
}

export async function getLocation(id: string): Promise<Location> {
  const { data } = await apiClient.get(`${PATH}/${id}`);
  return data.data;
}

export async function createLocation(formData: FormData): Promise<Location> {
  const { data } = await apiClient.post(`${PATH}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
}

export async function updateLocation(
  id: string,
  input: UpdateLocationInput,
): Promise<Location> {
  const { data } = await apiClient.patch(`${PATH}/${id}`, input);
  return data.data;
}

export async function deactivateLocation(id: string): Promise<void> {
  await apiClient.patch(`${PATH}/${id}`, { status: "INACTIVE" });
}

export const LocationApi = {
  fetchLocations,
  getPaginatedLocations,
  getLocation,
  createLocation,
  updateLocation,
  deactivateLocation,
};
