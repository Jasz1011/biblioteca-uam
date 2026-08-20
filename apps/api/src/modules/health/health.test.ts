import { describe, expect, it } from "vitest";
import { HealthController } from "./health.module.js";

describe("HealthController", () => {
  it("reports process liveness without external dependencies", () => {
    const prisma = { $queryRaw: () => Promise.resolve([{ value: 1 }]) };
    const controller = new HealthController(prisma as never);
    expect(controller.live()).toMatchObject({ status: "ok", service: "biblioteca-uam-api" });
    void controller.onModuleDestroy();
  });
});
