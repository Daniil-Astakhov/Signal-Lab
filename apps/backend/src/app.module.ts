import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { LoggerModule } from "nestjs-pino";

import { HealthModule } from "./health/health.module";
import { MetricsModule } from "./observability/metrics.module";
import { PrismaModule } from "./prisma/prisma.module";
import { ScenariosModule } from "./scenarios/scenarios.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL || "info",
        formatters: {
          level: (label) => ({ level: label }),
        },
        messageKey: "message",
        timestamp: () => `,"timestamp":"${new Date().toISOString()}"`,
        base: { app: "signal-lab", component: "backend" },
        // Loki/Promtail expects JSON on stdout. Enable pretty logs only when
        // explicitly requested for a local non-observability session.
        transport:
          process.env.PRETTY_LOGS === "true"
            ? {
                target: "pino-pretty",
                options: {
                  colorize: true,
                  singleLine: true,
                  translateTime: "SYS:HH:MM:ss.l",
                },
              }
            : undefined,
        customLogLevel: (_req, res, err) => {
          if (err || res.statusCode >= 500) return "error";
          if (res.statusCode >= 400) return "warn";
          return "info";
        },
      },
    }),
    PrismaModule,
    MetricsModule,
    HealthModule,
    ScenariosModule,
  ],
})
export class AppModule {}
