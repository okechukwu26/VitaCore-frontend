import {
  Location,
  CreateLocationInput,
  LocationStatus,
  UpdateLocationInput,
} from "@/interface/location";
import { apiClient } from "./client";
import { PaginatedDataRes } from "@/interface/http";
import { buildQueryString } from "./queryBuilder";

const PATH = "/locations";

export async function fetchLocations(): Promise<Location[]> {
  const { data } = await apiClient.get(`${PATH}`);
  return data.data;
}

export async function getPaginatedLocations(
  params: any,
): Promise<PaginatedDataRes<Location>> {
  const queryString = buildQueryString(params);
  const data = await apiClient.get(`${PATH}${queryString}`);
  return data.data;
}

export async function getLocation(id: string): Promise<Location> {
  const { data } = await apiClient.get(`${PATH}/${id}`);
  return data.data;
}
export const getLocations = async (): Promise<Location[]> => {
  const { data } = await apiClient.get(`${PATH}/all/locations`);
  return data.data;
};

export async function createLocation(formData: FormData): Promise<Location> {
  const { data } = await apiClient.post(`${PATH}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
}

export async function updateLocation(
  id: string,
  input: FormData,
): Promise<Location> {
  const { data } = await apiClient.patch(`${PATH}/edit/${id}`, input, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
}

export async function updateLocatioStatus(
  id: string,
  status: LocationStatus,
): Promise<void> {
  await apiClient.patch(`${PATH}/edit/status/${id}`, { status });
}
export async function getLocationStats(): Promise<{
  active: number;
  inActive: number;
}> {
  const data = await apiClient.get(`${PATH}/all/stats`);

  return data.data.data;
}
export async function DeleteLocationImage(locationId: string, imageId: string) {
  const data = await apiClient.delete(
    `${PATH}/${locationId}/images/${imageId}`,
  );
  return data.data;
}

export const LocationApi = {
  fetchLocations,
  getPaginatedLocations,
  getLocation,
  createLocation,
  updateLocation,
  updateLocatioStatus,
  getLocationStats,
  DeleteLocationImage,
  getLocations,
};
