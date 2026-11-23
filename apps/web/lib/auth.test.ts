import { afterEach, describe, expect, it } from "vitest";

import { decryptCookie, encryptCookie, oidcScopes, safeReturnTo } from "./auth";

describe("encrypted session cookies", () => {
  afterEach(() => {
    delete process.env.SESSION_SECRET;
  });

  it("treats a numeric lifetime as relative seconds", async () => {
    process.env.SESSION_SECRET = "unit-test-session-secret-with-32-characters";

    const value = await encryptCookie({ purpose: "session-reference" }, 300);

    await expect(decryptCookie(value)).resolves.toMatchObject({
      purpose: "session-reference"
    });
  });
});

describe("OIDC return paths", () => {
  const origin = "http://localhost:3000";

  it("preserves a local path with query and fragment", () => {
    expect(safeReturnTo("/recursos?tipo=bases#resultados", origin)).toBe(
      "/recursos?tipo=bases#resultados"
    );
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "\\evil.example",
    "not-a-path"
  ])("rejects an external or ambiguous return target: %s", (target) => {
    expect(safeReturnTo(target, origin)).toBe("/");
  });
});

describe("OIDC scopes", () => {
  afterEach(() => {
    delete process.env.OIDC_SCOPES;
  });

  it("requests only scopes supplied by the local realm", () => {
    expect(oidcScopes()).toBe("openid portal:access");
  });

  it("allows the institutional provider scopes to be configured", () => {
    process.env.OIDC_SCOPES = "openid profile email portal:access";
    expect(oidcScopes()).toBe("openid profile email portal:access");
  });
});
