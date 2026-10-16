import { describe, expect, it } from "vitest";
import { hasPermission, permissions } from "./index.js";

describe("OIDC permissions", () => {
  it("allows only an explicitly granted scope", () => {
    expect(hasPermission(["openid", permissions.portalAccess], permissions.portalAccess)).toBe(
      true
    );
    expect(hasPermission(["openid", "profile"], permissions.portalAccess)).toBe(false);
  });
});
