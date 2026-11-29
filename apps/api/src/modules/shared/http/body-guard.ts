import { Elysia } from "elysia";
import { AppError } from "../errors/app-error";

export const MAX_BODY_BYTES = 100 * 1024;

const METHODS_WITH_BODY = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const declaredLength = (request: Request) => {
  const header = request.headers.get("content-length");
  return header === null ? undefined : Number(header);
};

const hasBody = (request: Request) => {
  const length = declaredLength(request);
  return length === undefined ? request.body !== null : length > 0;
};

const tooLarge = () =>
  new AppError("PAYLOAD_TOO_LARGE", 413, "Request body is too large", {
    maxBytes: MAX_BODY_BYTES,
  });

class RejectedBody {
  constructor(readonly error: AppError) {}
}

const readLimitedText = async (request: Request) => {
  const reader = request.body?.getReader();
  if (!reader) return "";

  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      throw tooLarge();
    }
    chunks.push(value);
  }

  return Buffer.concat(chunks).toString("utf8");
};

const parseJson = (text: string) => {
  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    throw new AppError("INVALID_JSON", 400, "Request body is not valid JSON");
  }
};

const isJson = (request: Request) =>
  (request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json");

export const bodyGuard = new Elysia({ name: "shared.body-guard" })
  .onRequest(({ request }) => {
    if (!METHODS_WITH_BODY.has(request.method)) return;

    if ((declaredLength(request) ?? 0) > MAX_BODY_BYTES) throw tooLarge();

    if (hasBody(request) && !isJson(request)) {
      throw new AppError("UNSUPPORTED_MEDIA_TYPE", 415, "Request body must be JSON");
    }
  })
  .onParse({ as: "global" }, async ({ request }) => {
    if (!isJson(request)) return;

    try {
      return parseJson(await readLimitedText(request));
    } catch (error) {
      if (error instanceof AppError) return new RejectedBody(error);
      throw error;
    }
  })
  .onTransform({ as: "global" }, ({ body }) => {
    if (body instanceof RejectedBody) throw body.error;
  });
