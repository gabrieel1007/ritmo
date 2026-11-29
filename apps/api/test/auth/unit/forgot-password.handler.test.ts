import { afterEach, beforeEach, describe, expect, it, spyOn } from "bun:test";
import { ForgotPasswordCommand } from "../../../src/modules/auth/commands/forgot-password.command";
import { ForgotPasswordHandler } from "../../../src/modules/auth/handlers/forgot-password.handler";
import { AuthSharedService } from "../../../src/modules/auth/services/auth-shared.service";
import { InMemoryAuthRepository } from "../../mocks/in-memory-auth.repository";
import { InMemoryMailerAdapter } from "../../mocks/in-memory-mailer.adapter";

describe("ForgotPasswordHandler", () => {
  let authRepository: InMemoryAuthRepository;
  let authSharedService: AuthSharedService;
  let handler: ForgotPasswordHandler;
  let mailerAdapter: InMemoryMailerAdapter;

  beforeEach(async () => {
    authRepository = new InMemoryAuthRepository();
    mailerAdapter = new InMemoryMailerAdapter();
    authSharedService = new AuthSharedService(authRepository, mailerAdapter);
    handler = new ForgotPasswordHandler(authRepository, authSharedService);

    await authRepository.createPasswordUser({
      name: "Mariana",
      email: "mariana@ritmo.dev",
      timezone: "America/Sao_Paulo",
      passwordHash: "hash",
    });
  });

  it("should store a hashed reset token and email the link", async () => {
    const result = await handler.execute(new ForgotPasswordCommand("Mariana@Ritmo.dev"));

    const token = mailerAdapter.lastResetToken();
    expect(token).toBeString();
    expect(authRepository.resetTokens).toHaveLength(1);
    expect(authRepository.resetTokens[0].tokenHash).toBe(authSharedService.hashToken(token!));
    expect(new Date(result.resendAvailableAt).getTime()).toBeGreaterThan(Date.now());
  });

  it("should answer the same way for an unknown email without sending anything", async () => {
    const result = await handler.execute(new ForgotPasswordCommand("nobody@ritmo.dev"));

    expect(result.resendAvailableAt).toBeString();
    expect(mailerAdapter.sentEmails).toHaveLength(0);
    expect(authRepository.resetTokens).toHaveLength(0);
  });

  it("should block a new request for the same email within 60 seconds", async () => {
    await handler.execute(new ForgotPasswordCommand("mariana@ritmo.dev"));

    const promise = handler.execute(new ForgotPasswordCommand("mariana@ritmo.dev"));

    await expect(promise).rejects.toMatchObject({ code: "RESEND_COOLDOWN", status: 429 });
    expect(authRepository.resetTokens).toHaveLength(1);
  });

  afterEach(() => {
    mailerAdapter.isFailing = false;
  });

  it("should fail with EMAIL_DELIVERY_FAILED and allow a new try when sending fails", async () => {
    mailerAdapter.isFailing = true;
    const error = spyOn(console, "error").mockImplementation(() => {});

    const promise = handler.execute(new ForgotPasswordCommand("mariana@ritmo.dev"));
    await expect(promise).rejects.toMatchObject({ code: "EMAIL_DELIVERY_FAILED", status: 503 });

    mailerAdapter.isFailing = false;
    await handler.execute(new ForgotPasswordCommand("mariana@ritmo.dev"));

    expect(mailerAdapter.sentEmails).toHaveLength(1);
    error.mockRestore();
  });

  it("should answer an unknown email the same way when the mail server is down", async () => {
    mailerAdapter.isFailing = true;
    const error = spyOn(console, "error").mockImplementation(() => {});

    const promise = handler.execute(new ForgotPasswordCommand("nobody@ritmo.dev"));

    await expect(promise).rejects.toMatchObject({ code: "EMAIL_DELIVERY_FAILED", status: 503 });
    expect(authRepository.resetTokens).toHaveLength(0);
    error.mockRestore();
  });
});
