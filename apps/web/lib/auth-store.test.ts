import { beforeEach, describe, expect, it, vi } from "vitest";
const fixture = vi.hoisted(() => ({ data: new Map<string, string>(), cookie: "" }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => (fixture.cookie ? { value: fixture.cookie } : undefined) })
}));
vi.mock("ioredis", () => ({
  default: class {
    async set(key: string, value: string) {
      fixture.data.set(key, value);
    }
    async get(key: string) {
      return fixture.data.get(key) ?? null;
    }
    async getdel(key: string) {
      const value = fixture.data.get(key) ?? null;
      fixture.data.delete(key);
      return value;
    }
    async del(key: string) {
      fixture.data.delete(key);
    }
  }
}));
import {
  consumeTransaction,
  createSessionCookie,
  deleteSession,
  getSession,
  registerTransaction
} from "./auth";
describe("server-side authentication lifecycle", () => {
  beforeEach(() => {
    fixture.data.clear();
    fixture.cookie = "";
    vi.stubEnv("SESSION_SECRET", "test-only-session-secret-more-than-32-characters");
    vi.stubEnv("REDIS_URL", "redis://unused-local-fixture");
  });
  it("consumes a transaction only once", async () => {
    const transaction = {
      state: "state",
      nonce: "nonce",
      verifier: "verifier",
      returnTo: "/perfil"
    };
    await registerTransaction(transaction);
    expect(await consumeTransaction("state")).toEqual(transaction);
    expect(await consumeTransaction("state")).toBeNull();
  });
  it("does not consume a different state", async () => {
    await registerTransaction({
      state: "correct",
      nonce: "nonce",
      verifier: "verifier",
      returnTo: "/"
    });
    expect(await consumeTransaction("wrong")).toBeNull();
    expect(await consumeTransaction("correct")).not.toBeNull();
  });
  it("revokes the session reference in server storage", async () => {
    fixture.cookie = await createSessionCookie(
      {
        sub: "test",
        accessToken: "opaque",
        name: "Test",
        expiresAt: Date.now() / 1000 + 300,
        permissions: []
      },
      300
    );
    expect(await getSession()).toMatchObject({ sub: "test" });
    await deleteSession(fixture.cookie);
    expect(await getSession()).toBeNull();
  });
  it("does not create an already expired session", async () => {
    await expect(
      createSessionCookie(
        { sub: "test", accessToken: "opaque", name: "Test", expiresAt: 1, permissions: [] },
        300
      )
    ).rejects.toThrow("invalid_session_lifetime");
    expect(fixture.data.size).toBe(0);
  });
});
