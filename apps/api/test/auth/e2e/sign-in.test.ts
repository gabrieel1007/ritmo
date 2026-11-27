import { beforeEach, describe, expect, it } from "bun:test";
import { TestClient } from "../../setup/test-client";
import { useTestDatabase } from "../../setup/test-database";

describe("POST /api/auth/sign-in", () => {
  useTestDatabase();

  const credentials = { email: "sign-in@ritmo.dev", password: "12345678" };

  beforeEach(async () => {
    await new TestClient().post("/api/auth/sign-up", { name: "Mariana", ...credentials });
  });

  it("should sign in and start a session", async () => {
    const client = new TestClient("Europe/Lisbon");

    const response = await client.post("/api/auth/sign-in", credentials);

    expect(response.status).toBe(200);
    expect(response.body.user).toMatchObject({
      email: credentials.email,
      timezone: "Europe/Lisbon",
    });
    expect(client.isSignedIn).toBeTrue();
  });

  it("should reject a wrong password", async () => {
    const response = await new TestClient().post("/api/auth/sign-in", {
      ...credentials,
      password: "wrong-pass",
    });

    expect(response.status).toBe(401);
    expect(response.body.code).toBe("INVALID_CREDENTIALS");
  });

  it("should block after 5 failed attempts", async () => {
    const client = new TestClient();
    const body = { email: "blocked@ritmo.dev", password: "wrong-pass" };

    for (let attempt = 0; attempt < 5; attempt++) {
      await client.post("/api/auth/sign-in", body);
    }
    const response = await client.post("/api/auth/sign-in", body);

    expect(response.status).toBe(429);
    expect(response.body.code).toBe("TOO_MANY_ATTEMPTS");
    expect(response.body.retryAt).toBeString();
  });
});
