export type ApiResponse<T = unknown> = {
  success: boolean;
  statusCode: number;
  message: string;
  data: T | null;
  error?: string;
  timestamp: string;
  path: string;
};

export function isApiResponse(value: unknown): value is ApiResponse {
  if (!value || typeof value !== "object") {
    return false;
  }

  const payload = value as Record<string, unknown>;
  return (
    typeof payload.success === "boolean" &&
    typeof payload.statusCode === "number" &&
    typeof payload.message === "string" &&
    "data" in payload &&
    typeof payload.timestamp === "string" &&
    typeof payload.path === "string"
  );
}

export function createApiResponse<T>(input: {
  success: boolean;
  statusCode: number;
  message: string;
  data?: T | null;
  error?: string;
  path: string;
}): ApiResponse<T> {
  return {
    success: input.success,
    statusCode: input.statusCode,
    message: input.message,
    data: input.data ?? null,
    ...(input.error ? { error: input.error } : {}),
    timestamp: new Date().toISOString(),
    path: input.path,
  };
}
