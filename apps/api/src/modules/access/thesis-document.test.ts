import "reflect-metadata";
import {
  type CanActivate,
  type ExecutionContext,
  Module,
  UnauthorizedException
} from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { INestApplication } from "@nestjs/common";
import { PRISMA } from "../../database.module.js";
import { OidcGuard, PermissionGuard } from "../../common/oidc.guard.js";
import { AccessController } from "./access.module.js";
import { PublicContentController } from "../public-content/public-content.module.js";
import { thesisReadUrl } from "../../storage/r2.js";

vi.mock("../../storage/r2.js", () => ({ thesisReadUrl: vi.fn() }));
const findFirst = vi.fn(),
  findMany = vi.fn();
const count = vi.fn(),
  groupBy = vi.fn();
const transaction = vi.fn();
type FixtureRequest = {
  headers: { authorization?: string };
  user?: { subject: string; permissions: string[] };
};
type CollectionTx = {
  thesisReference: {
    count: typeof count;
    groupBy: typeof groupBy;
    findMany: typeof findMany;
  };
};
// Identity fixture only; permission guard and controller decorators are real.
class IdentityFixture implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<FixtureRequest>();
    const token = request.headers.authorization;
    if (!token || !["Bearer allowed", "Bearer denied", "Bearer staff"].includes(token))
      throw new UnauthorizedException();
    request.user = {
      subject: "test",
      permissions:
        token === "Bearer staff"
          ? ["theses:inventory:read"]
          : token === "Bearer allowed"
            ? ["portal:access"]
            : []
    };
    return true;
  }
}
@Module({
  controllers: [AccessController, PublicContentController],
  providers: [
    {
      provide: PRISMA,
      useValue: { thesisReference: { findFirst, findMany }, $transaction: transaction }
    },
    OidcGuard,
    PermissionGuard
  ]
})
class FixtureModule {}

