export type { CookieMap, CookieOptions, CookiePriority, CookieStore, SameSite } from "./types.js";
export { parseCookies, getCookieFromHeader } from "./parse.js";
export { serializeCookie } from "./serialize.js";
export { createCookieStore, getAllCookies, getCookie, hasCookie, removeCookie, setCookie } from "./browser.js";

import { createCookieStore } from "./browser.js";

/** Browser cookie store. Accessing document is deferred until a method is called. */
export const cookies = createCookieStore();
