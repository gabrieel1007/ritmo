export const ERROR_CODES = [
  "VALIDATION_ERROR",
  "INVALID_JSON",
  "UNSUPPORTED_MEDIA_TYPE",
  "PAYLOAD_TOO_LARGE",
  "ROUTE_NOT_FOUND",
  "INTERNAL_ERROR",
  "UNAUTHORIZED",
  "SESSION_EXPIRED",
  "EMAIL_TAKEN",
  "INVALID_CREDENTIALS",
  "GOOGLE_ONLY_ACCOUNT",
  "GOOGLE_SIGN_IN_FAILED",
  "TOO_MANY_ATTEMPTS",
  "RESEND_COOLDOWN",
  "EMAIL_DELIVERY_FAILED",
  "RESET_TOKEN_EXPIRED",
  "USER_NOT_FOUND",
  "GOAL_NOT_FOUND",
  "GOAL_TITLE_TAKEN",
  "GOAL_ALREADY_COMPLETED",
  "ALREADY_DONE_TODAY",
  "COMPLETION_NOT_FOUND",
  "COMPLETION_NOT_IN_CURRENT_WEEK",
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export interface ErrorResponse {
  code: ErrorCode;
  message: string;
  [detail: string]: unknown;
}

export interface ValidationErrorField {
  path: string;
  message: string;
}

export interface ValidationErrorResponse extends ErrorResponse {
  code: "VALIDATION_ERROR";
  fields: ValidationErrorField[];
}

export const isErrorResponse = (value: unknown): value is ErrorResponse =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as { code?: unknown }).code === "string" &&
  ERROR_CODES.includes((value as { code: ErrorCode }).code);
