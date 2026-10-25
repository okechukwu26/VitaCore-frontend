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

export const SettingsApi = {
  async getSettings(): Promise<TenantSettings> {
    return unwrapApiResponse<TenantSettings>(apiClient.get("/tenant-settings"));
  },

  async updateSettings(input: Partial<TenantSettings>): Promise<TenantSettings> {
    return unwrapApiResponse<TenantSettings>(apiClient.patch("/tenant-settings", input));
  },
};
