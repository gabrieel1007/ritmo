import { Elysia } from "elysia";
import { errorHandler } from "./errors/error-handler";

export const sharedModule = new Elysia({ name: "shared" }).use(errorHandler);
