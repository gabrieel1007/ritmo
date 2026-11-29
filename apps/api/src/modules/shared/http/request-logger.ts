import { Elysia } from "elysia";
import { env } from "../../../env";

const SKIPPED_PATHS = new Set(["/health"]);

const startTimes = new WeakMap<Request, number>();

const pathOf = (request: Request) => new URL(request.url).pathname;

const isSuccess = (status: number) => status >= 200 && status <= 299;

export const requestLogger = new Elysia({ name: "shared.request-logger" })
  .onRequest(({ request }) => {
    startTimes.set(request, performance.now());
  })
  .onAfterResponse({ as: "global" }, ({ request, set }) => {
    const startedAt = startTimes.get(request);
    const path = pathOf(request);

    const status = typeof set.status === "number" ? set.status : 200;

    if (startedAt === undefined || env.NODE_ENV === "test" || SKIPPED_PATHS.has(path)) return;
    if (isSuccess(status)) return;

    console.info(
      JSON.stringify({
        type: "request",
        method: request.method,
        path,
        status,
        durationMs: Math.round(performance.now() - startedAt),
      }),
    );
  });
