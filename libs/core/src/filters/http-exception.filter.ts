import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import { Request, Response } from "express";
import { Logger } from "nestjs-pino";
import { createApiResponse } from "../http/api-response";
import { MAX_UPLOAD_FILE_SIZE } from "../interceptors/file.interceptor";

type ExceptionBody = {
  statusCode?: number;
  message?: string | string[];
  error?: string;
};

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: Logger) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const path = request.originalUrl || request.url;

    const { statusCode, message, error, data } = this.normalize(exception);

    if (statusCode >= 500) {
      this.logger.error(
        {
          err: exception,
          path,
          method: request.method,
          message,
        },
        HttpExceptionFilter.name,
      );
    } else {
      this.logger.warn(
        {
          statusCode,
          path,
          method: request.method,
          message,
        },
        HttpExceptionFilter.name,
      );
    }

    response.status(statusCode).json(
      createApiResponse({
        success: false,
        statusCode,
        message,
        error,
        data,
        path,
      }),
    );
  }

  private normalize(exception: unknown): {
    statusCode: number;
    message: string;
    error: string;
    data: { errors: string[] } | null;
  } {
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const payload = exception.getResponse();
      const body: ExceptionBody =
        typeof payload === "string" ? { message: payload } : payload;
      const rawMessage = body.message ?? exception.message;
      const errors = Array.isArray(rawMessage) ? rawMessage : null;

      const message = errors
        ? "Validation failed"
        : statusCode === HttpStatus.PAYLOAD_TOO_LARGE ||
            String(rawMessage) === "File too large"
          ? `File vượt quá ${Math.round(MAX_UPLOAD_FILE_SIZE / (1024 * 1024))} MB`
          : String(rawMessage);

      return {
        statusCode,
        message,
        error: body.error ?? exception.name,
        data: errors ? { errors } : null,
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: "Internal server error",
      error: "Internal Server Error",
      data: null,
    };
  }
}
