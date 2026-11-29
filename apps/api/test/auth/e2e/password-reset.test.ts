import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { spyOnMailer } from "../../setup/mailer-spy";
import { TestClient } from "../../setup/test-client";
import { useTestDatabase } from "../../setup/test-database";

describe("Password reset", () => {
  useTestDatabase();

  let mailer: ReturnType<typeof spyOnMailer>;
  let email: string;

  beforeEach(async () => {
    mailer = spyOnMailer();
    email = `reset-${Bun.randomUUIDv7()}@ritmo.dev`;
    await new TestClient().post("/api/auth/sign-up", {
      name: "Mariana",
      email,
      password: "old-password",
    });
  });

  afterEach(() => mailer.restore());

  const requestResetToken = async () => {
    const response = await new TestClient().post("/api/auth/password/forgot", { email });
    expect(response.status).toBe(202);
    return mailer.lastResetToken()!;
  };

  it("should reset the password with the emailed link", async () => {
    const token = await requestResetToken();
    const client = new TestClient();

    const validation = await client.get(`/api/auth/password/reset/${token}`);
    const reset = await client.post("/api/auth/password/reset", {
      token,
      password: "new-password",
    });

    expect(validation.body).toEqual({ email });
    expect(reset.status).toBe(204);
    expect(
      (await client.post("/api/auth/sign-in", { email, password: "old-password" })).status,
    ).toBe(401);
    expect(
      (await client.post("/api/auth/sign-in", { email, password: "new-password" })).status,
    ).toBe(200);
  });

  it("should not accept the same link twice", async () => {
    const token = await requestResetToken();
    await new TestClient().post("/api/auth/password/reset", { token, password: "new-password" });

    const response = await new TestClient().get(`/api/auth/password/reset/${token}`);

    expect(response.status).toBe(410);
    expect(response.body.code).toBe("RESET_TOKEN_EXPIRED");
  });

  it("should answer the same way for an unknown email", async () => {
    const response = await new TestClient().post("/api/auth/password/forgot", {
      email: "nobody@ritmo.dev",
    });

    expect(response.status).toBe(202);
    expect(response.body.resendAvailableAt).toBeString();
    expect(mailer.sentEmails()).toHaveLength(0);
  });

  it("should block a new request within 60 seconds", async () => {
    await requestResetToken();

    const response = await new TestClient().post("/api/auth/password/forgot", { email });

    expect(response.status).toBe(429);
    expect(response.body.code).toBe("RESEND_COOLDOWN");
  });
});
