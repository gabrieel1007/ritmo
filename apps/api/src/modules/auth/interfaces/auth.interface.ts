import type {
  Account,
  PasswordResetToken,
  Session,
  User,
} from "../../shared/database/schema";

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

export interface AuthRepositoryInterface {
  findUserByEmail(email: string): Promise<UserWithAccounts | undefined>;
  createPasswordUser(data: CreatePasswordUserData): Promise<User>;
  updateUserTimezone(userId: string, timezone: string): Promise<User>;
  createSession(data: CreateTokenData): Promise<void>;
  findActiveSession(
    tokenHash: string,
  ): Promise<{ session: Session; user: User } | undefined>;
  deleteSession(sessionId: string): Promise<void>;
  deleteSessionByTokenHash(tokenHash: string): Promise<void>;
  replaceResetToken(data: CreateTokenData): Promise<void>;
  findValidResetToken(
    tokenHash: string,
  ): Promise<{ resetToken: PasswordResetToken; user: User } | undefined>;
  resetPassword(data: ResetPasswordData): Promise<boolean>;
}
