import { type ErrorCode, isErrorResponse, type ValidationErrorField } from "@ritmo/schemas";
import { env } from "../env";

export const NETWORK_ERROR = "NETWORK_ERROR";

export type ClientErrorCode = ErrorCode | typeof NETWORK_ERROR;

export const apiBaseUrl = env.VITE_API_URL;

export class ApiError extends Error {
  readonly status: number;
  readonly code: ClientErrorCode;
  readonly fields: ValidationErrorField[];
  readonly details: Record<string, unknown>;

  constructor(
    status: number,
    code: ClientErrorCode,
    fields: ValidationErrorField[] = [],
    details: Record<string, unknown> = {},
  ) {
    super(code);
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.details = details;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
};

const browserTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

const INVALID_BODY = Symbol("invalid-body");

const readBody = async (response: Response) => {
  const text = await response.text().catch(() => {
    throw new ApiError(0, NETWORK_ERROR);
  });
  if (!text) return null;

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return INVALID_BODY;
  }
};

const sendRequest = (path: string, { method = "GET", body }: RequestOptions) => {
  const headers = new Headers({ "X-Timezone": browserTimezone() });
  if (body !== undefined) headers.set("Content-Type", "application/json");

  return fetch(`${apiBaseUrl}${path}`, {
    method,
    headers,
    credentials: "include",
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new ApiError(0, NETWORK_ERROR);
  });
};

const collectDetails = (body: Record<string, unknown>) => {
  const details: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body)) {
    if (key !== "code" && key !== "message" && key !== "fields") details[key] = value;
  }
  return details;
};

export const apiRequest = async <TResponse>(
  path: string,
  options: RequestOptions = {},
): Promise<TResponse> => {
  const response = await sendRequest(path, options);
  const body = await readBody(response);

  if (body === INVALID_BODY) throw new ApiError(response.status, "INTERNAL_ERROR");
  if (response.ok) return body as TResponse;

  if (isErrorResponse(body)) {
    const fields = Array.isArray(body.fields) ? (body.fields as ValidationErrorField[]) : [];
    throw new ApiError(response.status, body.code, fields, collectDetails(body));
  }

  throw new ApiError(response.status, "INTERNAL_ERROR");
};
