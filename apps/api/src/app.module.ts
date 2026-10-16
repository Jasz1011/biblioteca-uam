import { MiddlewareConsumer, Module, type NestModule, OnModuleInit } from "@nestjs/common";
import { ThrottlerModule } from "@nestjs/throttler";
import { assertProviderSafety } from "@biblioteca-uam/integrations";
import { DatabaseModule } from "./database.module.js";
import { CorrelationMiddleware } from "./common/correlation.middleware.js";
import { HealthModule } from "./modules/health/health.module.js";
import { PublicContentModule } from "./modules/public-content/public-content.module.js";
import { AdminModule } from "./modules/admin/admin.module.js";
import { AdminOperationsModule } from "./modules/operations/operations.module.js";

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    DatabaseModule,
    HealthModule,
    PublicContentModule,
    AdminModule,
    AdminOperationsModule
  ]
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
