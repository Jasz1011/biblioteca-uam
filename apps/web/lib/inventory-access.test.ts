import { describe, expect, it } from "vitest";
import { inventoryEnabled } from "./inventory-access";

describe("habilitación del inventario local", () => {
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
      inventoryEnabled(host, { APP_ENV: app, NODE_ENV: node, BACKOFFICE_PREVIEW_ENABLED: flag })
    ).toBe(expected);
  });
});
