import { apiClient } from "./client";
import { GeographyRef } from "@/interface/location";
const PATH = "/region";

export async function getCountries(): Promise<GeographyRef[]> {
  const { data } = await apiClient.get(`${PATH}/country`);
  return data.data;
}

export async function getStatesByCountry(
  countryId: string,
): Promise<GeographyRef[]> {
  const { data } = await apiClient.get(`${PATH}/state/${countryId}`);
  return data.data;
}

export async function getCitiesByState(
  stateId: string,
): Promise<GeographyRef[]> {
  const { data } = await apiClient.get(`${PATH}/city/${stateId}`);
  return data.data;
}

export const GeographyApi = {
  getCountries,
  getStatesByCountry,
  getCitiesByState,
};
