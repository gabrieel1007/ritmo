import { describe, expect, it } from "bun:test";
import { app } from "../../../src/app";
import { MAX_BODY_BYTES } from "../../../src/modules/shared/http/body-guard";
import { useTestDatabase } from "../../setup/test-database";

const signInBody = JSON.stringify({ email: "mariana@ritmo.dev", password: "12345678" });

const send = (path: string, init: RequestInit) =>
  app.handle(new Request(`http://localhost${path}`, init));

describe("HTTP guards", () => {
  useTestDatabase();

  it("should reject a form body with 415", async () => {
    const response = await send("/api/auth/sign-in", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: "email=mariana%40ritmo.dev&password=12345678",
    });

    expect(response.status).toBe(415);
    expect(await response.json()).toMatchObject({ code: "UNSUPPORTED_MEDIA_TYPE" });
  });

  it("should reject a body without a content type with 415", async () => {
    const response = await send("/api/auth/sign-in", { method: "POST", body: signInBody });

    expect(response.status).toBe(415);
  });

  it("should accept a JSON body with a charset", async () => {
    const response = await send("/api/auth/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: signInBody,
    });

    expect(response.status).toBe(401);
  });

  it("should accept a POST without a body", async () => {
    const response = await send("/api/auth/sign-out", { method: "POST" });

    expect(response.status).toBe(401);
  });

  it("should reject a body larger than the limit with 413", async () => {
    const body = JSON.stringify({ email: "a".repeat(MAX_BODY_BYTES), password: "12345678" });

    const response = await send("/api/auth/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json", "content-length": String(body.length) },
      body,
    });

    expect(response.status).toBe(413);
    expect(await response.json()).toMatchObject({ code: "PAYLOAD_TOO_LARGE" });
  });

  it("should reject a body without a declared size larger than the limit with 413", async () => {
    const body = JSON.stringify({ email: "a".repeat(MAX_BODY_BYTES), password: "12345678" });
    const stream = new Blob([body]).stream();

    const response = await send("/api/auth/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: stream,
    });

    expect(response.status).toBe(413);
  });

  it("should still answer malformed JSON with 400 INVALID_JSON", async () => {
    const response = await send("/api/auth/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: '{"email":',
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ code: "INVALID_JSON" });
  });
});

describe("GET /health", () => {
  useTestDatabase();

  it("should answer ok when the database responds", async () => {
    const response = await send("/health", { method: "GET" });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok" });
  });
});
