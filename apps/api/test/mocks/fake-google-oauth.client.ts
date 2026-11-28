import type {
  GoogleAuthorizationRequest,
  GoogleCodeExchange,
  GoogleProfile,
  IGoogleOAuthClient,
} from "../../src/modules/auth/interfaces/auth.interface";

export class FakeGoogleOAuthClient implements IGoogleOAuthClient {
  configured = true;
  profile: GoogleProfile = {
    googleId: "google-123",
    email: "natasha@ritmo.dev",
    emailVerified: true,
    name: "Natasha Romanoff",
  };
  lastAuthorization?: GoogleAuthorizationRequest;
  lastExchange?: GoogleCodeExchange;

  isConfigured() {
    return this.configured;
  }

  buildAuthorizationUrl(request: GoogleAuthorizationRequest) {
    this.lastAuthorization = request;
    return `https://accounts.google.com/o/oauth2/v2/auth?state=${request.state}`;
  }

  async exchangeCode(exchange: GoogleCodeExchange) {
    this.lastExchange = exchange;
    return this.profile;
  }
}
