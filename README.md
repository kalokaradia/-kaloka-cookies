# @kaloka/cookies

Small, type-safe cookie utilities for browsers and servers. The package has zero runtime dependencies and works with both ESM and CommonJS consumers.

It provides:

- browser helpers backed by `document.cookie`;
- parsing for incoming `Cookie` request headers; and
- serialization for outgoing `Set-Cookie` response headers.

## Installation

```sh
bun add @kaloka/cookies
```

The package can also be installed with your preferred package manager:

```sh
npm install @kaloka/cookies
# or
pnpm add @kaloka/cookies
```

You can also use Yarn:

```sh
yarn add @kaloka/cookies
```

## Browser usage

Use the standalone functions or the `cookies` store. Browser functions access `document.cookie` only when they are called, so importing the package does not require a browser global.

```ts
import {
  cookies,
  getCookie,
  getAllCookies,
  hasCookie,
  removeCookie,
  setCookie,
} from "@kaloka/cookies";

setCookie("theme", "dark", {
  path: "/",
  maxAge: 60 * 60 * 24 * 7, // 7 days, in seconds
  sameSite: "Lax",
});

const theme = getCookie("theme"); // string | undefined
const allCookies = getAllCookies(); // Record<string, string>
const exists = hasCookie("theme"); // boolean

// The path (and domain, when used) must match the original cookie.
removeCookie("theme", { path: "/" });

// The same operations are available through the store.
cookies.set("language", "en", { path: "/" });
cookies.get("language");
cookies.has("language");
cookies.getAll();
cookies.remove("language", { path: "/" });
```

Browser helpers require `document.cookie`. They throw when called in a server-only environment. Browser JavaScript cannot read cookies marked `HttpOnly`, and `setCookie` rejects `httpOnly: true` because only a server can set that attribute.

## Server and HTTP headers

### Read incoming cookies

`parseCookies` accepts a raw `Cookie` header, including a `null` or `undefined` value. It returns a `Record<string, string>`.

```ts
import { getCookieFromHeader, parseCookies } from "@kaloka/cookies";

const header = request.headers.get("cookie");
const parsed = parseCookies(header);
const sessionId = getCookieFromHeader(header, "session");

// parsed: { session: "abc123", theme: "dark" }
// sessionId: string | undefined
```

Values are URI-decoded. Values containing `=` are supported, and when a header contains duplicate names, the first value is kept. A malformed percent-encoded value is preserved instead of causing the entire header to fail.

### Create a `Set-Cookie` header

`serializeCookie` creates one `Set-Cookie` header value. It does not send the response itself.

```ts
import { serializeCookie } from "@kaloka/cookies";

const setCookieHeader = serializeCookie("session", "abc123", {
  httpOnly: true,
  secure: true,
  sameSite: "Lax",
  path: "/",
  maxAge: 60 * 60, // 1 hour, in seconds
});

response.headers.append("Set-Cookie", setCookieHeader);
```

When setting multiple cookies, append each serialized value as a separate `Set-Cookie` header. Do not combine them into one comma-separated header.

To delete a cookie from a response, serialize an empty value with the same scope as the original cookie:

```ts
response.headers.append(
  "Set-Cookie",
  serializeCookie("session", "", {
    path: "/",
    maxAge: 0,
    httpOnly: true,
    secure: true,
    sameSite: "Lax",
  }),
);
```

## Cookie options

All options are optional. The default is an empty options object, so no attributes are added unless specified.

| Option     | Type                          | Description                                                                                      |
| ---------- | ----------------------------- | ------------------------------------------------------------------------------------------------ |
| `expires`  | `Date`                        | Absolute expiration time. Must be a valid `Date`.                                                |
| `maxAge`   | `number`                      | Lifetime in seconds. Must be a finite integer; `0` expires the cookie immediately.               |
| `domain`   | `string`                      | Domain for which the cookie is available.                                                        |
| `path`     | `string`                      | URL path for which the cookie is available. `/` is commonly used for an application-wide cookie. |
| `secure`   | `boolean`                     | Send the cookie only over secure connections.                                                    |
| `httpOnly` | `boolean`                     | Prevent client-side JavaScript from reading the cookie. Server-side only.                        |
| `sameSite` | `"Strict" \| "Lax" \| "None"` | Cross-site request policy. `"None"` requires `secure: true`.                                     |
| `priority` | `"Low" \| "Medium" \| "High"` | Cookie priority, included when serializing on the server.                                        |

Cookie names are validated. Values are URI-encoded when serialized and decoded when parsed. Invalid names, invalid `maxAge` values, invalid expiration dates, unsafe values, and `SameSite=None` without `Secure` throw a `TypeError`.

## API

### Browser helpers

- `getCookie(name): string | undefined`
- `getAllCookies(): Record<string, string>`
- `hasCookie(name): boolean`
- `setCookie(name, value, options?): void`
- `removeCookie(name, options?): void`
- `cookies`: a `CookieStore` with `get`, `getAll`, `has`, `set`, and `remove` methods

### Header helpers

