import { beforeEach, describe, expect, it } from "bun:test";
import { ResetPasswordCommand } from "../../../src/modules/auth/commands/reset-password.command";
import { ResetPasswordHandler } from "../../../src/modules/auth/handlers/reset-password.handler";
import { AuthSharedService } from "../../../src/modules/auth/services/auth-shared.service";
import { InMemoryAuthRepository } from "../../mocks/in-memory-auth.repository";
import { InMemoryMailerAdapter } from "../../mocks/in-memory-mailer.adapter";

describe("ResetPasswordHandler", () => {
  let authRepository: InMemoryAuthRepository;
  let authSharedService: AuthSharedService;
  let handler: ResetPasswordHandler;
  let userId: string;

  beforeEach(async () => {
    authRepository = new InMemoryAuthRepository();
    authSharedService = new AuthSharedService(authRepository, new InMemoryMailerAdapter());
    handler = new ResetPasswordHandler(authRepository, authSharedService);

    const user = await authRepository.createPasswordUser({
      name: "Mariana",
      email: "mariana@ritmo.dev",
      timezone: "America/Sao_Paulo",
      passwordHash: await authSharedService.hashPassword("old-password"),
    });
    userId = user.id;

    await authRepository.replaceResetToken({
      userId,
      tokenHash: authSharedService.hashToken("reset-token"),
      expiresAt: new Date(Date.now() + 60_000),
    });
    await authSharedService.createSession(userId);
  });

  it("should set the new password, use the token and end every session", async () => {
    await handler.execute(new ResetPasswordCommand("reset-token", "new-password"));

    const account = authRepository.accounts.find((item) => item.userId === userId)!;
    expect(
      await authSharedService.verifyPassword("new-password", account.passwordHash!),
    ).toBeTrue();
    expect(authRepository.resetTokens[0].usedAt).toBeInstanceOf(Date);
    expect(authRepository.sessions).toHaveLength(0);
  });

  it("should not accept the same token twice", async () => {
    await handler.execute(new ResetPasswordCommand("reset-token", "new-password"));

    const promise = handler.execute(new ResetPasswordCommand("reset-token", "other-password"));

    await expect(promise).rejects.toMatchObject({ code: "RESET_TOKEN_EXPIRED", status: 410 });
  });

  it("should reject an unknown token", async () => {
    const promise = handler.execute(new ResetPasswordCommand("unknown", "new-password"));

    await expect(promise).rejects.toMatchObject({ code: "RESET_TOKEN_EXPIRED" });
  });
});
