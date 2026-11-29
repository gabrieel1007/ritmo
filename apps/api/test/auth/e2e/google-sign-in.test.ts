import { describe, expect, it, spyOn } from "bun:test";
import { app } from "../../../src/app";
import { GOOGLE_NOT_CONFIGURED_LOG } from "../../../src/modules/auth/handlers/start-google-sign-in.handler";
import {
  encodeGoogleFlow,
  GOOGLE_FLOW_COOKIE,
} from "../../../src/modules/auth/helpers/google-flow-cookie";
import { useTestDatabase } from "../../setup/test-database";

const get = (path: string, cookie?: string) =>
  app.handle(new Request(`http://localhost${path}`, { headers: cookie ? { cookie } : undefined }));

const flowCookie = `${GOOGLE_FLOW_COOKIE}=${encodeGoogleFlow({
  state: "expected-state",
  codeVerifier: "verifier",
  nonce: "nonce",
})}`;

describe("GET /api/auth/google", () => {
  useTestDatabase();

  it("should send the user back with google_failed when Google is not configured", async () => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});

    const response = await get("/api/auth/google");

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toEndWith("/entrar?error=google_failed");
    expect(warn).toHaveBeenCalledWith(GOOGLE_NOT_CONFIGURED_LOG);
    warn.mockRestore();
  });
});

describe("GET /api/auth/google/callback", () => {
  useTestDatabase();

  it("should treat access_denied as a cancellation", async () => {
    const response = await get("/api/auth/google/callback?error=access_denied", flowCookie);

    expect(response.headers.get("location")).toEndWith("/entrar?error=google_cancelled");
  });

  it("should fail when the state does not match the cookie", async () => {
    const error = spyOn(console, "error").mockImplementation(() => {});

    const response = await get("/api/auth/google/callback?code=abc&state=other", flowCookie);

    expect(response.headers.get("location")).toEndWith("/entrar?error=google_failed");
    expect(response.headers.get("set-cookie")).not.toContain("ritmo_session=");
    expect(error).toHaveBeenCalledWith("[google] sign-in failed", expect.anything());
    error.mockRestore();
  });

  it("should fail when the flow cookie is missing", async () => {
    const response = await get("/api/auth/google/callback?code=abc&state=expected-state");

    expect(response.headers.get("location")).toEndWith("/entrar?error=google_failed");
  });

  it("should clear the flow cookie on the way back", async () => {
    const response = await get("/api/auth/google/callback?error=access_denied", flowCookie);

    expect(response.headers.get("set-cookie")).toContain(`${GOOGLE_FLOW_COOKIE}=`);
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });
});
