export type SupportedCurrency =
  | "NGN"
  | "USD"
  | "EUR"
  | "GBP"
  | "CAD"
  | "AUD"
  | "ZAR"
  | "GHS"
  | "KES";

export type UserLocation = {
  countryCode: string;
  countryName: string;
  currency: SupportedCurrency | null;
  currencySymbol: string;
  isSupported: boolean;
  city?: string;
};

// Map of ISO 3166-1 alpha-2 country codes to supported currencies
export const COUNTRY_CURRENCY_MAP: Record<
  string,
  { name: string; currency: SupportedCurrency; symbol: string }
> = {
  NG: { name: "Nigeria", currency: "NGN", symbol: "₦" },
  US: { name: "United States", currency: "USD", symbol: "$" },
  GB: { name: "United Kingdom", currency: "GBP", symbol: "£" },
  GH: { name: "Ghana", currency: "GHS", symbol: "GH₵" },
  KE: { name: "Kenya", currency: "KES", symbol: "KSh" },
  ZA: { name: "South Africa", currency: "ZAR", symbol: "R" },
  CA: { name: "Canada", currency: "CAD", symbol: "CA$" },
  AU: { name: "Australia", currency: "AUD", symbol: "AU$" },
  // Eurozone
  DE: { name: "Germany", currency: "EUR", symbol: "€" },
  FR: { name: "France", currency: "EUR", symbol: "€" },
  IT: { name: "Italy", currency: "EUR", symbol: "€" },
  ES: { name: "Spain", currency: "EUR", symbol: "€" },
  NL: { name: "Netherlands", currency: "EUR", symbol: "€" },
  BE: { name: "Belgium", currency: "EUR", symbol: "€" },
  IE: { name: "Ireland", currency: "EUR", symbol: "€" },
  PT: { name: "Portugal", currency: "EUR", symbol: "€" },
  AT: { name: "Austria", currency: "EUR", symbol: "€" },
  FI: { name: "Finland", currency: "EUR", symbol: "€" },
};

// Timezone to Country Code mapping for instant zero-latency fallback
const TIMEZONE_COUNTRY_MAP: Record<string, string> = {
  "Africa/Lagos": "NG",
  "Africa/Accra": "GH",
  "Africa/Nairobi": "KE",
  "Africa/Johannesburg": "ZA",
  "America/New_York": "US",
  "America/Chicago": "US",
  "America/Denver": "US",
  "America/Los_Angeles": "US",
  "America/Phoenix": "US",
  "America/Toronto": "CA",
  "America/Vancouver": "CA",
  "Europe/London": "GB",
  "Europe/Berlin": "DE",
  "Europe/Paris": "FR",
  "Europe/Rome": "IT",
  "Europe/Madrid": "ES",
  "Europe/Amsterdam": "NL",
  "Europe/Dublin": "IE",
  "Australia/Sydney": "AU",
  "Australia/Melbourne": "AU",
  "Australia/Brisbane": "AU",
  "Australia/Perth": "AU",
};

export async function detectUserLocation(): Promise<UserLocation> {
  // Check if we have a cached or manually overridden location
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem("vitalcore-user-country");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.countryCode) {
          const mapping = COUNTRY_CURRENCY_MAP[parsed.countryCode];
          if (mapping) {
            return {
              countryCode: parsed.countryCode,
              countryName: mapping.name,
              currency: mapping.currency,
              currencySymbol: mapping.symbol,
              isSupported: true,
              city: parsed.city,
            };
          }
        }
      } catch {
        // Continue detection
      }
    }
  }

  // 1. Try IP Geolocation API with a short timeout
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    const response = await fetch("https://ipapi.co/json/", {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      const code = data.country_code?.toUpperCase();
      const countryName = data.country_name || code || "Unknown Region";
      const mapping = COUNTRY_CURRENCY_MAP[code];

      if (mapping) {
        return {
          countryCode: code,
          countryName: mapping.name,
          currency: mapping.currency,
          currencySymbol: mapping.symbol,
          isSupported: true,
          city: data.city,
        };
      } else {
        // Detected country is unsupported / has no pricing
        return {
          countryCode: code || "UNKNOWN",
          countryName: countryName,
          currency: null,
          currencySymbol: "",
          isSupported: false,
          city: data.city,
        };
      }
    }
  } catch {
    // Geo API failed or timed out, proceed to timezone heuristic
  }

  // 2. Fallback: Browser Timezone
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timezone) {
      const code = TIMEZONE_COUNTRY_MAP[timezone];
      if (code && COUNTRY_CURRENCY_MAP[code]) {
        const mapping = COUNTRY_CURRENCY_MAP[code];
        return {
          countryCode: code,
          countryName: mapping.name,
          currency: mapping.currency,
          currencySymbol: mapping.symbol,
          isSupported: true,
        };
      }

      // Check timezone prefix
      if (timezone.startsWith("Africa/")) {
        return {
          countryCode: "NG",
          countryName: "Nigeria",
          currency: "NGN",
          currencySymbol: "₦",
          isSupported: true,
        };
      }
      if (timezone.startsWith("America/")) {
        return {
          countryCode: "US",
          countryName: "United States",
          currency: "USD",
          currencySymbol: "$",
          isSupported: true,
        };
      }
      if (timezone.startsWith("Europe/")) {
        return {
          countryCode: "GB",
          countryName: "United Kingdom",
          currency: "GBP",
          currencySymbol: "£",
          isSupported: true,
        };
      }
    }
  } catch {
    // Fallback to default
  }

  // Default fallback: Nigeria
  return {
    countryCode: "NG",
    countryName: "Nigeria",
    currency: "NGN",
    currencySymbol: "₦",
    isSupported: true,
  };
}

/**
 * Check if the given currency has active pricing in the loaded plans
 */
export function hasActivePriceForCurrency(
  plans: Array<{ prices?: Array<{ currency: string; amount: number; isActive: boolean }> }>,
  currency: string | null
): boolean {
  if (!currency) return false;
  return plans.some((p) =>
    p.prices?.some((price) => price.currency === currency && price.amount > 0 && price.isActive !== false)
  );
}