- `parseCookies(header): Record<string, string>`
- `getCookieFromHeader(header, name): string | undefined`
- `serializeCookie(name, value, options?): string`

## Error handling

The library validates cookie names, values, and serialization options before performing relevant operations.

The following conditions can produce a `TypeError`:

| Condition                                   | Affected API                            |
| ------------------------------------------- | --------------------------------------- |
| Invalid cookie name                         | Cookie helpers and header utilities     |
| Invalid `maxAge`                            | `setCookie`, `serializeCookie`          |
| Invalid `expires` date                      | `setCookie`, `serializeCookie`          |
| `SameSite=None` without `Secure`            | `setCookie`, `serializeCookie`          |
| Attempting to set `httpOnly` in the browser | `setCookie`                             |
| Unsafe cookie name or value                 | Relevant cookie serialization functions |

Browser helpers also throw when called in an environment without `document.cookie`.

Exact validation behavior is determined by the implementation. Refer to the TypeScript declarations and tests for the supported input constraints.

## Framework integration

The server utilities work with standard HTTP headers and do not depend on a specific web framework.

### Next.js Route Handler

```ts
import { serializeCookie } from "@kaloka/cookies";

export async function GET() {
  const response = Response.json({
    success: true,
  });

  response.headers.append(
    "Set-Cookie",
    serializeCookie("session", "abc123", {
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
      path: "/",
      maxAge: 60 * 60,
    }),
  );

  return response;
}
```

### Standard Fetch API

```ts
import { parseCookies, serializeCookie } from "@kaloka/cookies";

export async function handleRequest(request: Request) {
  const incomingCookies = parseCookies(request.headers.get("cookie"));

  const response = Response.json({
    authenticated: Boolean(incomingCookies.session),
  });

  response.headers.append(
    "Set-Cookie",
    serializeCookie("visited", "true", {
      path: "/",
      sameSite: "Lax",
    }),
  );

  return response;
}
```

## TypeScript support

`@kaloka/cookies` is written in TypeScript and provides type declarations for its public API.

The package exposes typed cookie options and return values, allowing TypeScript to infer values without requiring additional type packages.

Example:

```ts
import { getCookie, setCookie, type CookieOptions } from "@kaloka/cookies";

const options: CookieOptions = {
  path: "/",
  secure: true,
  sameSite: "Lax",
  maxAge: 3600,
};

setCookie("theme", "dark", options);

const theme: string | undefined = getCookie("theme");
```

## Security notes

Cookies are sent with requests and should not be treated as a secure storage mechanism by themselves. For session or authentication cookies, consider `HttpOnly`, `Secure`, an appropriate `SameSite` policy, a narrow `Path`/`Domain`, expiration, and server-side validation. Never put sensitive data in a cookie unless your application has a deliberate design for protecting it.

### HttpOnly

Cookies marked with `HttpOnly` cannot be accessed through browser JavaScript APIs such as `document.cookie`.

This attribute must be configured through server-generated `Set-Cookie` headers.

### Secure

The `Secure` attribute restricts cookie transmission to secure connections. Production authentication cookies should generally use this attribute.

### SameSite

The `SameSite` attribute controls whether cookies are included in cross-site requests.

- `Strict`: Restricts cookies to same-site requests.
- `Lax`: Allows cookies in certain cross-site navigation scenarios.
- `None`: Allows cross-site cookie usage and requires `Secure`.

### Domain and Path

Cookie scope should be kept as narrow as possible.

Use the smallest practical domain and path for the application. When removing cookies, make sure the scope matches the cookie being removed.

### Cookie size and storage

Browsers impose cookie size and storage limits. Avoid storing large application data inside cookies.

For larger data, use an appropriate server-side storage mechanism and keep only the necessary identifier in the cookie.

### CSRF protection

`SameSite` can help reduce certain cross-site request risks, but it should not be treated as a complete replacement for CSRF protection.

Applications handling sensitive operations should implement appropriate server-side CSRF defenses.

## Browser compatibility

Browser helpers depend on the availability of `document.cookie`.

Server-side parsing and serialization utilities operate on standard JavaScript strings and do not require browser APIs.

The package is designed for:

- Modern browsers that support `document.cookie`.
- Node.js server environments.
- Bun server environments.
- Fetch API-compatible request and response implementations.

Actual browser behavior, cookie policies, and supported attributes may vary depending on the browser and execution environment.

## Development

```sh
bun install
bun run typecheck
bun run test
bun run build
```

### Project structure

```text
src/
├── index.ts
├── types.ts
├── utils.ts
├── parse.ts
├── serialize.ts
└── browser.ts

tests/
├── parse.test.ts
├── serialize.test.ts
└── cookies.test.ts
```

### Contributing

Contributions, bug reports, and suggestions are welcome.

Before submitting a pull request:

1. Make sure the code follows the existing project conventions.
2. Add or update tests for changed behavior.
3. Run the type checker.
4. Run the complete test suite.
5. Verify that the production build succeeds.

Keep changes focused and maintain the package's zero-runtime-dependency philosophy.

## License

MIT
