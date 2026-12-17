export type SameSite = "Strict" | "Lax" | "None";
export type CookiePriority = "Low" | "Medium" | "High";

/** Attributes supported by Set-Cookie. Browser writes cannot set HttpOnly. */
export interface CookieOptions {
  expires?: Date;
  /** Max age in seconds. Must be a finite integer. */
  maxAge?: number;
  domain?: string;
  path?: string;
  secure?: boolean;
  httpOnly?: boolean;
  sameSite?: SameSite;
  priority?: CookiePriority;
}

export type CookieMap = Record<string, string>;

export interface CookieStore {
  get(name: string): string | undefined;
  getAll(): CookieMap;
  has(name: string): boolean;
  set(name: string, value: string, options?: CookieOptions): void;
  remove(name: string, options?: Pick<CookieOptions, "domain" | "path" | "secure" | "sameSite">): void;
}
