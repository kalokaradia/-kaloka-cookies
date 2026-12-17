import type { CookieOptions, CookieStore } from "./types.js";
import { parseCookies } from "./parse.js";
import { serializeCookie } from "./serialize.js";
import { assertCookieName, assertSameSite } from "./utils.js";

function getDocumentCookie(): string {
  if (typeof document === "undefined") {
    throw new Error("@kaloka/cookies: document.cookie is unavailable in this environment.");
  }
  return document.cookie;
}

export function getCookie(name: string): string | undefined {
  assertCookieName(name);
  return parseCookies(getDocumentCookie())[name];
}

export function getAllCookies(): Record<string, string> {
  return parseCookies(getDocumentCookie());
}

export function hasCookie(name: string): boolean {
  return getCookie(name) !== undefined;
}

export function setCookie(name: string, value: string, options: CookieOptions = {}): void {
  assertCookieName(name);
  assertSameSite(options);
  if (options.httpOnly) {
    throw new TypeError("HttpOnly cookies can only be set by a server using Set-Cookie.");
  }
  if (typeof document === "undefined") {
    throw new Error("@kaloka/cookies: document.cookie is unavailable in this environment.");
  }

  // Reuse the server serializer for consistent encoding and attribute validation.
  document.cookie = serializeCookie(name, value, options);
}

export function removeCookie(
  name: string,
  options: Pick<CookieOptions, "domain" | "path" | "secure" | "sameSite"> = {},
): void {
  setCookie(name, "", { ...options, expires: new Date(0), maxAge: 0 });
}


export function createCookieStore(): CookieStore {
  return {
    get: getCookie,
    getAll: getAllCookies,
    has: hasCookie,
    set: setCookie,
    remove: removeCookie,
  };
}
