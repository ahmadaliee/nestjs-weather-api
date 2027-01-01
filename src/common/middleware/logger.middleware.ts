import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger(LoggerMiddleware.name);

  use(req: Request, _res: Response, next: NextFunction) {
    const timestamp = new Date().toISOString();
    this.logger.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
    next();
  }
}
