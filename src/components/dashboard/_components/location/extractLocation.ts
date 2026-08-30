import { Location } from "@/interface/location";

export function formatLocationPlace(location: Location): string {
  return [location.city?.name, location.state?.name, location.country?.name]
    .filter(Boolean)
    .join(", ");
}
export function getPrimaryImageUrl(location: Location): string | undefined {
  const primary = location.locationImages?.find((img) => img.isPrimary);
  return (primary ?? location.locationImages?.[0])?.url;
}
export const LOCATION_TYPE_LABELS: Record<Location["type"], string> = {
  HEADQUARTERS: "Headquarters",
  REGIONAL_OFFICE: "Regional Office",
  HOSPITAL: "Hospital",
  CLINIC: "Clinic",
  SPECIALIST_CENTER: "Specialist Center",
  DIAGNOSTIC_CENTER: "Diagnostic Center",
  LABORATORY: "Laboratory",
  PHARMACY: "Pharmacy",
  WAREHOUSE: "Warehouse",
  ADMIN_OFFICE: "Admin Office",
  OTHER: "Other",
};
