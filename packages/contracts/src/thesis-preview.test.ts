import { afterEach, describe, expect, it, vi } from "vitest";
import { demoTheses, findDemoThesis, thesisPreviewEnabled } from "./thesis-preview.js";
afterEach(() => vi.unstubAllEnvs());
describe("isolated preview catalogue", () => {
  it("contains 64 unique fictitious records with useful filters", () => {
    expect(demoTheses).toHaveLength(64);
    expect(new Set(demoTheses.map((x) => x.slug)).size).toBe(64);
    expect(new Set(demoTheses.map((x) => x.id)).size).toBe(64);
    expect(new Set(demoTheses.map((x) => x.career)).size).toBe(7);
    expect(demoTheses.every((x) => x.isDemo && x.sourceUrl === "" && x.keywords.length > 0)).toBe(
      true
    );
    expect(findDemoThesis("not-a-record")).toBeUndefined();
  });
  it.each([
    ["development", "development", "true", true],
    ["development", "production", "true", false],
    ["production", "development", "true", false],
    ["development", "development", "false", false],
    ["development", "development", "", false]
  ])("APP_ENV=%s / NODE_ENV=%s / flag=%s", (app, node, flag, expected) => {
    vi.stubEnv("APP_ENV", app);
    vi.stubEnv("NODE_ENV", node);
    vi.stubEnv("THESIS_PREVIEW_ENABLED", flag);
    expect(thesisPreviewEnabled()).toBe(expected);
  });
});
