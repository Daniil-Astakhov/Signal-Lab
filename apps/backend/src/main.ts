import "reflect-metadata";

import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { Logger } from "nestjs-pino";

import * as Sentry from "@sentry/node";

import { AppModule } from "./app.module";
import { AllExceptionsFilter } from "./common/all-exceptions.filter";
import { HttpMetricsInterceptor } from "./observability/http-metrics.interceptor";

async function bootstrap() {
  const dsn = process.env.SENTRY_DSN;
  if (dsn) {
    Sentry.init({
      dsn,
      environment: process.env.SENTRY_ENVIRONMENT || "local",
      tracesSampleRate: 0.1,
    });
  }

  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
    cors: true,
  });
  app.useLogger(app.get(Logger));
  app.setGlobalPrefix("api", { exclude: ["metrics"] });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter(app.get(Logger)));
  app.useGlobalInterceptors(app.get(HttpMetricsInterceptor));

  const config = new DocumentBuilder()
    .setTitle("Signal Lab API")
    .setDescription("Observability playground API")
    .setVersion("0.1.0")
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api/docs", app, document);

  const port = Number(process.env.BACKEND_PORT || 3001);
  await app.listen(port, "0.0.0.0");
  app.get(Logger).log(`backend listening on :${port}`, "Bootstrap");
}

bootstrap().catch((err) => {
  const message =
    err instanceof Error ? `${err.message}\n${err.stack ?? ""}` : String(err);
  process.stderr.write(`Fatal bootstrap error\n${message}\n`);
  process.exit(1);
});
