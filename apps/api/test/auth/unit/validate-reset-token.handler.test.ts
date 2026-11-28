import { beforeEach, describe, expect, it } from "bun:test";
import { ValidateResetTokenHandler } from "../../../src/modules/auth/handlers/validate-reset-token.handler";
import { ValidateResetTokenQuery } from "../../../src/modules/auth/queries/validate-reset-token.query";
import { AuthSharedService } from "../../../src/modules/auth/services/auth-shared.service";
import { InMemoryAuthRepository } from "../../mocks/in-memory-auth.repository";
import { InMemoryMailerAdapter } from "../../mocks/in-memory-mailer.adapter";

describe("ValidateResetTokenHandler", () => {
  let authRepository: InMemoryAuthRepository;
  let authSharedService: AuthSharedService;
  let handler: ValidateResetTokenHandler;
  let userId: string;

  beforeEach(async () => {
    authRepository = new InMemoryAuthRepository();
    authSharedService = new AuthSharedService(authRepository, new InMemoryMailerAdapter());
    handler = new ValidateResetTokenHandler(authRepository, authSharedService);

    const user = await authRepository.createPasswordUser({
      name: "Mariana",
      email: "mariana@ritmo.dev",
      timezone: "America/Sao_Paulo",
      passwordHash: "hash",
    });
    userId = user.id;
  });

  const storeToken = async (token: string, expiresInMs: number) => {
    await authRepository.replaceResetToken({
      userId,
      tokenHash: authSharedService.hashToken(token),
      expiresAt: new Date(Date.now() + expiresInMs),
    });
  };

  it("should return the account email for a valid token", async () => {
    await storeToken("valid-token", 60_000);

    const result = await handler.execute(new ValidateResetTokenQuery("valid-token"));

    expect(result).toEqual({ email: "mariana@ritmo.dev" });
  });

  it("should reject an expired token", async () => {
    await storeToken("expired-token", -1);

    const promise = handler.execute(new ValidateResetTokenQuery("expired-token"));

    await expect(promise).rejects.toMatchObject({ code: "RESET_TOKEN_EXPIRED", status: 410 });
  });

  it("should reject a token replaced by a newer one", async () => {
    await storeToken("old-token", 60_000);
    await storeToken("new-token", 60_000);

    const promise = handler.execute(new ValidateResetTokenQuery("old-token"));

    await expect(promise).rejects.toMatchObject({ code: "RESET_TOKEN_EXPIRED" });
  });
});
