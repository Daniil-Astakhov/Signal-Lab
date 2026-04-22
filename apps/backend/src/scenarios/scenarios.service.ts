import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import * as Sentry from "@sentry/node";
import { Logger } from "nestjs-pino";

import { MetricsService } from "../observability/metrics.service";
import { PrismaService } from "../prisma/prisma.service";

import { RunScenarioDto } from "./dto/run-scenario.dto";
import { ScenarioStatus, ScenarioType } from "./scenario-type";

class TeapotException extends HttpException {
  constructor(body: unknown) {
    super(body as Record<string, unknown>, HttpStatus.I_AM_A_TEAPOT);
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

@Injectable()
export class ScenariosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly metrics: MetricsService,
    private readonly logger: Logger,
  ) {}

  async list(limit: number) {
    return this.prisma.scenarioRun.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  async run(dto: RunScenarioDto) {
    const started = Date.now();
    const type = dto.type;
    const logCtx = { scenarioType: type, scenarioName: dto.name };

    try {
      const result = await this.execute(type);
      const duration = Math.max(Date.now() - started, 1);

      const saved = await this.prisma.scenarioRun.create({
        data: {
          type,
          name: dto.name ?? null,
          status: "completed",
          duration,
          metadata: (result.metadata as Prisma.InputJsonValue | undefined) ?? undefined,
        },
      });

      this.observe(type, "completed", duration);
      this.logger.log(
        { ...logCtx, scenarioId: saved.id, duration, status: "completed" },
        "scenario completed",
      );

      if (result.http) {
        // teapot - throw after persisting, so the row lands in DB
        throw new TeapotException({
          statusCode: HttpStatus.I_AM_A_TEAPOT,
          signal: 42,
          message: "I'm a teapot",
          runId: saved.id,
        });
      }

      return saved;
    } catch (err) {
      if (err instanceof TeapotException) {
        throw err;
      }

      const duration = Math.max(Date.now() - started, 1);
      const errorMessage = err instanceof Error ? err.message : String(err);

      const saved = await this.prisma.scenarioRun
        .create({
          data: {
            type,
            name: dto.name ?? null,
            status: "failed",
            duration,
            error: errorMessage,
          },
        })
        .catch(() => null);

      this.observe(type, "failed", duration);

      if (err instanceof BadRequestException) {
        this.logger.warn(
          { ...logCtx, scenarioId: saved?.id, duration, status: "failed", error: errorMessage },
          "scenario rejected (validation)",
        );
        if (process.env.SENTRY_DSN) {
          Sentry.addBreadcrumb({
            category: "scenario",
            level: "warning",
            message: `validation_error: ${errorMessage}`,
            data: { scenarioId: saved?.id, type },
          });
        }
      } else {
        this.logger.error(
          { ...logCtx, scenarioId: saved?.id, duration, status: "failed", error: errorMessage },
          "scenario failed",
        );
        if (process.env.SENTRY_DSN) {
          Sentry.captureException(err, {
            tags: { scenarioType: type },
            extra: { scenarioId: saved?.id, duration },
          });
        }
      }

      throw err;
    }
  }

  private observe(type: ScenarioType, status: ScenarioStatus, durationMs: number) {
    this.metrics.observeScenario(type, status, durationMs);
  }

  private async execute(
    type: ScenarioType,
  ): Promise<{ metadata?: Record<string, unknown>; http?: number }> {
    switch (type) {
      case "success":
        return {};

      case "slow_request": {
        const delay = 2000 + Math.floor(Math.random() * 3000);
        await sleep(delay);
        return { metadata: { slowMs: delay } };
      }

      case "validation_error":
        throw new BadRequestException({
          statusCode: 400,
          message: "Payload rejected by business rules (synthetic).",
          error: "Bad Request",
        });

      case "system_error":
        throw new InternalServerErrorException(
          "Simulated unhandled failure in scenario pipeline",
        );

      case "teapot":
        // Easter egg — flagged with easter metadata, HTTP 418 thrown by caller.
        return { metadata: { easter: true, signal: 42 }, http: 418 };

      default: {
        const exhaustive: never = type;
        throw new Error(`Unknown scenario type: ${exhaustive as string}`);
      }
    }
  }
}
