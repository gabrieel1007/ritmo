import { beforeEach, describe, expect, it } from "bun:test";
import { SignInCommand } from "../../../src/modules/auth/commands/sign-in.command";
import { SignInHandler } from "../../../src/modules/auth/handlers/sign-in.handler";
import { AuthSharedService } from "../../../src/modules/auth/services/auth-shared.service";
import { InMemoryAuthRepository } from "../../mocks/in-memory-auth.repository";
import { InMemoryMailerAdapter } from "../../mocks/in-memory-mailer.adapter";

const CLIENT_IP = "203.0.113.10";

describe("SignInHandler", () => {
  let authRepository: InMemoryAuthRepository;
  let authSharedService: AuthSharedService;
  let handler: SignInHandler;

  beforeEach(async () => {
    authRepository = new InMemoryAuthRepository();
    authSharedService = new AuthSharedService(authRepository, new InMemoryMailerAdapter());
    handler = new SignInHandler(authRepository, authSharedService);

    await authRepository.createPasswordUser({
      name: "Mariana",
      email: "mariana@ritmo.dev",
      timezone: "America/Sao_Paulo",
      passwordHash: await authSharedService.hashPassword("12345678"),
    });
  });

  it("should sign in with the right password and create a session", async () => {
    const { user, session } = await handler.execute(
      new SignInCommand(" Mariana@Ritmo.dev ", "12345678", undefined, CLIENT_IP),
    );

    expect(user.email).toBe("mariana@ritmo.dev");
    expect(user).not.toHaveProperty("accounts");
    expect(session.token).toBeString();
    expect(authRepository.sessions).toHaveLength(1);
  });

  it("should update the timezone sent on sign in", async () => {
    const { user } = await handler.execute(
      new SignInCommand("mariana@ritmo.dev", "12345678", "Europe/Lisbon", CLIENT_IP),
    );

    expect(user.timezone).toBe("Europe/Lisbon");
  });

  it("should reject a wrong password", async () => {
    const promise = handler.execute(
      new SignInCommand("mariana@ritmo.dev", "wrong-pass", undefined, CLIENT_IP),
    );

    await expect(promise).rejects.toMatchObject({ code: "INVALID_CREDENTIALS", status: 401 });
    expect(authRepository.sessions).toHaveLength(0);
  });

  it("should reject an unknown email with the same error", async () => {
    const promise = handler.execute(
      new SignInCommand("nobody@ritmo.dev", "12345678", undefined, CLIENT_IP),
    );

    await expect(promise).rejects.toMatchObject({ code: "INVALID_CREDENTIALS", status: 401 });
  });

  it("should reject a password sign in for a Google-only account", async () => {
    await authRepository.createGoogleUser({ name: "Google", email: "google@ritmo.dev" });

    const promise = handler.execute(
      new SignInCommand("google@ritmo.dev", "12345678", undefined, CLIENT_IP),
    );

    await expect(promise).rejects.toMatchObject({ code: "GOOGLE_ONLY_ACCOUNT", status: 409 });
  });

  it("should block the sixth attempt for the same IP and email", async () => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await handler
        .execute(new SignInCommand("mariana@ritmo.dev", "wrong-pass", undefined, CLIENT_IP))
        .catch(() => undefined);
    }

    const promise = handler.execute(
      new SignInCommand("Mariana@Ritmo.dev", "12345678", undefined, CLIENT_IP),
    );

    await expect(promise).rejects.toMatchObject({ code: "TOO_MANY_ATTEMPTS", status: 429 });
  });

  it("should reset the attempts after a successful sign in", async () => {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      await handler
        .execute(new SignInCommand("mariana@ritmo.dev", "wrong-pass", undefined, CLIENT_IP))
        .catch(() => undefined);
    }
    await handler.execute(new SignInCommand("mariana@ritmo.dev", "12345678", undefined, CLIENT_IP));

    const promise = handler.execute(
      new SignInCommand("mariana@ritmo.dev", "wrong-pass", undefined, CLIENT_IP),
    );

    await expect(promise).rejects.toMatchObject({ code: "INVALID_CREDENTIALS", status: 401 });
  });
});
