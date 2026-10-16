import { afterEach, describe, expect, it } from "vitest";

import { decryptCookie, encryptCookie, safeReturnTo } from "./auth";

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
