import { AppError } from "../../shared/errors/app-error";
import { createCodeChallenge, createRandomValue } from "../helpers/pkce";
import type { IGoogleOAuthClient } from "../interfaces/auth.interface";

export class StartGoogleSignInHandler {
  constructor(private readonly googleClient: IGoogleOAuthClient) {}

  execute() {
    if (!this.googleClient.isConfigured()) {
      throw new AppError("GOOGLE_SIGN_IN_FAILED", 503, "Google sign-in is not configured");
    }

    const state = createRandomValue();
    const codeVerifier = createRandomValue();
    const nonce = createRandomValue();
    const authorizationUrl = this.googleClient.buildAuthorizationUrl({
      state,
      nonce,
      codeChallenge: createCodeChallenge(codeVerifier),
    });

    return { authorizationUrl, flow: { state, codeVerifier, nonce } };
  }
}
