import { Controller, Get, Inject, Module, OnModuleDestroy } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import type { PrismaClient } from "@biblioteca-uam/database";
import { Redis } from "ioredis";
import { PRISMA } from "../../database.module.js";

@ApiTags("health")
@Controller("health")
export class HealthController implements OnModuleDestroy {
  private readonly redis = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", {
    lazyConnect: true,
    connectTimeout: 2_000,
    maxRetriesPerRequest: 1
  });

  constructor(@Inject(PRISMA) private readonly prisma: PrismaClient) {}

  @Get("live")
  @ApiOperation({ summary: "Liveness del proceso" })
  live() {
    return { status: "ok", service: "biblioteca-uam-api", timestamp: new Date().toISOString() };
  }

  @Get("ready")
  @ApiOperation({ summary: "Readiness de base de datos y Redis" })
  async ready() {
    const checks: Record<string, string> = {};
    await this.prisma.$queryRaw`SELECT 1`;
    checks.database = "ok";
    if (this.redis.status === "wait") await this.redis.connect();
    checks.redis = (await this.redis.ping()) === "PONG" ? "ok" : "error";
    return { status: "ready", checks, timestamp: new Date().toISOString() };
  }

  async onModuleDestroy(): Promise<void> {
    if (this.redis.status !== "end") this.redis.disconnect();
  }
}

@Module({ controllers: [HealthController] })
export class HealthModule {}
