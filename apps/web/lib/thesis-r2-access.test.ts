import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@/lib/api", () => ({ apiData: vi.fn() }));
vi.mock("@/lib/auth", () => ({ getSession: vi.fn() }));
vi.mock("@/lib/access-gateway", () => ({
  requirePortalAccess: vi.fn(),
  portalUrl: (path: string) => new URL(path, "http://localhost:3000"),
  internalApiUrl: (path: string) => "http://api.test/api/v1" + path
}));
import { GET } from "@/app/api/access/theses/[slug]/route";
import { apiData } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { requirePortalAccess } from "@/lib/access-gateway";
import { NextRequest, NextResponse } from "next/server";

const signed =
  "https://bucket." +
  "a".repeat(32) +
  ".r2.cloudflarestorage.com/theses/id/document.pdf?X-Amz-Expires=60&X-Amz-Signature=example";
const run = () =>
  GET(new NextRequest("http://localhost:3000/api/access/theses/tesis-real"), {
    params: Promise.resolve({ slug: "tesis-real" })
  });
describe("R2 thesis web gateway", () => {
  afterEach(() => vi.unstubAllEnvs());
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.resetAllMocks();
    vi.mocked(requirePortalAccess).mockResolvedValue(null);
    vi.mocked(apiData).mockResolvedValue({ hasStoredDocument: true });
    vi.mocked(getSession).mockResolvedValue({ accessToken: "server-token" } as Awaited<
      ReturnType<typeof getSession>
    >);
  });
  it("preserves the login boundary before any metadata or storage call", async () => {
    vi.mocked(requirePortalAccess).mockResolvedValue(
      NextResponse.redirect("http://localhost:3000/api/auth/login")
    );
    await run();
    expect(apiData).not.toHaveBeenCalled();
  });
  it("keeps preview authentication and resolves its shared file through the API", async () => {
    vi.stubEnv("APP_ENV", "development");
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("THESIS_PREVIEW_ENABLED", "true");
    const spy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ data: { destination: signed } }));
    const res = await GET(
      new NextRequest("http://localhost:3000/api/access/theses/demo-coleccion-009"),
      { params: Promise.resolve({ slug: "demo-coleccion-009" }) }
    );
    expect(apiData).not.toHaveBeenCalled();
    expect(res.headers.get("location")).toBe(signed);
    expect(spy).toHaveBeenCalledWith(
      "http://api.test/api/v1/access/preview-theses/demo-coleccion-009",
      expect.anything()
    );
    expect(requirePortalAccess).toHaveBeenCalledWith("/api/access/theses/demo-coleccion-009");
  });
  it("passes the server token only to the API, then opens the signed PDF", async () => {
    const spy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ data: { destination: signed } }));
    const res = await run();
    expect(res.headers.get("location")).toBe(signed);
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(spy).toHaveBeenCalledWith(
      "http://api.test/api/v1/access/theses/tesis-real",
      expect.objectContaining({
        headers: { Authorization: "Bearer server-token" },
        cache: "no-store"
      })
    );
  });
  it.each([
    [401, "sesion-expirada"],
    [403, "sin-permiso"],
    [404, "recurso-no-encontrado"],
    [503, "servicio-no-disponible"]
  ] as const)("handles API %s without exposing a storage destination", async (status, state) => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("", { status }));
    const res = await run(),
      url = new URL(res.headers.get("location")!);
    expect(url.origin).toBe("http://localhost:3000");
    expect(url.searchParams.get("estado")).toBe(state);
    expect(url.searchParams.get("returnTo")).toContain("/api/access/theses/");
  });
  it("rejects arbitrary destinations and does not fall back to public access", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ data: { destination: "https://evil.test/file" } })
    );
    expect(new URL((await run()).headers.get("location")!).searchParams.get("estado")).toBe(
      "servicio-no-disponible"
    );
  });
});
