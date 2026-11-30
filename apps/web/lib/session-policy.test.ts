import { describe, expect, it } from "vitest";
import { sameOriginMutation, sessionLifetime } from "./session-policy";

describe("verified token lifetime", () => {
  it("uses the earliest token expiration with a safety margin", () => {
    expect(sessionLifetime({ exp: 1400 }, { exp: 1250 }, 1000)).toBe(235);
  });
  it("caps a long session to an hour", () => {
    expect(sessionLifetime({ exp: 9000 }, { exp: 9000 }, 1000)).toBe(3585);
  });
  it.each([undefined, 0, 1000, 1010])("rejects missing or expiring token: %s", (exp) => {
    expect(() => sessionLifetime(exp === undefined ? {} : { exp }, { exp: 2000 }, 1000)).toThrow();
  });
});

describe("session mutation origin", () => {
  it("accepts a same-origin form submission", () => {
    expect(
      sameOriginMutation(
        new Request("https://library.test/logout", {
          method: "POST",
          headers: { origin: "https://library.test", "sec-fetch-site": "same-origin" }
        }),
        "https://library.test"
      )
    ).toBe(true);
  });
  it.each([undefined, "https://attacker.test"])(
    "rejects unknown or foreign origin %s",
    (origin) => {
      expect(
        sameOriginMutation(
          new Request("https://library.test/logout", {
            method: "POST",
            headers: origin ? { origin } : {}
          }),
          "https://library.test"
        )
      ).toBe(false);
    }
  );
});
