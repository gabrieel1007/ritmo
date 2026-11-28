import { Elysia } from "elysia";
import { env } from "../../../env";

const SKIPPED_PATHS = new Set(["/health"]);

const startTimes = new WeakMap<Request, number>();

const pathOf = (request: Request) => new URL(request.url).pathname;

export const requestLogger = new Elysia({ name: "shared.request-logger" })
  .onRequest(({ request }) => {
    startTimes.set(request, performance.now());
  })
  .onAfterResponse({ as: "global" }, ({ request, set }) => {
    const startedAt = startTimes.get(request);
    const path = pathOf(request);

    if (startedAt === undefined || env.NODE_ENV === "test" || SKIPPED_PATHS.has(path)) return;

    console.info(
      JSON.stringify({
        type: "request",
        method: request.method,
        path,
        status: typeof set.status === "number" ? set.status : 200,
        durationMs: Math.round(performance.now() - startedAt),
      }),
    );
  });
