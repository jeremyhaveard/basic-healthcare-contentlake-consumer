import type { AppError } from '@/types/common';

/**
 * Custom error classes for different error types
 */
export class AppErrorBase extends Error {
  public readonly code: string;
  public readonly timestamp: string;
  public readonly details: Record<string, unknown> | undefined;

  constructor(
    message: string,
    code: string,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.timestamp = new Date().toISOString();
    this.details = details;
  }

  toJSON(): AppError {
    return {
      code: this.code,
      message: this.message,
      ...(this.details !== undefined && { details: this.details }),
      timestamp: this.timestamp,
    };
  }
}

export class ValidationError extends AppErrorBase {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 'VALIDATION_ERROR', details);
  }
}

export class NetworkError extends AppErrorBase {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 'NETWORK_ERROR', details);
  }
}

export class AuthenticationError extends AppErrorBase {
  constructor(
    message: string = 'Authentication failed',
    details?: Record<string, unknown>
  ) {
    super(message, 'AUTHENTICATION_ERROR', details);
  }
}

export class AuthorizationError extends AppErrorBase {
  constructor(
    message: string = 'Access denied',
    details?: Record<string, unknown>
  ) {
    super(message, 'AUTHORIZATION_ERROR', details);
  }
}

export class FileUploadError extends AppErrorBase {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 'FILE_UPLOAD_ERROR', details);
  }
}

export class APIError extends AppErrorBase {
  public readonly status: number | undefined;

  constructor(
    message: string,
    status?: number,
    details?: Record<string, unknown>
  ) {
    super(message, 'API_ERROR', details);
    this.status = status;
  }
}

/**
 * Error handler utility functions
 */
export class ErrorHandler {
  /**
   * Handles and formats errors for display
   */
  static handle(error: unknown): AppError {
    if (error instanceof AppErrorBase) {
      return error.toJSON();
    }

    if (error instanceof Error) {
      return {
        code: 'UNKNOWN_ERROR',
        message: error.message,
        timestamp: new Date().toISOString(),
      };
    }

    return {
      code: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Logs errors (in production, this would send to monitoring service)
   */
  static log(error: unknown, context?: Record<string, unknown>): void {
    const formattedError = this.handle(error);

    const logData = {
      ...formattedError,
      context,
      stack: error instanceof Error ? error.stack : undefined,
    };

    if (process.env.NODE_ENV === 'development') {
      // eslint-disable-next-line no-console
      console.error('Error:', logData);
    } else {
      // In production, send to monitoring service (Sentry, LogRocket, etc.)
      // eslint-disable-next-line no-console
      console.error(JSON.stringify(logData));
    }
  }

  /**
   * Creates user-friendly error messages
   */
  static getUserMessage(error: unknown): string {
    const formattedError = this.handle(error);

    const userMessages: Record<string, string> = {
      VALIDATION_ERROR: 'Please check your input and try again.',
      NETWORK_ERROR:
        'Network error. Please check your connection and try again.',
      AUTHENTICATION_ERROR: 'Please log in to continue.',
      AUTHORIZATION_ERROR: 'You do not have permission to perform this action.',
      FILE_UPLOAD_ERROR: 'File upload failed. Please try again.',
      API_ERROR: 'Service temporarily unavailable. Please try again later.',
      UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
    };

    return userMessages[formattedError.code] ?? formattedError.message;
  }

  /**
   * Determines if error should be retried
   */
  static shouldRetry(error: unknown): boolean {
    if (error instanceof NetworkError) return true;
    if (error instanceof APIError && error.status && error.status >= 500)
      return true;
    return false;
  }
}

/**
 * Async error boundary for handling promises
 */
export function withErrorHandling<
  T extends (...args: never[]) => Promise<unknown>,
>(fn: T, context?: Record<string, unknown>): T {
  return (async (...args: Parameters<T>) => {
    try {
      return await fn(...args);
    } catch (error) {
      ErrorHandler.log(error, context);
      throw ErrorHandler.handle(error);
    }
  }) as T;
}

/**
 * Retry utility with exponential backoff
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: {
    maxAttempts?: number;
    initialDelay?: number;
    maxDelay?: number;
    backoffFactor?: number;
    shouldRetry?: (error: unknown) => boolean;
  } = {}
): Promise<T> {
  const {
    maxAttempts = 3,
    initialDelay = 1000,
    maxDelay = 10000,
    backoffFactor = 2,
    shouldRetry = ErrorHandler.shouldRetry,
  } = options;

  let attempt = 1;
  let delay = initialDelay;

  while (attempt <= maxAttempts) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxAttempts || !shouldRetry(error)) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, delay));
      delay = Math.min(delay * backoffFactor, maxDelay);
      attempt++;
    }
  }

  throw new Error('Max retry attempts exceeded');
}

/**
 * Circuit breaker pattern for handling repeated failures
 */
export class CircuitBreaker<T extends (...args: never[]) => Promise<unknown>> {
  private failureCount = 0;
  private lastFailureTime?: number;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';

  constructor(
    private fn: T,
    private options: {
      failureThreshold?: number;
      resetTimeout?: number;
      monitor?: (state: string) => void;
    } = {}
  ) {}

  async execute(...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> {
    if (this.state === 'OPEN') {
      if (this.shouldAttemptReset()) {
        this.state = 'HALF_OPEN';
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }

    try {
      const result = await this.fn(...args);
      this.onSuccess();
      return result as Awaited<ReturnType<T>>;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private shouldAttemptReset(): boolean {
    const { resetTimeout = 60000 } = this.options;
    return this.lastFailureTime
      ? Date.now() - this.lastFailureTime >= resetTimeout
      : false;
  }

  private onSuccess(): void {
    this.failureCount = 0;
    this.state = 'CLOSED';
    this.options.monitor?.('CLOSED');
  }

  private onFailure(): void {
    const { failureThreshold = 5 } = this.options;
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (this.failureCount >= failureThreshold) {
      this.state = 'OPEN';
      this.options.monitor?.('OPEN');
    }
  }
}
