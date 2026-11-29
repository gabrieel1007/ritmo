import { describe, expect, it } from "bun:test";
import { ApiError } from "../../src/api/client";
import { getErrorMessage, isSessionError } from "../../src/lib/errors";

describe("getErrorMessage", () => {
  it("should return the message of a known code", () => {
    expect(getErrorMessage("INVALID_CREDENTIALS")).toBe(
      "E-mail ou senha incorretos. Confira e tente de novo.",
    );
  });

  it("should return the network message when there is no connection", () => {
    expect(getErrorMessage("NETWORK_ERROR")).toBe(
      "Sem conexão. Confira a internet e tente de novo.",
    );
  });

  it("should fall back to a generic message for codes without text", () => {
    expect(getErrorMessage("INTERNAL_ERROR")).toBe(
      "Algo deu errado do nosso lado. Tente de novo em instantes.",
    );
  });
});

describe("isSessionError", () => {
  it("should be true for an expired session", () => {
    expect(isSessionError(new ApiError(401, "SESSION_EXPIRED"))).toBe(true);
  });

  it("should be true for a missing session", () => {
    expect(isSessionError(new ApiError(401, "UNAUTHORIZED"))).toBe(true);
  });

  it("should be false for wrong credentials, even with status 401", () => {
    expect(isSessionError(new ApiError(401, "INVALID_CREDENTIALS"))).toBe(false);
  });

  it("should be false for other errors", () => {
    expect(isSessionError(new ApiError(0, "NETWORK_ERROR"))).toBe(false);
    expect(isSessionError(new Error("SESSION_EXPIRED"))).toBe(false);
    expect(isSessionError(undefined)).toBe(false);
  });
});
