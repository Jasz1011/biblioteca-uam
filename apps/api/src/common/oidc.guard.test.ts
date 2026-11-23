import { ForbiddenException, type ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { describe, expect, it } from "vitest";
import { PermissionGuard, RequirePermission, type AuthenticatedRequest } from "./oidc.guard";

function contextFor(permissions: string[]): ExecutionContext {
  class ProtectedController {}
  class HandlerContainer {
    @RequirePermission("portal:access")
    handler() {}
  }

  const handler = Reflect.get(HandlerContainer.prototype, "handler");
  const request = { user: { subject: "local-fixture", permissions } } as AuthenticatedRequest;
  return {
    getHandler: () => handler,
    getClass: () => ProtectedController,
    switchToHttp: () => ({ getRequest: () => request })
  } as unknown as ExecutionContext;
}

describe("PermissionGuard", () => {
  it("accepts an authenticated identity with portal access", () => {
    const guard = new PermissionGuard(new Reflector());
    expect(guard.canActivate(contextFor(["portal:access"]))).toBe(true);
  });

  it("rejects an authenticated identity without portal access", () => {
    const guard = new PermissionGuard(new Reflector());
    expect(() => guard.canActivate(contextFor([]))).toThrow(ForbiddenException);
  });
});
