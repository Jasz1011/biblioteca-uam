import "reflect-metadata";
import { afterEach, describe, expect, it, vi } from "vitest";
import { permissions } from "@biblioteca-uam/auth";
import { AdminOperationsController } from "./operations.module.js";
import {
  AdminOperationsService,
  dataModeFromOrigins,
  managuaDayBounds
} from "./operations.service.js";

describe("operational data helpers", () => {
  it("distinguishes development, live and mixed records", () => {
    expect(dataModeFromOrigins([{ isDevelopmentSeed: true }])).toBe("development-seed");
    expect(dataModeFromOrigins([{ isDevelopmentSeed: false }])).toBe("live");
    expect(dataModeFromOrigins([{ isDevelopmentSeed: true }, { isDevelopmentSeed: false }])).toBe(
      "mixed"
    );
    expect(dataModeFromOrigins([], "development-seed")).toBe("development-seed");
  });

  it("calculates the civil day in Managua instead of the server timezone", () => {
    const bounds = managuaDayBounds(new Date("2026-08-21T05:30:00.000Z"));
    expect(bounds.start.toISOString()).toBe("2026-08-20T06:00:00.000Z");
    expect(bounds.end.toISOString()).toBe("2026-08-21T06:00:00.000Z");
  });
});

describe("AdminOperationsService", () => {
  const originalAppEnvironment = process.env.APP_ENV;

  afterEach(() => {
    vi.useRealTimers();
    if (originalAppEnvironment === undefined) delete process.env.APP_ENV;
    else process.env.APP_ENV = originalAppEnvironment;
  });

  it("derives visit statistics from repository counts and labels seed data", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-21T18:00:00.000Z"));
    process.env.APP_ENV = "test";
    const prisma = {
      visit: {
        findMany: vi.fn((query: { distinct?: string[] }) =>
          Promise.resolve(
            query.distinct
              ? [{ isDevelopmentSeed: true }]
              : [
                  {
                    id: "visit-1",
                    identityRef: { displayLabel: "Estudiante demo 001" },
                    kioskDevice: { name: "Recepción principal" },
                    method: "OCR",
                    result: "VERIFIED",
                    occurredAt: new Date("2026-08-21T15:00:00.000Z")
                  }
                ]
          )
        ),
        count: vi.fn((query?: { where?: { result?: string } }) => {
          if (!query?.where) return Promise.resolve(37);
          if (query.where.result === "VERIFIED") return Promise.resolve(32);
          if (query.where.result === "MANUAL_REVIEW") return Promise.resolve(5);
          return Promise.resolve(37);
        })
      }
    };
    const service = new AdminOperationsService(prisma as never);

    await expect(service.visits()).resolves.toMatchObject({
      meta: { dataMode: "development-seed" },
      data: {
        total: 37,
        page: 1,
        pageSize: 50,
        summary: { today: 37, verified: 32, manualReview: 5 },
        items: [
          {
            displayLabel: "Estudiante demo 001",
            kioskName: "Recepción principal",
            occurredAt: "2026-08-21T15:00:00.000Z"
          }
        ]
      }
    });
  });

  it("keeps Koha requests explicitly unavailable instead of inventing zero statistics", () => {
    process.env.APP_ENV = "development";
    const service = new AdminOperationsService({} as never);
    expect(service.circulationRequests()).toMatchObject({
      meta: { dataMode: "development-seed" },
      data: {
        items: [],
        total: 0,
        summary: { pending: null, approved: null, rejected: null },
        integrationStatus: { code: "not-configured" }
      }
    });
  });

  it("excludes development seeds outside development and test", async () => {
    process.env.APP_ENV = "production";
    const findMany = vi.fn(() => Promise.resolve([]));
    const count = vi.fn(() => Promise.resolve(0));
    const service = new AdminOperationsService({ visit: { findMany, count } } as never);

    await service.visits({ page: 2, pageSize: 10 });

    expect(findMany).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        where: { isDevelopmentSeed: false },
        skip: 10,
        take: 10
      })
    );
    expect(findMany).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ where: { isDevelopmentSeed: false } })
    );
    expect(count).toHaveBeenCalledWith({ where: { isDevelopmentSeed: false } });
  });
});

describe("AdminOperationsController authorization", () => {
  it("requires the dedicated operations permission at controller level", () => {
    expect(Reflect.getMetadata("required-permission", AdminOperationsController)).toBe(
      permissions.operationsRead
    );
  });
});
