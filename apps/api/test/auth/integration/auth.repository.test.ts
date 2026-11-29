import { describe, expect, it } from "bun:test";
import { AuthRepository } from "../../../src/modules/auth/repositories/auth.repository";
import { db } from "../../../src/modules/shared/database";
import { useTestDatabase } from "../../setup/test-database";

describe("AuthRepository", () => {
  useTestDatabase();

  const authRepository = new AuthRepository(db);

  const createUser = (email = "mariana@ritmo.dev") =>
    authRepository.createPasswordUser({
      name: "Mariana",
      email,
      timezone: "America/Sao_Paulo",
      passwordHash: "hash",
    });

  it("should create a user with a password account", async () => {
    const user = await createUser();

    const found = await authRepository.findUserByEmail("mariana@ritmo.dev");

    expect(found?.id).toBe(user.id);
    expect(found?.accounts).toHaveLength(1);
    expect(found?.accounts[0]).toMatchObject({ provider: "password", passwordHash: "hash" });
  });

  it("should not allow two users with the same email", async () => {
    await createUser();

    await expect(createUser()).rejects.toThrow();
  });

  it("should find only sessions that are not expired", async () => {
    const user = await createUser();
    await authRepository.createSession({
      userId: user.id,
      tokenHash: "active",
      expiresAt: new Date(Date.now() + 60_000),
    });
    await authRepository.createSession({
      userId: user.id,
      tokenHash: "expired",
      expiresAt: new Date(Date.now() - 1),
    });

    expect((await authRepository.findActiveSession("active"))?.user.id).toBe(user.id);
    expect(await authRepository.findActiveSession("expired")).toBeUndefined();
  });

  it("should invalidate older reset tokens when a new one is created", async () => {
    const user = await createUser();
    const expiresAt = new Date(Date.now() + 60_000);

    await authRepository.replaceResetToken({ userId: user.id, tokenHash: "old", expiresAt });
    await authRepository.replaceResetToken({ userId: user.id, tokenHash: "new", expiresAt });

    expect(await authRepository.findValidResetToken("old")).toBeUndefined();
    expect((await authRepository.findValidResetToken("new"))?.user.id).toBe(user.id);
  });

  it("should reset the password once and delete every session", async () => {
    const user = await createUser();
    await authRepository.createSession({
      userId: user.id,
      tokenHash: "session",
      expiresAt: new Date(Date.now() + 60_000),
    });
    await authRepository.replaceResetToken({
      userId: user.id,
      tokenHash: "reset",
      expiresAt: new Date(Date.now() + 60_000),
    });
    const valid = await authRepository.findValidResetToken("reset");
    const data = {
      resetTokenId: valid!.resetToken.id,
      userId: user.id,
      email: user.email,
      passwordHash: "new-hash",
    };

    expect(await authRepository.resetPassword(data)).toBeTrue();
    expect(await authRepository.resetPassword(data)).toBeFalse();

    const found = await authRepository.findUserByEmail(user.email);
    expect(found?.accounts[0].passwordHash).toBe("new-hash");
    expect(await authRepository.findActiveSession("session")).toBeUndefined();
  });
});
