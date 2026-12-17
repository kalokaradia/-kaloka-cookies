import type { CookieMap } from "./types.js";
import { assertCookieName, decodeCookieValue } from "./utils.js";

/** Parse a browser Cookie header or document.cookie string. */
export function parseCookies(input: string | null | undefined): CookieMap {
  const result: CookieMap = Object.create(null) as CookieMap;
  if (!input) return result;

  for (const part of input.split(";")) {
    const segment = part.trim();
    if (!segment) continue;

    const separator = segment.indexOf("=");
    if (separator < 0) continue;

    const name = segment.slice(0, separator).trim();
    if (!name) continue;

    try {
      assertCookieName(name);
    } catch {
      continue;
    }

    // Cookie values may contain '='; only the first one is the delimiter.
    const rawValue = segment.slice(separator + 1).trim();
    if (!(name in result)) result[name] = decodeCookieValue(rawValue);
  }

  return result;
}

/** Read one cookie from a Cookie header string. */
export function getCookieFromHeader(
  header: string | null | undefined,
  name: string,
): string | undefined {
  assertCookieName(name);
  return parseCookies(header)[name];
}
