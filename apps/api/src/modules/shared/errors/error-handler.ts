import { Elysia, type ValidationError } from "elysia";
import type {
  ErrorResponse,
  ValidationErrorField,
} from "../interfaces/responses.interface";
import { AppError } from "./app-error";

const toValidationFields = (error: Readonly<ValidationError>): ValidationErrorField[] =>
  error.all.map((issue) => ({
    path: "path" in issue ? String(issue.path) : "root",
    message: issue.message ?? issue.summary ?? "Invalid value",
  }));

export const errorHandler = new Elysia({ name: "shared.error-handler" }).onError(
  { as: "global" },
  ({ code, error, set }): ErrorResponse => {
    if (error instanceof AppError) {
      set.status = error.status;
      return { code: error.code, message: error.message, ...error.details };
    }

    if (code === "PARSE") {
      set.status = 400;
      return { code: "INVALID_JSON", message: "Request body is not valid JSON" };
    }

    if (code === "VALIDATION") {
      set.status = 422;
      return {
        code: "VALIDATION_ERROR",
        message: "Invalid request data",
        fields: toValidationFields(error),
      };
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
