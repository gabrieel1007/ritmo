import { describe, expect, it } from "bun:test";
import { TestClient } from "../../setup/test-client";
import { useTestDatabase } from "../../setup/test-database";

describe("POST /api/auth/sign-up", () => {
  useTestDatabase();

  const validBody = {
    name: "Mariana Albuquerque",
    email: "mariana@ritmo.dev",
    password: "12345678",
  };

  it("should create the account and start a session", async () => {
    const client = new TestClient();

    const response = await client.post("/api/auth/sign-up", validBody);

    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({
      email: "mariana@ritmo.dev",
      initials: "MA",
      timezone: "America/Sao_Paulo",
    });
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
    expect((await client.get("/api/me")).status).toBe(200);
  });

  it("should reject an email that already has an account", async () => {
    await new TestClient().post("/api/auth/sign-up", validBody);

    const response = await new TestClient().post("/api/auth/sign-up", {
      ...validBody,
      email: "MARIANA@ritmo.dev",
    });

    expect(response.status).toBe(409);
    expect(response.body.code).toBe("EMAIL_TAKEN");
  });

  it.each([
    ["an invalid email", { email: "not-an-email" }],
    ["a short password", { password: "123" }],
    ["an empty name", { name: "   " }],
  ])("should reject %s", async (_, override) => {
    const response = await new TestClient().post("/api/auth/sign-up", {
      ...validBody,
      ...override,
    });

    expect(response.status).toBe(422);
    expect(response.body.code).toBe("VALIDATION_ERROR");
  });

  it("should list every invalid field without echoing the input", async () => {
    const response = await new TestClient().post("/api/auth/sign-up", {
      name: "",
      email: "not-an-email",
      password: "123",
    });

    expect(response.status).toBe(422);
    expect(response.body.fields.map((field: { path: string }) => field.path)).toEqual([
      "name",
      "email",
      "password",
    ]);
    expect(JSON.stringify(response.body)).not.toContain("123");
  });

  it("should reject a malformed JSON body", async () => {
    const response = await new TestClient().postRaw("/api/auth/sign-up", '{"name":');

    expect(response.status).toBe(400);
    expect(response.body.code).toBe("INVALID_JSON");
  });

  it("should block the 11th account from the same IP within an hour", async () => {
    for (let index = 0; index < 10; index += 1) {
      const response = await new TestClient().post("/api/auth/sign-up", {
        ...validBody,
        email: `user-${index}@ritmo.dev`,
      });
      expect(response.status).toBe(201);
    }

    const blocked = await new TestClient().post("/api/auth/sign-up", {
      ...validBody,
      email: "user-10@ritmo.dev",
    });

    expect(blocked.status).toBe(429);
    expect(blocked.body).toMatchObject({ code: "TOO_MANY_ATTEMPTS" });
    expect(blocked.body.retryAt).toBeString();
  });
});
