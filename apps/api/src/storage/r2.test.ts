import { afterEach, describe, expect, it, vi } from "vitest";
import { S3Client } from "@aws-sdk/client-s3";
import { r2Connection, thesisReadUrl } from "./r2.js";

const env = {
  R2_ENDPOINT: "https://" + "a".repeat(32) + ".r2.cloudflarestorage.com",
  R2_BUCKET: "biblioteca-tesis-pruebas",
  R2_ACCESS_KEY_ID: "example-key-not-a-credential",
  R2_SECRET_ACCESS_KEY: "example-secret-not-a-credential"
};
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("R2 connection preparation (no network)", () => {
  it("fails closed without configuration", () => {
    expect(() => r2Connection({})).toThrow("Faltan variables R2:");
  });
  it.each([
    "http://localhost:9000",
    "https://r2.dev",
    "https://example.org",
    env.R2_ENDPOINT + "/other",
    env.R2_ENDPOINT + "?query=x"
  ])("rejects an unexpected endpoint: %s", (endpoint) => {
    expect(() => r2Connection({ ...env, R2_ENDPOINT: endpoint })).toThrow();
  });
  it("accepts the S3 endpoint and private bucket configuration", () => {
    const { client, bucket } = r2Connection(env);
    expect(bucket).toBe(env.R2_BUCKET);
    client.destroy();
  });
  it("signs a read for 60 seconds without contacting Cloudflare", async () => {
    Object.entries(env).forEach(([key, value]) => vi.stubEnv(key, value));
    vi.spyOn(S3Client.prototype, "send").mockImplementation(async () => ({
      ContentType: "application/pdf",
      ContentLength: 200
    }));
    const url = new URL(await thesisReadUrl("theses/record-id/document.pdf", "tesis-publicada"));
    expect(url.hostname).toBe(env.R2_BUCKET + "." + new URL(env.R2_ENDPOINT).hostname);
    expect(url.searchParams.get("X-Amz-Expires")).toBe("60");
    expect(url.searchParams.get("response-cache-control")).toBe("private, no-store");
  });
  it.each(["../secret.pdf", "https://example.org/x.pdf", "theses/../x.pdf", "theses/x.exe"])(
    "rejects an invalid document key: %s",
    async (key) => {
      await expect(thesisReadUrl(key, "tesis-publicada")).rejects.toThrow("Referencia");
    }
  );
});
