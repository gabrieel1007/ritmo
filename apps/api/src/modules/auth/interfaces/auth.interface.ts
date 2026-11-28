import type { Account, PasswordResetToken, Session, User } from "../../shared/database/schema";

export type UserWithAccounts = User & { accounts: Account[] };

export interface CreatePasswordUserData {
  name: string;
  email: string;
  timezone: string;
  passwordHash: string;
}

export interface CreateTokenData {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

export interface ResetPasswordData {
  resetTokenId: string;
  userId: string;
  email: string;
  passwordHash: string;
}

export interface CreateGoogleUserData {
  name: string;
  email: string;
  timezone: string;
  googleId: string;
}

export interface GoogleProfile {
  googleId: string;
  email: string;
  emailVerified: boolean;
  name: string;
}

export interface GoogleAuthorizationRequest {
  state: string;
  codeChallenge: string;
  nonce: string;
}

export interface GoogleCodeExchange {
  code: string;
  codeVerifier: string;
  nonce: string;
}

export interface IGoogleOAuthClient {
  isConfigured(): boolean;
  buildAuthorizationUrl(request: GoogleAuthorizationRequest): string;
  exchangeCode(exchange: GoogleCodeExchange): Promise<GoogleProfile>;
}

export interface IAuthRepository {
  findUserByGoogleId(googleId: string): Promise<User | undefined>;
  createUserWithGoogle(data: CreateGoogleUserData): Promise<User>;
  linkGoogleAccount(userId: string, googleId: string): Promise<void>;
  findUserByEmail(email: string): Promise<UserWithAccounts | undefined>;
  createPasswordUser(data: CreatePasswordUserData): Promise<User>;
  updateUserTimezone(userId: string, timezone: string): Promise<User>;
  createSession(data: CreateTokenData): Promise<void>;
  findActiveSession(tokenHash: string): Promise<{ session: Session; user: User } | undefined>;
  deleteSession(sessionId: string): Promise<void>;
  deleteSessionByTokenHash(tokenHash: string): Promise<void>;
  replaceResetToken(data: CreateTokenData): Promise<void>;
  findValidResetToken(
    tokenHash: string,
  ): Promise<{ resetToken: PasswordResetToken; user: User } | undefined>;
  resetPassword(data: ResetPasswordData): Promise<boolean>;
}
