import { afterEach, describe, expect, it } from "vitest";

import { decryptCookie, encryptCookie } from "./auth";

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
