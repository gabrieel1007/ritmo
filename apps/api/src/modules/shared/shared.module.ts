import { Elysia } from "elysia";
import { errorHandler } from "./errors/error-handler";
import { bodyGuard } from "./http/body-guard";
import { requestLogger } from "./http/request-logger";

export const sharedModule = new Elysia({ name: "shared" })
  .use(requestLogger)
  .use(errorHandler)
  .use(bodyGuard);
