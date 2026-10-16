import { describe, expect, it } from "vitest";
import { environmentSchema } from "./index.js";

const base = {
  DATABASE_URL: "postgresql://example.test/db",
  REDIS_URL: "redis://localhost:6379",
  WEB_ORIGIN: "http://localhost:3000",
  OIDC_ISSUER: "http://localhost:8080/realms/test",
  OIDC_API_AUDIENCE: "api"
};

describe("environmentSchema", () => {
  it("accepts the required portal infrastructure locally", () => {
    expect(environmentSchema.parse(base).APP_ENV).toBe("development");
  });

  it("rejects an invalid OIDC issuer", () => {
    expect(() => environmentSchema.parse({ ...base, OIDC_ISSUER: "not-a-url" })).toThrow();
  });
});
