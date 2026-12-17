import { describe, expect, it } from "vitest";
import { getCookieFromHeader, parseCookies } from "../src/parse.js";

describe("parseCookies", () => {
  it("parses and decodes cookie pairs", () => {
    expect(parseCookies("theme=dark; greeting=hello%20world")).toEqual({
      theme: "dark",
      greeting: "hello world",
    });
  });

  it("preserves equals signs in values", () => {
    expect(parseCookies("token=a=b=c").token).toBe("a=b=c");
  });

  it("keeps the first duplicate cookie", () => {
    expect(parseCookies("id=first; id=second").id).toBe("first");
  });

  it("does not throw on malformed percent encoding", () => {
    expect(parseCookies("value=%E0%A4%A").value).toBe("%E0%A4%A");
  });

  it("reads a named cookie", () => {
    expect(getCookieFromHeader("a=1; b=2", "b")).toBe("2");
  });
});
