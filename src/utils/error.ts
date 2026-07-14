import { ExtensionError } from '../types';

/** Converts an unknown thrown value into an Error without losing an existing cause. */
export function normalizeError(
  error: unknown,
  code = 'UNEXPECTED_ERROR',
): ExtensionError {
  if (error instanceof ExtensionError) {
    return error;
  }

  if (error instanceof Error) {
    return new ExtensionError(code, error.message, { cause: error });
  }

  return new ExtensionError(code, 'An unexpected error occurred.');
}

/** Returns a safe user-facing message for an unknown error. */
export function getErrorMessage(error: unknown): string {
  return normalizeError(error).message;
}
