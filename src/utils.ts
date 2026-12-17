const COOKIE_NAME_PATTERN = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;

export function assertCookieName(name: string): void {
  if (!name || !COOKIE_NAME_PATTERN.test(name)) {
    throw new TypeError(`Invalid cookie name: ${JSON.stringify(name)}`);
  }
}

export function encodeCookieValue(value: string): string {
  // encodeURIComponent leaves these characters unescaped; escaping them avoids
  // ambiguity with cookie delimiters and keeps the value safely header-compatible.
  return encodeURIComponent(value).replace(/[!'()*]/g, (char) =>
    `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

export function decodeCookieValue(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    // Preserve malformed values rather than making the entire Cookie header fail.
    return value;
  }
}

export function assertSameSite(options: { sameSite?: string; secure?: boolean }): void {
  if (options.sameSite === "None" && options.secure !== true) {
    throw new TypeError('Cookies with sameSite: "None" must also set secure: true.');
  }
}
