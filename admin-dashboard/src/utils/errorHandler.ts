import { AxiosError } from 'axios';

export interface AppError {
  message: string;
  code?: string;
  statusCode?: number;
  details?: unknown;
}

export class ErrorHandler {
  static handleError(error: unknown): AppError {
    // Handle Axios errors
    if (this.isAxiosError(error)) {
      return this.handleAxiosError(error);
    }

    // Handle standard Error objects
    if (error instanceof Error) {
      return {
        message: error.message,
        code: 'UNKNOWN_ERROR',
      };
    }

    // Handle unknown error types
    return {
      message: 'An unexpected error occurred',
      code: 'UNKNOWN_ERROR',
      details: error,
    };
  }

  private static isAxiosError(error: unknown): error is AxiosError {
    return (error as AxiosError).isAxiosError === true;
  }

  private static handleAxiosError(error: AxiosError): AppError {
    const statusCode = error.response?.status;
    const data = error.response?.data as { message?: string; error?: string };

    let message = 'A network error occurred';
    let code = 'NETWORK_ERROR';

    if (statusCode) {
      switch (statusCode) {
        case 400:
          message = data?.message || 'Invalid request';
          code = 'BAD_REQUEST';
          break;
        case 401:
          message = 'Authentication required';
          code = 'UNAUTHORIZED';
          break;
        case 403:
          message = 'Access denied';
          code = 'FORBIDDEN';
          break;
        case 404:
          message = 'Resource not found';
          code = 'NOT_FOUND';
          break;
        case 500:
          message = 'Server error occurred';
          code = 'SERVER_ERROR';
          break;
        case 503:
          message = 'Service temporarily unavailable';
          code = 'SERVICE_UNAVAILABLE';
          break;
        default:
          message = data?.message || data?.error || `Request failed with status ${statusCode}`;
          code = 'HTTP_ERROR';
      }
    } else if (error.request) {
      message = 'No response from server';
      code = 'NO_RESPONSE';
    } else {
      message = error.message || 'Request setup failed';
      code = 'REQUEST_SETUP_ERROR';
    }

    return {
      message,
      code,
      statusCode,
      details: error.response?.data,
    };
  }

  static getUserFriendlyMessage(error: AppError): string {
    switch (error.code) {
      case 'UNAUTHORIZED':
        return 'Please log in to continue';
      case 'FORBIDDEN':
        return 'You do not have permission to perform this action';
      case 'NOT_FOUND':
        return 'The requested resource was not found';
      case 'SERVER_ERROR':
        return 'A server error occurred. Please try again later';
      case 'SERVICE_UNAVAILABLE':
        return 'The service is temporarily unavailable. Please try again later';
      case 'NO_RESPONSE':
        return 'Unable to connect to the server. Please check your internet connection';
      default:
        return error.message;
    }
  }
}
