import { MiddlewareConsumer, Module, type NestModule, OnModuleInit } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { assertProviderSafety } from "@biblioteca-uam/integrations";
import { DatabaseModule } from "./database.module.js";
import { CorrelationMiddleware } from "./common/correlation.middleware.js";
import { HealthModule } from "./modules/health/health.module.js";
import { PublicContentModule } from "./modules/public-content/public-content.module.js";

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    DatabaseModule,
    HealthModule,
    PublicContentModule
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }]
})
export class AppModule implements NestModule, OnModuleInit {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(CorrelationMiddleware).forRoutes("{*splat}");
  }

  onModuleInit(): void {
    assertProviderSafety(process.env.APP_ENV ?? "development", [
      process.env.CATALOG_PROVIDER ?? "development",
      process.env.THESIS_PROVIDER ?? "development",
      process.env.JOURNAL_PROVIDER ?? "development"
    ]);
  }
}
