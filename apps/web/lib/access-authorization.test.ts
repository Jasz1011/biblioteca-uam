import { describe, expect, it } from "vitest";
import { accessFailureState } from "./access-authorization";

describe("protected resource authorization", () => {
  it.each([
    [401, "sesion-expirada"],
    [403, "sin-permiso"],
    [500, "servicio-no-disponible"],
    [200, null]
  ] as const)("maps API status %s to %s", (status, expected) => {
    expect(accessFailureState(status)).toBe(expected);
  });
});
