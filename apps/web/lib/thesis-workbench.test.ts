import { describe, expect, it } from "vitest";
import {
  backofficePreviewEnabled,
  emptyFilter,
  filterRecords,
  inventoryMetrics,
  sampleFileBytes,
  workbenchRecords
} from "./thesis-workbench";

describe("local thesis inventory prototype", () => {
  it("computes indicators from records and counts the shared PDF once", () => {
    const m = inventoryMetrics(workbenchRecords);
    expect(m.total).toBe(64);
    expect(m.files).toBe(1);
    expect(m.bytes).toBe(sampleFileBytes);
    expect(m.missing).toBe(13);
    expect(m.states.reduce((n, x) => n + x.count, 0)).toBe(64);
    expect(m.careers.reduce((n, x) => n + x.count, 0)).toBe(64);
    expect(m.published).toBe(16);
    expect(m.review).toBe(16);
  });
  it("filters exactly the rows behind each metric", () => {
    for (const { state, count } of inventoryMetrics(workbenchRecords).states) {
      expect(filterRecords(workbenchRecords, { ...emptyFilter, state })).toHaveLength(count);
    }
    const missing = filterRecords(workbenchRecords, { ...emptyFilter, document: "missing" });
    expect(missing).toHaveLength(13);
    expect(inventoryMetrics(missing).files).toBe(0);
  });
  it("combines accent-insensitive search with academic filters", () => {
    const row = workbenchRecords.find((x) => x.title.includes("bioclimáticas"))!;
    const results = filterRecords(workbenchRecords, {
      ...emptyFilter,
      query: "bioclimaticas",
      career: row.career!,
      year: String(row.year)
    });
    expect(results.map((x) => x.id)).toEqual([row.id]);
  });
  it.each([
    ["localhost:3000", "development", "development", "true", true],
    ["127.0.0.1:3000", "development", "development", "true", true],
    ["localhost:3000", "development", "production", "true", false],
    ["localhost:3000", "production", "development", "true", false],
    ["localhost:3000", "development", "development", "false", false],
    ["example.org", "development", "development", "true", false],
    ["localhost.evil.test:3000", "development", "development", "true", false]
  ] as const)("host=%s app=%s node=%s flag=%s", (host, app, node, flag, expected) => {
    expect(
      backofficePreviewEnabled(host, {
        APP_ENV: app,
        NODE_ENV: node,
        BACKOFFICE_PREVIEW_ENABLED: flag
      })
    ).toBe(expected);
  });
});
