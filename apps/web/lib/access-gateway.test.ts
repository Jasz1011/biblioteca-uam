import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@/lib/auth", () => ({
  getSession: vi.fn(),
  publicSiteOrigin: () => "http://localhost:3000"
}));
import { getSession } from "@/lib/auth";
import { requirePortalAccess } from "./access-gateway";

describe("server resource gateway", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });
  it("preserves the resource on anonymous login", async () => {
    vi.mocked(getSession).mockResolvedValue(null);
    const response = await requirePortalAccess("/api/access/repository");
    const url = new URL(response!.headers.get("location")!);
    expect(url.pathname).toBe("/api/auth/login");
    expect(url.searchParams.get("returnTo")).toBe("/api/access/repository");
  });
  it.each([
    [401, "sesion-expirada"],
    [403, "sin-permiso"],
    [503, "servicio-no-disponible"]
  ])("denies API status %s", async (status, expected) => {
    vi.mocked(getSession).mockResolvedValue({
      sub: "person",
      name: "Person",
      accessToken: "opaque",
      expiresAt: 9999999999,
      permissions: []
    });
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("", { status }));
    const response = await requirePortalAccess("/api/access/repository");
    expect(new URL(response!.headers.get("location")!).searchParams.get("estado")).toBe(expected);
  });
  it.each(["person", "someone-else", undefined])(
    "requires a matching subject: %s",
    async (subject) => {
      vi.mocked(getSession).mockResolvedValue({
        sub: "person",
        name: "Person",
        accessToken: "opaque",
        expiresAt: 9999999999,
        permissions: []
      });
      vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ data: { subject } }));
      const response = await requirePortalAccess("/api/access/repository");
      expect(response === null).toBe(subject === "person");
    }
  );
});
