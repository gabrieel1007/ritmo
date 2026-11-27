export type ErrorCode =
  | "VALIDATION_ERROR"
  | "ROUTE_NOT_FOUND"
  | "INTERNAL_ERROR"
  | "UNAUTHORIZED"
  | "SESSION_EXPIRED"
  | "EMAIL_TAKEN"
  | "INVALID_CREDENTIALS"
  | "GOOGLE_ONLY_ACCOUNT"
  | "TOO_MANY_ATTEMPTS"
  | "RESEND_COOLDOWN"
  | "RESET_TOKEN_EXPIRED"
  | "USER_NOT_FOUND"
  | "GOAL_NOT_FOUND"
  | "GOAL_TITLE_TAKEN"
  | "GOAL_ALREADY_COMPLETED"
  | "ALREADY_DONE_TODAY"
  | "COMPLETION_NOT_FOUND"
  | "COMPLETION_NOT_IN_CURRENT_WEEK";

export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    readonly status: number,
    message: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(message);
  }
}
