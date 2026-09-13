import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface TenantSettings {
  id?: string;
  facilityName: string;
  legalName?: string;
  tagline?: string;
  slug?: string;
  email?: string;
  phone?: string;
  website?: string;
  logoUrl?: string | null;
  address?: string;
  currency?: string;
  defaultCurrency?: string;
  taxRatePercent?: number;
  timezone?: string;
  defaultTimezone?: string;
  defaultLocale?: string;
  operatingHours?: string;
  emergencyHotline?: string;
  requireTriageBeforeDoctor?: boolean;
  autoGenerateInvoiceOnAdmission?: boolean;
  enableLowStockEmailAlerts?: boolean;
}

const fallbackSettings: TenantSettings = {
  facilityName: "VitalCore Medical Center",
  legalName: "VitalCore Healthcare Systems Ltd",
  tagline: "Excellence in Tertiary Clinical Healthcare & Patient Recovery",
  slug: "vitalcore-main",
  email: "admin@vitalcore.health",
  phone: "+234 800 8482 5267",
  website: "https://vitalcore.health",
  address: "",
  currency: "NGN",
  defaultCurrency: "NGN",
  taxRatePercent: 7.5,
  timezone: "Africa/Lagos",
  defaultTimezone: "Africa/Lagos",
  defaultLocale: "en-NG",
  operatingHours: "24/7 Emergency & Inpatient • 8:00 AM - 6:00 PM Outpatient",
  emergencyHotline: "+234 800 911 0000",
  requireTriageBeforeDoctor: true,
  autoGenerateInvoiceOnAdmission: true,
  enableLowStockEmailAlerts: true,
};

export const SettingsApi = {
  async getSettings(): Promise<TenantSettings> {
    try {
      return await unwrapApiResponse<TenantSettings>(apiClient.get("/tenant-settings"));
    } catch {
      return fallbackSettings;
    }
  },

  async updateSettings(input: Partial<TenantSettings>): Promise<TenantSettings> {
    return unwrapApiResponse<TenantSettings>(apiClient.patch("/tenant-settings", input));
  },
};
