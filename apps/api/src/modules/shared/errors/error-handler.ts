import { Elysia } from "elysia";
import type { ErrorResponse } from "../interfaces/responses.interface";
import { AppError } from "./app-error";

export const errorHandler = new Elysia({ name: "shared.error-handler" }).onError(
  { as: "global" },
  ({ code, error, set }): ErrorResponse => {
    if (error instanceof AppError) {
      set.status = error.status;
      return { code: error.code, message: error.message, ...error.details };
    }

    if (code === "VALIDATION") {
      set.status = 422;
      return { code: "VALIDATION_ERROR", message: "Invalid request data" };
    }

    if (code === "NOT_FOUND") {
      set.status = 404;
      return { code: "ROUTE_NOT_FOUND", message: "Route not found" };
    }

    console.error(error);
    set.status = 500;
    return { code: "INTERNAL_ERROR", message: "Something went wrong" };
  },
);
