import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import * as Sentry from "@sentry/node";
import type { Request, Response } from "express";
import { Logger } from "nestjs-pino";

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: Logger) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    const isHttp = exception instanceof HttpException;
    const status = isHttp
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const payload = isHttp
      ? exception.getResponse()
      : { statusCode: status, message: "Internal server error" };

    const body =
      typeof payload === "string"
        ? { statusCode: status, message: payload }
        : payload;

    if (status >= 500) {
      this.logger.error(
        {
          path: req.url,
          method: req.method,
          err: exception instanceof Error ? exception.message : String(exception),
          stack: exception instanceof Error ? exception.stack : undefined,
        },
        "unhandled exception",
      );
      if (process.env.SENTRY_DSN) {
        Sentry.captureException(exception);
      }
    } else if (status >= 400) {
      this.logger.warn(
        { path: req.url, method: req.method, status },
        "client error",
      );
    }

    res.status(status).json(body);
  }
}
