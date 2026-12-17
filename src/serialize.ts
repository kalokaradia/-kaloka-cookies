import type { CookieOptions } from "./types.js";
import { assertCookieName, assertSameSite, encodeCookieValue } from "./utils.js";

/** Serialize a cookie into a Set-Cookie header value (server-side use). */
export function serializeCookie(
  name: string,
  value: string,
  options: CookieOptions = {},
): string {
  assertCookieName(name);
  assertSameSite(options);

  if (/[\u0000-\u001F\u007F;]/.test(value)) {
    throw new TypeError("Cookie value contains a character that cannot be serialized.");
  }
  if (options.maxAge !== undefined && (!Number.isFinite(options.maxAge) || !Number.isInteger(options.maxAge))) {
    throw new TypeError("Cookie maxAge must be a finite integer number of seconds.");
  }
  if (options.expires !== undefined && Number.isNaN(options.expires.getTime())) {
    throw new TypeError("Cookie expires must be a valid Date.");
  }

  const parts = [`${name}=${encodeCookieValue(value)}`];
  if (options.maxAge !== undefined) parts.push(`Max-Age=${options.maxAge}`);
  if (options.domain) parts.push(`Domain=${options.domain}`);
  if (options.path) parts.push(`Path=${options.path}`);
  if (options.expires) parts.push(`Expires=${options.expires.toUTCString()}`);
  if (options.httpOnly) parts.push("HttpOnly");
  if (options.secure) parts.push("Secure");
  if (options.sameSite) parts.push(`SameSite=${options.sameSite}`);
  if (options.priority) parts.push(`Priority=${options.priority}`);

  return parts.join("; ");
}
