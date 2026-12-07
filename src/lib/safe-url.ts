/**
 * Validates that a URL uses an explicit http: or https: scheme to prevent
 * `javascript:`, `data:`, or `vbscript:` XSS / unsafe redirects.
 */
export function getSafeHttpUrl(url: string | null | undefined): string | undefined {
  if (!url || typeof url !== "string") return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}
