import { describe, expect, it } from "bun:test";
import { ApiError, apiRequest } from "../../src/api/client";
import { jsonResponse, mockFetch, restoreFetchAfterEach } from "../setup/fetch-mock";

const catchError = async (request: Promise<unknown>) => {
  try {
    await request;
  } catch (error) {
    return error;
  }
  throw new Error("Expected the request to fail");
};

describe("apiRequest", () => {
  restoreFetchAfterEach();

  it("should call the API base URL with the session cookie and the timezone", async () => {
    const fetchMock = mockFetch(async () => jsonResponse({ status: "ok" }));

    await apiRequest("/week");

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    const headers = new Headers(init?.headers);
    expect(url).toBe("/api/week");
    expect(init?.method).toBe("GET");
    expect(init?.credentials).toBe("include");
    expect(headers.get("X-Timezone")).toBe("America/Sao_Paulo");
    expect(headers.get("Content-Type")).toBeNull();
  });

  it("should send the body as JSON", async () => {
    const fetchMock = mockFetch(async () => jsonResponse({ goal: {} }, 201));

    await apiRequest("/goals", { method: "POST", body: { title: "Meditar", weeklyFrequency: 5 } });

    const [, init] = fetchMock.mock.calls[0] ?? [];
    expect(new Headers(init?.headers).get("Content-Type")).toBe("application/json");
    expect(init?.body).toBe(JSON.stringify({ title: "Meditar", weeklyFrequency: 5 }));
  });

  it("should return the parsed body on success", async () => {
    mockFetch(async () => jsonResponse({ user: { name: "Steve" } }));

    await expect(apiRequest("/me")).resolves.toEqual({ user: { name: "Steve" } });
  });

  it("should return null for a response without body", async () => {
    mockFetch(async () => new Response(null, { status: 204 }));

    await expect(apiRequest("/auth/sign-out", { method: "POST" })).resolves.toBeNull();
  });

  it("should turn a network failure into NETWORK_ERROR", async () => {
    mockFetch(async () => {
      throw new TypeError("Failed to fetch");
    });

    const error = await catchError(apiRequest("/week"));

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 0, code: "NETWORK_ERROR" });
  });

  it("should turn a contract error into an ApiError with fields and details", async () => {
    mockFetch(async () =>
      jsonResponse(
        {
          code: "VALIDATION_ERROR",
          message: "Invalid request data",
          fields: [{ path: "email", message: "Digite um e-mail válido, como nome@email.com" }],
          retryAt: "2026-11-26T12:00:00.000Z",
        },
        422,
      ),
    );

    const error = await catchError(apiRequest("/auth/sign-up", { method: "POST", body: {} }));

    expect(error).toMatchObject({
      status: 422,
      code: "VALIDATION_ERROR",
      fields: [{ path: "email", message: "Digite um e-mail válido, como nome@email.com" }],
      details: { retryAt: "2026-11-26T12:00:00.000Z" },
    });
  });

  it("should turn a body that is not JSON into INTERNAL_ERROR", async () => {
    mockFetch(async () => new Response("<html>Bad gateway</html>", { status: 502 }));

    const error = await catchError(apiRequest("/week"));

    expect(error).toMatchObject({ status: 502, code: "INTERNAL_ERROR" });
  });

  it("should turn an error outside the contract into INTERNAL_ERROR", async () => {
    mockFetch(async () => jsonResponse({ error: "unknown" }, 500));

    const error = await catchError(apiRequest("/week"));

    expect(error).toMatchObject({ status: 500, code: "INTERNAL_ERROR" });
  });
});
