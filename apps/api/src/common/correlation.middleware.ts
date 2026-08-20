import { randomUUID } from "node:crypto";
import { Injectable, type NestMiddleware } from "@nestjs/common";
import type { NextFunction, Request, Response } from "express";

@Injectable()
export class CorrelationMiddleware implements NestMiddleware {
  use(request: Request, response: Response, next: NextFunction): void {
    const supplied = request.header("x-correlation-id");
    const correlationId =
      supplied && /^[a-zA-Z0-9._-]{8,80}$/.test(supplied) ? supplied : randomUUID();
    response.setHeader("x-correlation-id", correlationId);
    request.headers["x-correlation-id"] = correlationId;
    next();
  }
}
