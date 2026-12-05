import { MiddlewareConsumer, Module, type NestModule } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { DatabaseModule } from "./database.module.js";
import { CorrelationMiddleware } from "./common/correlation.middleware.js";
import { AccessModule } from "./modules/access/access.module.js";
import { AssistantModule } from "./modules/assistant/assistant.module.js";
import { EditorialModule } from "./modules/editorial/editorial.module.js";
import { HealthModule } from "./modules/health/health.module.js";
import { PublicContentModule } from "./modules/public-content/public-content.module.js";

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    DatabaseModule,
    HealthModule,
    PublicContentModule,
    AccessModule,
    AssistantModule,
    EditorialModule
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }]
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(CorrelationMiddleware).forRoutes("{*splat}");
  }
}
