import { NextResponse } from "next/server";

import { logger } from "./logger";

export enum ErrorCode {
  // Authentication errors
  UNAUTHORIZED = "UNAUTHORIZED",
  FORBIDDEN = "FORBIDDEN",
  INVALID_SESSION = "INVALID_SESSION",

  // Validation errors
  VALIDATION_ERROR = "VALIDATION_ERROR",
  INVALID_INPUT = "INVALID_INPUT",
  MISSING_REQUIRED_FIELD = "MISSING_REQUIRED_FIELD",

  // Resource errors
  NOT_FOUND = "NOT_FOUND",
  ALREADY_EXISTS = "ALREADY_EXISTS",
  LIMIT_EXCEEDED = "LIMIT_EXCEEDED",

  // External service errors
  EXTERNAL_API_ERROR = "EXTERNAL_API_ERROR",
  NETWORK_ERROR = "NETWORK_ERROR",
  FETCH_FAILED = "FETCH_FAILED",

  // Database errors
  DATABASE_ERROR = "DATABASE_ERROR",
  QUERY_FAILED = "QUERY_FAILED",

  // System errors
  INTERNAL_ERROR = "INTERNAL_ERROR",
  CONFIGURATION_ERROR = "CONFIGURATION_ERROR",
  RATE_LIMIT_EXCEEDED = "RATE_LIMIT_EXCEEDED",
}

export interface ApiError {
  code: ErrorCode;
  message: string;
  details?: Record<string, unknown>;
  userMessage: string;
}

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly details?: Record<string, unknown>;
  public readonly userMessage: string;
  public readonly isOperational: boolean;

  constructor(
    code: ErrorCode,
    message: string,
    userMessage?: string,
    details?: Record<string, unknown>,
    isOperational: boolean = true,
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.details = details;
    this.userMessage = userMessage || this.getDefaultUserMessage(code);
    this.isOperational = isOperational;

    Error.captureStackTrace(this, AppError);
  }

  private getDefaultUserMessage(code: ErrorCode): string {
    switch (code) {
      case ErrorCode.UNAUTHORIZED:
        return "You need to be logged in to access this resource.";
      case ErrorCode.FORBIDDEN:
        return "You don't have permission to access this resource.";
      case ErrorCode.NOT_FOUND:
        return "The requested resource was not found.";
      case ErrorCode.ALREADY_EXISTS:
        return "This resource already exists.";
      case ErrorCode.LIMIT_EXCEEDED:
        return "You have reached the maximum limit for this action.";
      case ErrorCode.VALIDATION_ERROR:
      case ErrorCode.INVALID_INPUT:
      case ErrorCode.MISSING_REQUIRED_FIELD:
        return "Please check your input and try again.";
      case ErrorCode.EXTERNAL_API_ERROR:
        return "An external service is temporarily unavailable. Please try again later.";
      case ErrorCode.NETWORK_ERROR:
      case ErrorCode.FETCH_FAILED:
        return "Network connection failed. Please check your internet connection.";
      case ErrorCode.DATABASE_ERROR:
      case ErrorCode.QUERY_FAILED:
        return "A database error occurred. Please try again later.";
      case ErrorCode.RATE_LIMIT_EXCEEDED:
        return "Too many requests. Please wait a moment and try again.";
      default:
        return "An unexpected error occurred. Please try again.";
    }
  }

  toApiError(): ApiError {
    return {
      code: this.code,
      message: this.message,
      details: this.details,
      userMessage: this.userMessage,
    };
  }
}

export function createErrorResponse(
  error: ApiError,
  status: number = 500,
): NextResponse {
  logger.error(
    "API Error",
    { code: error.code, status, details: error.details },
    new Error(error.message),
  );

  return NextResponse.json(
    {
      success: false,
      error: {
        code: error.code,
        message: error.userMessage,
        ...(process.env.NODE_ENV === "development" && {
          details: error.details,
          debugMessage: error.message,
        }),
      },
    },
    { status },
  );
}

export function createSuccessResponse<T>(
  data: T,
  message?: string,
): NextResponse {
  return NextResponse.json({
    success: true,
    data,
    ...(message && { message }),
  });
}

export function handleApiError(error: unknown, context?: string): NextResponse {
  // If it's our custom AppError, handle it appropriately
  if (error instanceof AppError) {
    const statusCode = getStatusCodeForError(error.code);
    return createErrorResponse(error.toApiError(), statusCode);
  }

  // Handle Zod validation errors
  if (error && typeof error === "object" && "errors" in error) {
    const validationError = new AppError(
      ErrorCode.VALIDATION_ERROR,
      "Validation failed",
      "Please check your input and try again.",
      { validationErrors: error },
    );
    return createErrorResponse(validationError.toApiError(), 400);
  }

  // Handle generic errors
  const errorMessage =
    error instanceof Error ? error.message : "Unknown error occurred";
  logger.error(
    "Unhandled API error",
    { context, error: errorMessage },
    error instanceof Error ? error : new Error(errorMessage),
  );

  const appError = new AppError(
    ErrorCode.INTERNAL_ERROR,
    errorMessage,
    "An unexpected error occurred. Please try again.",
    context ? { context } : undefined,
  );

  return createErrorResponse(appError.toApiError(), 500);
}

function getStatusCodeForError(code: ErrorCode): number {
  switch (code) {
    case ErrorCode.UNAUTHORIZED:
    case ErrorCode.INVALID_SESSION:
      return 401;
    case ErrorCode.FORBIDDEN:
      return 403;
    case ErrorCode.NOT_FOUND:
      return 404;
    case ErrorCode.ALREADY_EXISTS:
      return 409;
    case ErrorCode.VALIDATION_ERROR:
    case ErrorCode.INVALID_INPUT:
    case ErrorCode.MISSING_REQUIRED_FIELD:
      return 400;
    case ErrorCode.LIMIT_EXCEEDED:
    case ErrorCode.RATE_LIMIT_EXCEEDED:
      return 429;
    case ErrorCode.EXTERNAL_API_ERROR:
    case ErrorCode.NETWORK_ERROR:
    case ErrorCode.FETCH_FAILED:
      return 502;
    case ErrorCode.DATABASE_ERROR:
    case ErrorCode.QUERY_FAILED:
      return 500;
    default:
      return 500;
  }
}

// Helper functions for common error scenarios
export const createValidationError = (
  field: string,
  message: string,
): AppError =>
  new AppError(
    ErrorCode.VALIDATION_ERROR,
    `Validation failed for ${field}`,
    message,
    { field },
  );

export const createNotFoundError = (resource: string): AppError =>
  new AppError(
    ErrorCode.NOT_FOUND,
    `${resource} not found`,
    `The requested ${resource} was not found.`,
  );

export const createUnauthorizedError = (): AppError =>
  new AppError(ErrorCode.UNAUTHORIZED, "Unauthorized access");

export const createLimitExceededError = (
  limit: number,
  resource: string,
): AppError =>
  new AppError(
    ErrorCode.LIMIT_EXCEEDED,
    `Limit exceeded for ${resource}`,
    `You can only have ${limit} ${resource}.`,
  );

export const createExternalApiError = (
  service: string,
  details?: Record<string, unknown>,
): AppError =>
  new AppError(
    ErrorCode.EXTERNAL_API_ERROR,
    `${service} API error`,
    `The ${service} service is temporarily unavailable.`,
    details,
  );
