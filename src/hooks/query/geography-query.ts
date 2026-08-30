"use client";

import { useQuery } from "@tanstack/react-query";
import { GeographyApi } from "@/lib/api/geography";

export const geographyQueryKeys = {
  countries: ["countries"] as const,
  states: (countryId: string) => ["states", countryId] as const,
  cities: (stateId: string) => ["cities", stateId] as const,
};

export function useCountries() {
  return useQuery({
    queryKey: geographyQueryKeys.countries,
    queryFn: GeographyApi.getCountries,
    staleTime: Infinity, // reference data — rarely changes within a session
  });
}

export function useStatesByCountry(countryId: string | undefined) {
  return useQuery({
    queryKey: geographyQueryKeys.states(countryId ?? ""),
    queryFn: () => GeographyApi.getStatesByCountry(countryId!),
    enabled: !!countryId,
    staleTime: Infinity,
  });
}

export function useCitiesByState(stateId: string | undefined) {
  return useQuery({
    queryKey: geographyQueryKeys.cities(stateId ?? ""),
    queryFn: () => GeographyApi.getCitiesByState(stateId!),
    enabled: !!stateId,
    staleTime: Infinity,
  });
}
