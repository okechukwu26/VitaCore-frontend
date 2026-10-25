// hooks/query/location.ts
import { useQuery } from "@tanstack/react-query";
import { detectUserLocation, UserLocation } from "@/lib/geo";

const CACHE_KEY = "vc:user-location";
const TTL_MS = 24 * 60 * 60 * 1000; // 24h

function readCache(): UserLocation | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { value, savedAt } = JSON.parse(raw);
    return Date.now() - savedAt < TTL_MS ? value : null;
  } catch {
    return null;
  }
}

function writeCache(value: UserLocation) {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ value, savedAt: Date.now() }),
    );
  } catch {}
}

export function useLocationQuery() {
  return useQuery({
    queryKey: ["user-location"],
    queryFn: async () => {
      const cached = readCache();
      if (cached) return cached;
      const loc = await detectUserLocation(); // throws on failure, so failures are never cached
      writeCache(loc);
      return loc;
    },
    staleTime: TTL_MS,
    gcTime: TTL_MS,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}
