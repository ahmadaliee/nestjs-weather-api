import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export interface RequestClientMeta {
  method: string;
  path: string;
  ip: string;
  userAgent: string;
  requestedAt: string;
}

/**
 * Custom parameter decorator that extracts normalized client/request metadata
 * from NestJS's ExecutionContext without polluting controllers with raw Express objects.
 */
export const ClientMeta = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): RequestClientMeta => {
    const request = ctx.switchToHttp().getRequest<Request>();
    return {
      method: request.method,
      path: request.originalUrl,
      ip: request.ip ?? 'unknown',
      userAgent: request.headers['user-agent'] ?? 'unknown',
      requestedAt: new Date().toISOString(),
    };
  },
);
