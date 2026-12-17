import { describe, expect, it } from "vitest";
import { serializeCookie } from "../src/serialize.js";

describe("serializeCookie", () => {
  it("serializes common attributes", () => {
    expect(serializeCookie("session", "hello world", {
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
      path: "/",
      maxAge: 3600,
    })).toBe("session=hello%20world; Max-Age=3600; Path=/; HttpOnly; Secure; SameSite=Lax");
  });

  it("requires Secure for SameSite=None", () => {
    expect(() => serializeCookie("id", "1", { sameSite: "None" })).toThrow();
  });

  it("rejects invalid names", () => {
    expect(() => serializeCookie("bad name", "1")).toThrow();
  });

  it("rejects invalid maxAge", () => {
    expect(() => serializeCookie("id", "1", { maxAge: 1.5 })).toThrow();
  });
});