describe("published R2 document HTTP boundary", () => {
  afterEach(() => vi.unstubAllEnvs());
  let app: INestApplication, origin: string;
  beforeAll(async () => {
    vi.spyOn(OidcGuard.prototype, "canActivate").mockImplementation(async (context) =>
      new IdentityFixture().canActivate(context)
    );
    app = await NestFactory.create(FixtureModule, { logger: false });
    await app.listen(0, "127.0.0.1");
    origin = await app.getUrl();
  });
  afterAll(async () => {
    await app?.close();
    vi.restoreAllMocks();
  });
  beforeEach(() => {
    vi.clearAllMocks();
    findFirst.mockResolvedValue({ documentKey: "theses/id/document.pdf", slug: "tesis-real" });
    vi.mocked(thesisReadUrl).mockResolvedValue("https://example.test/signed");
  });
  it.each([
    [undefined, 401],
    ["allowed", 403],
    ["denied", 403],
    ["staff", 200]
  ] as const)("inventory permission: %s receives %s", async (token, status) => {
    const response = await fetch(
      origin + "/access/thesis-inventory",
      token ? { headers: { Authorization: "Bearer " + token } } : {}
    );
    expect(response.status).toBe(status);
    expect(findFirst).not.toHaveBeenCalled();
    expect(thesisReadUrl).not.toHaveBeenCalled();
    if (status === 200) expect(response.headers.get("cache-control")).toContain("no-store");
  });
  it.each([
    [undefined, true, 401],
    ["allowed", true, 403],
    ["staff", false, 404],
    ["staff", true, 200]
  ] as const)(
    "collection inventory: %s with preview %s returns %s",
    async (token, preview, status) => {
      vi.stubEnv("APP_ENV", "development");
      vi.stubEnv("NODE_ENV", "development");
      vi.stubEnv("BACKOFFICE_PREVIEW_ENABLED", String(preview));
      count.mockResolvedValue(0);
      groupBy.mockResolvedValue([]);
      findMany.mockResolvedValue([]);
      transaction.mockImplementation((read: (tx: CollectionTx) => Promise<unknown>) =>
        read({ thesisReference: { count, groupBy, findMany } })
      );
      const response = await fetch(origin + "/access/collection-inventory", {
        headers: token ? { Authorization: "Bearer " + token } : {}
      });
      expect(response.status).toBe(status);
      if (status !== 200) {
        expect(transaction).not.toHaveBeenCalled();
        return;
      }
      expect(response.headers.get("cache-control")).toContain("no-store");
      const inventoryBody = (await response.json()) as { data: Record<string, unknown> };
      expect(inventoryBody.data).toMatchObject({
        subject: "test",
        total: 0,
        records: [],
        metrics: { published: 0, drafts: 0, withStoredDocument: 0, withIncompleteMetadata: 0 }
      });
    }
  );
  it("validates quality filters only at the authorized inventory endpoint", async () => {
    vi.stubEnv("APP_ENV", "development");
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("BACKOFFICE_PREVIEW_ENABLED", "true");
    const headers = { Authorization: "Bearer staff" };
    for (const path of [
      "/collection?document=missing",
      "/collection?metadata=incomplete",
      "/access/collection-inventory?metadata=draft",
      "/access/collection-inventory?document=linked&document=missing"
    ]) {
      expect((await fetch(origin + path, { headers })).status).toBe(400);
    }
    expect(transaction).not.toHaveBeenCalled();
  });
  it("combines document, metadata and catalogue filters before counting and paginating", async () => {
    vi.stubEnv("APP_ENV", "development");
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("BACKOFFICE_PREVIEW_ENABLED", "true");
    count.mockResolvedValue(1);
    groupBy.mockResolvedValue([]);
    findMany.mockResolvedValue([
      {
        id: "sample-id",
        slug: "sample",
        externalId: "code",
        title: "Ficha publicada",
        abstract: "",
        authors: ["Autor"],
        faculty: "Área",
        year: 2026,
        keywords: [],
        materialType: "BOOK",
        documentKey: ""
      }
    ]);
    transaction.mockImplementation((read: (tx: CollectionTx) => Promise<unknown>) =>
      read({ thesisReference: { count, groupBy, findMany } })
    );
    const response = await fetch(
      origin +
        "/access/collection-inventory?type=BOOK&q=Ficha&document=missing&metadata=incomplete",
      { headers: { Authorization: "Bearer staff" } }
    );
    const where = {
      status: "PUBLISHED",
      isDevelopmentSeed: false,
      materialType: "BOOK",
      OR: expect.arrayContaining([
        { title: { contains: "Ficha", mode: "insensitive" } }
      ]) as unknown,
      AND: [
        { OR: [{ documentKey: null }, { documentKey: "" }] },
        {
          OR: expect.arrayContaining([{ abstract: "" }, { faculty: "" }]) as unknown
        }
      ]
    };
    expect(response.status).toBe(200);
    expect(count).toHaveBeenCalledWith({ where });
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where, skip: 0, take: 8 }));
    const body = (await response.json()) as { data: { records: Record<string, unknown>[] } };
    expect(body.data.records[0]).toMatchObject({
      hasStoredDocument: false,
      metadataIssues: ["abstract", "keywords"]
    });
    expect(body.data.records[0]).not.toHaveProperty("documentKey");
  });
  it("uses the single preview PDF only in explicitly enabled development", async () => {
    vi.stubEnv("APP_ENV", "development");
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("THESIS_PREVIEW_ENABLED", "true");
    vi.stubEnv("THESIS_PREVIEW_DOCUMENT_KEY", "theses/preview/lectura-muestra-v1.pdf");
    const res = await fetch(origin + "/access/preview-theses/demo-coleccion-009", {
      headers: { Authorization: "Bearer allowed" }
    });
    expect(res.status).toBe(200);
    expect(thesisReadUrl).toHaveBeenCalledWith(
      "theses/preview/lectura-muestra-v1.pdf",
      "documento-ficticio-de-muestra"
    );
    expect(findFirst).not.toHaveBeenCalled();
  });
  it("does not expose a preview document in production even with a flag", async () => {
    vi.stubEnv("APP_ENV", "development");
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("THESIS_PREVIEW_ENABLED", "true");
    const res = await fetch(origin + "/access/preview-theses/demo-coleccion-009", {
      headers: { Authorization: "Bearer allowed" }
    });
    expect(res.status).toBe(404);
    expect(thesisReadUrl).not.toHaveBeenCalled();
  });
  it.each([
    [undefined, 401],
    ["denied", 403]
  ] as const)("rejects identity %s before reading or signing", async (token, status) => {
    const res = await fetch(
      origin + "/access/theses/tesis-real",
      token ? { headers: { Authorization: "Bearer " + token } } : {}
    );
    expect(res.status).toBe(status);
    expect(findFirst).not.toHaveBeenCalled();
    expect(thesisReadUrl).not.toHaveBeenCalled();
  });
  it("signs only the stored key of a published non-seed thesis", async () => {
    const res = await fetch(origin + "/access/theses/tesis-real", {
      headers: { Authorization: "Bearer allowed" }
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { slug: "tesis-real", status: "PUBLISHED", isDevelopmentSeed: false }
      })
    );
    expect(thesisReadUrl).toHaveBeenCalledWith("theses/id/document.pdf", "tesis-real");
  });
  it("does not sign when the published record is missing", async () => {
    findFirst.mockResolvedValue(null);
    const res = await fetch(origin + "/access/theses/tesis-real", {
      headers: { Authorization: "Bearer allowed" }
    });
    expect(res.status).toBe(404);
    expect(thesisReadUrl).not.toHaveBeenCalled();
  });
  it("does not leak a storage failure", async () => {
    vi.mocked(thesisReadUrl).mockRejectedValue(new Error("sensitive internal storage details"));
    const res = await fetch(origin + "/access/theses/tesis-real", {
      headers: { Authorization: "Bearer allowed" }
    });
    expect(res.status).toBe(503);
    expect(await res.text()).not.toContain("sensitive");
  });
  it("keeps public list/detail anonymous and omits private fields", async () => {
    const row = {
      id: "id",
      externalId: "ref",
      slug: "tesis-real",
      title: "Publicada",
      abstract: "Resumen",
      authors: ["Autor"],
      faculty: "Ingeniería",
      year: 2026,
      keywords: [],
      sourceUrl: "https://private.test/internal",
      documentKey: "theses/id/document.pdf",
      futureInternalField: "do-not-expose"
    };
    findFirst.mockResolvedValue(row);
    findMany.mockResolvedValue([row]);
    for (const path of ["/theses", "/theses/tesis-real"]) {
      const res = await fetch(origin + path);
      expect(res.status).toBe(200);
      const json = (await res.json()) as {
        data: Record<string, unknown> | Record<string, unknown>[];
      };
      const item = Array.isArray(json.data) ? json.data[0] : json.data;
      expect(item?.hasStoredDocument).toBe(true);
      expect(item?.sourceUrl).toBe("");
      expect(item?.documentKey).toBeUndefined();
      expect(item?.futureInternalField).toBeUndefined();
    }
  });
});
