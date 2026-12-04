import { STATIC_ASSET_EXT_RE } from "@/lib/static-asset";
import { normalizeDomain } from "@/lib/tls-probe";

/** Returns the normalized domain for a `/[domain]` path segment, or null if it is not one. */
export function parseCleanDomain(rawParam: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(rawParam || "").trim();
  } catch {
    return null;
  }
  if (!decoded || !decoded.includes(".") || STATIC_ASSET_EXT_RE.test(decoded)) return null;
  try {
    return normalizeDomain(decoded);
  } catch {
    return null;
  }
}
