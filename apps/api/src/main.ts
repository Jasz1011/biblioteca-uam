import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";
import { createLogger } from "@biblioteca-uam/observability";
import { AppModule } from "./app.module.js";

const logger = createLogger("api");
const app = await NestFactory.create(AppModule, { bufferLogs: true });

app.setGlobalPrefix("api/v1");
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "same-site" }
  })
);
app.enableCors({
  origin: (process.env.WEB_ORIGIN ?? "http://localhost:3000").split(","),
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Correlation-Id"],
  credentials: true,
  maxAge: 3600
});
app.useGlobalPipes(
  new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })
);

if (process.env.NODE_ENV !== "production") {
  const swaggerConfig = new DocumentBuilder()
    .setTitle("Biblioteca UAM API")
    .setDescription("API del portal público integrado. Los endpoints restringidos requieren OIDC.")
    .setVersion("1.0")
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("api/docs", app, document, { jsonDocumentUrl: "api/openapi.json" });
}

const port = Number(process.env.API_PORT ?? 4000);
await app.listen(port, "0.0.0.0");
logger.info({ port }, "Biblioteca UAM API listening");
