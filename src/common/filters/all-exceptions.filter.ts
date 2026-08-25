import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { Logger } from 'nestjs-pino';
import { Prisma } from '../../../generated/prisma/client';
import type { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: Logger) {}

  catch(exception: unknown, host: ArgumentsHost) {
    // eslint-disable-next-line @typescript-eslint/unbound-method
    const { getRequest, getResponse } = host.switchToHttp();

    const request = getRequest<Request>();
    const response = getResponse<Response>();

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === 'P2025') {
        return response.status(404).json({
          message: 'Not found',
        });
      }

      if (exception.code === 'P2002') {
        return response.status(409).json({
          message: 'Conflict',
        });
      }

      if (exception.code === 'P2003') {
        return response.status(409).json({
          message: 'Foreign key constraint failed',
        });
      }
    }

    if (exception instanceof HttpException) {
      const responseBody = exception.getResponse();
      const status = exception.getStatus();
      return response
        .status(status)
        .json(
          typeof responseBody === 'string'
            ? { message: responseBody }
            : responseBody,
        );
    }

    const error = {
      message: 'Internal server error',
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
    };

    this.logger.error('Unhandled exception', exception, error);

    return response.status(500).json({
      message: 'Internal server error',
    });
  }
}
