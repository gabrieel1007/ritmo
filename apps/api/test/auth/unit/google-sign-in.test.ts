import { beforeEach, describe, expect, it, spyOn } from "bun:test";
import { GoogleCallbackCommand } from "../../../src/modules/auth/commands/google-callback.command";
import { StartGoogleSignInCommand } from "../../../src/modules/auth/commands/start-google-sign-in.command";
import { GoogleCallbackHandler } from "../../../src/modules/auth/handlers/google-callback.handler";
import {
  GOOGLE_NOT_CONFIGURED_LOG,
  StartGoogleSignInHandler,
} from "../../../src/modules/auth/handlers/start-google-sign-in.handler";
import { createCodeChallenge } from "../../../src/modules/auth/helpers/pkce";
import { AuthSharedService } from "../../../src/modules/auth/services/auth-shared.service";
import { FakeGoogleOAuthClient } from "../../mocks/fake-google-oauth.client";
import { InMemoryAuthRepository } from "../../mocks/in-memory-auth.repository";
import { InMemoryMailerAdapter } from "../../mocks/in-memory-mailer.adapter";

describe("StartGoogleSignInHandler", () => {
  it("should create state, nonce and a S256 challenge from the code verifier", () => {
    const googleClient = new FakeGoogleOAuthClient();
    const handler = new StartGoogleSignInHandler(googleClient);

    const { authorizationUrl, flow } = handler.execute(
      new StartGoogleSignInCommand("America/Recife"),
    );

    expect(authorizationUrl).toContain(`state=${flow.state}`);
    expect(googleClient.lastAuthorization).toEqual({
      state: flow.state,
      nonce: flow.nonce,
      codeChallenge: createCodeChallenge(flow.codeVerifier),
    });
    expect(new Set([flow.state, flow.nonce, flow.codeVerifier]).size).toBe(3);
    expect(flow.timezone).toBe("America/Recife");
  });

  it("should fail with a single warning line when Google is not configured", () => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    const error = spyOn(console, "error").mockImplementation(() => {});
    const googleClient = new FakeGoogleOAuthClient();
    googleClient.configured = false;

    expect(() =>
      new StartGoogleSignInHandler(googleClient).execute(new StartGoogleSignInCommand(undefined)),
    ).toThrow(expect.objectContaining({ code: "GOOGLE_SIGN_IN_FAILED", status: 503 }));
    expect(warn).toHaveBeenCalledWith(GOOGLE_NOT_CONFIGURED_LOG);
    expect(error).not.toHaveBeenCalled();
    warn.mockRestore();
    error.mockRestore();
  });
});

describe("GoogleCallbackHandler", () => {
  let authRepository: InMemoryAuthRepository;
  let googleClient: FakeGoogleOAuthClient;
  let handler: GoogleCallbackHandler;

  const command = (state = "state-1") =>
    new GoogleCallbackCommand(
      "code-1",
      state,
      "state-1",
      "verifier-1",
      "nonce-1",
      "America/Recife",
    );

  beforeEach(() => {
    authRepository = new InMemoryAuthRepository();
    googleClient = new FakeGoogleOAuthClient();
    const authSharedService = new AuthSharedService(authRepository, new InMemoryMailerAdapter());
    handler = new GoogleCallbackHandler(authRepository, authSharedService, googleClient);
  });

  it("should create a passwordless account for a new email and start a session", async () => {
    const result = await handler.execute(command());

    expect(result.user).toMatchObject({ email: "natasha@ritmo.dev", timezone: "America/Recife" });
    expect(authRepository.accounts).toHaveLength(1);
    expect(authRepository.accounts[0]).toMatchObject({
      provider: "google",
      providerAccountId: "google-123",
      passwordHash: null,
    });
    expect(authRepository.sessions).toHaveLength(1);
    expect(googleClient.lastExchange).toEqual({
      code: "code-1",
      codeVerifier: "verifier-1",
      nonce: "nonce-1",
    });
  });

  it("should sign in the same user when the Google account is already linked", async () => {
    const first = await handler.execute(command());
    const second = await handler.execute(command());

    expect(second.user.id).toBe(first.user.id);
    expect(authRepository.users).toHaveLength(1);
  });

  it("should link Google to an existing password account with the same email", async () => {
    const existing = await authRepository.createPasswordUser({
      name: "Natasha",
      email: "natasha@ritmo.dev",
      timezone: "America/Sao_Paulo",
      passwordHash: "hash",
    });
    googleClient.profile = { ...googleClient.profile, email: "Natasha@Ritmo.dev" };

    const result = await handler.execute(command());

    expect(result.user.id).toBe(existing.id);
    expect(authRepository.accounts.map((account) => account.provider).sort()).toEqual([
      "google",
      "password",
    ]);
  });

  it("should refuse a Google email that is not verified and log the failure", async () => {
    const error = spyOn(console, "error").mockImplementation(() => {});
    googleClient.profile = { ...googleClient.profile, emailVerified: false };

    await expect(handler.execute(command())).rejects.toMatchObject({
      code: "GOOGLE_SIGN_IN_FAILED",
    });
    expect(authRepository.users).toHaveLength(0);
    expect(error).toHaveBeenCalledWith("[google] sign-in failed", expect.anything());
    error.mockRestore();
  });

  it("should refuse a callback whose state does not match the flow", async () => {
    const error = spyOn(console, "error").mockImplementation(() => {});

    await expect(handler.execute(command("forged-state"))).rejects.toMatchObject({
      code: "GOOGLE_SIGN_IN_FAILED",
      status: 400,
    });
    expect(googleClient.lastExchange).toBeUndefined();
    expect(authRepository.sessions).toHaveLength(0);
    error.mockRestore();
  });
});
