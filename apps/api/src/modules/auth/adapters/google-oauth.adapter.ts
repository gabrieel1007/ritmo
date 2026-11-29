import { env } from "../../../env";
import type {
  GoogleAuthorizationRequest,
  GoogleCodeExchange,
  GoogleProfile,
  IGoogleOAuthClient,
} from "../interfaces/auth.interface";

const AUTHORIZATION_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const ISSUERS = new Set(["https://accounts.google.com", "accounts.google.com"]);

type IdTokenClaims = {
  iss?: string;
  aud?: string;
  exp?: number;
  nonce?: string;
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
};

const decodeIdToken = (idToken: string): IdTokenClaims => {
  const payload = idToken.split(".")[1];
  if (!payload) throw new Error("Google id_token is malformed");
  return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
};

export class GoogleOAuthClient implements IGoogleOAuthClient {
  isConfigured() {
    return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.GOOGLE_REDIRECT_URI);
  }

  buildAuthorizationUrl({ state, codeChallenge, nonce }: GoogleAuthorizationRequest) {
    const url = new URL(AUTHORIZATION_URL);
    url.search = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID ?? "",
      redirect_uri: env.GOOGLE_REDIRECT_URI ?? "",
      response_type: "code",
      scope: "openid email profile",
      state,
      nonce,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
      prompt: "select_account",
    }).toString();
    return url.toString();
  }

  async exchangeCode({ code, codeVerifier, nonce }: GoogleCodeExchange): Promise<GoogleProfile> {
    const response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID ?? "",
        client_secret: env.GOOGLE_CLIENT_SECRET ?? "",
        redirect_uri: env.GOOGLE_REDIRECT_URI ?? "",
        grant_type: "authorization_code",
        code,
        code_verifier: codeVerifier,
      }),
    });

    if (!response.ok) {
      throw new Error(`Google token exchange failed with status ${response.status}`);
    }

    const { id_token: idToken } = (await response.json()) as { id_token?: string };
    if (!idToken) throw new Error("Google did not return an id_token");

    const claims = decodeIdToken(idToken);
    const nowInSeconds = Math.floor(Date.now() / 1000);

    if (!claims.iss || !ISSUERS.has(claims.iss)) throw new Error("Invalid id_token issuer");
    if (claims.aud !== env.GOOGLE_CLIENT_ID) throw new Error("Invalid id_token audience");
    if (!claims.exp || claims.exp < nowInSeconds) throw new Error("Expired id_token");
    if (claims.nonce !== nonce) throw new Error("Invalid id_token nonce");
    if (!claims.sub || !claims.email) throw new Error("id_token without subject or email");

    return {
      googleId: claims.sub,
      email: claims.email,
      emailVerified: claims.email_verified === true,
      name: claims.name?.trim() || claims.email.split("@")[0],
    };
  }
}
