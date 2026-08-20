import { describe, expect, it } from "vitest";
import { assertProviderSafety, DevelopmentCatalogProvider } from "./index.js";

describe("integration safety", () => {
  it("fails closed in production", () => {
    expect(() => assertProviderSafety("production", ["http", "development"])).toThrow();
  });

  it("does not invent catalog availability", async () => {
    await expect(new DevelopmentCatalogProvider().search("arquitectura")).resolves.toMatchObject({
      ok: false,
      error: { code: "not-configured" }
    });
  });
});
