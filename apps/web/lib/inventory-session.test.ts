import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@/lib/auth", () => ({ getSession: vi.fn() }));
vi.mock("@/lib/access-gateway", () => ({ internalApiUrl: (p: string) => "http://api.test" + p }));
import { getSession } from "@/lib/auth";
import { verifiedInventorySession } from "./inventory-session";

describe("inventory session requires API permission", () => {
  afterEach(() => vi.restoreAllMocks());
  beforeEach(() => {
    vi.mocked(getSession).mockResolvedValue({
      sub: "staff",
      accessToken: "server-token"
    } as NonNullable<Awaited<ReturnType<typeof getSession>>>);
  });
  it("does not contact API without a session", async () => {
    vi.mocked(getSession).mockResolvedValue(null);
    const fetch = vi.spyOn(globalThis, "fetch");
    expect(await verifiedInventorySession()).toEqual({ status: "anonymous" });
    expect(fetch).not.toHaveBeenCalled();
  });
  it.each([
    [401, "anonymous"],
    [403, "forbidden"],
    [500, "unavailable"]
  ] as const)("handles HTTP %s without granting inventory", async (status, expected) => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status }));
    expect(await verifiedInventorySession()).toEqual({ status: expected });
  });
  it("validates subject against the API response before granting", async () => {
    const spy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ data: { subject: "staff" } }));
    expect((await verifiedInventorySession()).status).toBe("authenticated");
    expect(spy).toHaveBeenCalledWith(
      "http://api.test/access/thesis-inventory",
      expect.objectContaining({
        headers: { Authorization: "Bearer server-token" },
        cache: "no-store"
      })
    );
  });
  it.each([{}, { data: { subject: "another-user" } }])(
    "rejects malformed or mismatched confirmation",
    async (body) => {
      vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(body));
      expect(await verifiedInventorySession()).toEqual({ status: "unavailable" });
    }
  );
  it("fails closed on unavailable API", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
    expect(await verifiedInventorySession()).toEqual({ status: "unavailable" });
  });
});
