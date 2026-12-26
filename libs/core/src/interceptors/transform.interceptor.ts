import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  StreamableFile,
} from "@nestjs/common";
import { Request, Response } from "express";
import { Observable, map } from "rxjs";
import {
  ApiResponse,
  createApiResponse,
  isApiResponse,
} from "../http/api-response";

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T> | StreamableFile | T
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T> | StreamableFile | T> {
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    return next.handle().pipe(
      map((data) => {
        if (data instanceof StreamableFile || isApiResponse(data)) {
          return data;
        }

        return createApiResponse({
          success: true,
          statusCode: response.statusCode,
          message: "Success",
          data: data ?? null,
          path: request.originalUrl || request.url,
        });
      }),
    );
  }
}
