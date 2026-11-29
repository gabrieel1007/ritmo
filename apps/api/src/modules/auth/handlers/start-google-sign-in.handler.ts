import { AppError } from "../../shared/errors/app-error";
import type { StartGoogleSignInCommand } from "../commands/start-google-sign-in.command";
import { createCodeChallenge, createRandomValue } from "../helpers/pkce";
import type { IGoogleOAuthClient } from "../interfaces/auth.interface";

export const GOOGLE_NOT_CONFIGURED_LOG =
  "[google] sign-in is not configured: set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REDIRECT_URI";

export class StartGoogleSignInHandler {
  constructor(private readonly googleClient: IGoogleOAuthClient) {}

  execute(command: StartGoogleSignInCommand) {
    if (!this.googleClient.isConfigured()) {
      console.warn(GOOGLE_NOT_CONFIGURED_LOG);
      throw new AppError("GOOGLE_SIGN_IN_FAILED", 503, "Google sign-in is not configured");
    }

    try {
      return this.createAuthorization(command.timezone);
    } catch (error) {
      console.error("[google] could not start the sign-in", error);
      throw error;
    }
  }

  private createAuthorization(timezone: string | undefined) {
    const state = createRandomValue();
    const codeVerifier = createRandomValue();
    const nonce = createRandomValue();
    const authorizationUrl = this.googleClient.buildAuthorizationUrl({
      state,
      nonce,
      codeChallenge: createCodeChallenge(codeVerifier),
    });

    return { authorizationUrl, flow: { state, codeVerifier, nonce, timezone } };
  }
}
