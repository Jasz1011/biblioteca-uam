import { describe, expect, it, vi } from "vitest";
import { BibliotecaApiClient } from "./index.js";

describe("BibliotecaApiClient", () => {
  it("uses the configured API base URL", async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    const client = new BibliotecaApiClient("https://api.example.test", fetcher);
    await expect(client.get<{ ok: boolean }>("/health/live")).resolves.toEqual({ ok: true });
    const call = fetcher.mock.calls[0];
    expect(call?.[0]).toBe("https://api.example.test/health/live");
    expect(new Headers(call?.[1]?.headers).get("Accept")).toBe("application/json");
  });
});
