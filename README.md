# @kaloka/cookies

Small, type-safe cookie utilities for browsers and servers. Zero runtime dependencies.

## Install

```sh
bun add @kaloka/cookies
```

## Browser

```ts
import { cookies, getCookie, setCookie, removeCookie } from "@kaloka/cookies";

setCookie("theme", "dark", { path: "/", maxAge: 60 * 60 * 24 * 7, sameSite: "Lax" });
const theme = getCookie("theme");
cookies.has("theme");
cookies.getAll();
removeCookie("theme", { path: "/" });
```

Browser methods require `document.cookie` and throw when called outside a browser. They cannot read cookies marked `HttpOnly`. Attempting to set `httpOnly: true` in the browser throws.

## Server / HTTP headers

```ts
import { parseCookies, serializeCookie } from "@kaloka/cookies";

const incoming = parseCookies(request.headers.get("cookie"));
const setCookieHeader = serializeCookie("session", "abc123", {
  httpOnly: true,
  secure: true,
  sameSite: "Lax",
  path: "/",
  maxAge: 60 * 60,
});

response.headers.append("Set-Cookie", setCookieHeader);
```

`parseCookies` parses a `Cookie` request header. `serializeCookie` creates one `Set-Cookie` response header value. When setting multiple cookies, append each serialized value separately; do not comma-join `Set-Cookie` headers.

## API

- `getCookie(name)` / `cookies.get(name)`
- `getAllCookies()` / `cookies.getAll()`
- `hasCookie(name)` / `cookies.has(name)`
- `setCookie(name, value, options)` / `cookies.set(name, value, options)`
- `removeCookie(name, options)` / `cookies.remove(name, options)`
- `parseCookies(header)`
- `getCookieFromHeader(header, name)`
- `serializeCookie(name, value, options)`

## Notes

- Cookie attributes such as `HttpOnly`, `Secure`, `SameSite`, `Domain`, and `Path` are security-sensitive. Choose them according to your deployment requirements.
- `SameSite=None` requires `Secure`.
- Cookie deletion must use the same `Path` and `Domain` scope as the original cookie.
- Cookies are not a secure place to store secrets unless they are appropriately protected by server-set attributes and server-side validation.

## Development

```sh
bun install
bun run typecheck
bun test
bun run build
```

## License

MIT
