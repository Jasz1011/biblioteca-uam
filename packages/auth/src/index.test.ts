import { describe, expect, it } from "vitest";
import { hasPermission, permissions } from "./index.js";

describe("administrative permissions", () => {
  it("keeps operational access separate from editorial access", () => {
    expect(hasPermission(["library_operator"], permissions.operationsRead)).toBe(true);
    expect(hasPermission(["library_operator"], permissions.contentUpdate)).toBe(false);
    expect(hasPermission(["content_editor"], permissions.operationsRead)).toBe(false);
  });

  it("allows operational staff to review the audit trail", () => {
    expect(hasPermission(["library_operator"], permissions.auditRead)).toBe(true);
  });
});
