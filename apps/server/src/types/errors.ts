// T011: Error response types

export class ValidationError extends Error {
  constructor(
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends Error {
  constructor(
    message: string,
    public resource?: string
  ) {
    super(message);
    this.name = "NotFoundError";
  }
}

export class TooManyRequestsError extends Error {
  constructor(
    message: string,
    public retryAfter?: number
  ) {
    super(message);
    this.name = "TooManyRequestsError";
  }
}

export type ErrorResponse = {
  error: string;
  message: string;
  details?: unknown;
};

export function formatErrorResponse(
  error: Error | unknown,
  includeDetails = true
): ErrorResponse {
  if (error instanceof ValidationError) {
    return {
      error: "VALIDATION_ERROR",
      message: error.message,
      ...(includeDetails && error.details ? { details: error.details } : {}),
    };
  }

  if (error instanceof NotFoundError) {
    return {
      error: "NOT_FOUND",
      message: error.message,
    };
  }

  if (error instanceof TooManyRequestsError) {
    return {
      error: "TOO_MANY_REQUESTS",
      message: error.message,
    };
  }

  return {
    error: "INTERNAL_SERVER_ERROR",
    message:
      error instanceof Error
        ? error.message
        : "An internal server error occurred",
  };
}
