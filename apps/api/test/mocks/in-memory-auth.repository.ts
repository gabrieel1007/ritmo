import type {
  CreateGoogleUserData,
  CreatePasswordUserData,
  CreateTokenData,
  IAuthRepository,
  ResetPasswordData,
} from "../../src/modules/auth/interfaces/auth.interface";
import type {
  Account,
  PasswordResetToken,
  Session,
  User,
} from "../../src/modules/shared/database/schema";

export class InMemoryAuthRepository implements IAuthRepository {
  users: User[] = [];
  accounts: Account[] = [];
  sessions: Session[] = [];
  resetTokens: PasswordResetToken[] = [];

  async findUserByEmail(email: string) {
    const user = this.users.find((item) => item.email === email);
    if (!user) return undefined;
    return {
      ...user,
      accounts: this.accounts.filter((account) => account.userId === user.id),
    };
  }

  async findUserByGoogleId(googleId: string) {
    const account = this.accounts.find(
      (item) => item.provider === "google" && item.providerAccountId === googleId,
    );
    return account ? this.users.find((user) => user.id === account.userId) : undefined;
  }

  async createUserWithGoogle({ googleId, ...data }: CreateGoogleUserData) {
    const now = new Date();
    const user: User = { id: Bun.randomUUIDv7(), ...data, createdAt: now, updatedAt: now };
    this.users.push(user);
    await this.linkGoogleAccount(user.id, googleId);
    return user;
  }

  async linkGoogleAccount(userId: string, googleId: string) {
    const exists = this.accounts.some(
      (item) => item.userId === userId && item.provider === "google",
    );
    if (exists) return;
    const now = new Date();
    this.accounts.push({
      id: Bun.randomUUIDv7(),
      userId,
      provider: "google",
      providerAccountId: googleId,
      passwordHash: null,
      createdAt: now,
      updatedAt: now,
    });
  }

  async createPasswordUser({ passwordHash, ...data }: CreatePasswordUserData) {
    const now = new Date();
    const user: User = {
      id: Bun.randomUUIDv7(),
      ...data,
      createdAt: now,
      updatedAt: now,
    };

    this.users.push(user);
    this.accounts.push({
      id: Bun.randomUUIDv7(),
      userId: user.id,
      provider: "password",
      providerAccountId: user.email,
      passwordHash,
      createdAt: now,
      updatedAt: now,
    });

    return user;
  }

  async createGoogleUser(data: Pick<User, "name" | "email">) {
    const now = new Date();
    const user: User = {
      id: Bun.randomUUIDv7(),
      ...data,
      timezone: "America/Sao_Paulo",
      createdAt: now,
      updatedAt: now,
    };

    this.users.push(user);
    this.accounts.push({
      id: Bun.randomUUIDv7(),
      userId: user.id,
      provider: "google",
      providerAccountId: `google-${user.id}`,
      passwordHash: null,
      createdAt: now,
      updatedAt: now,
    });

    return user;
  }

  async updateUserTimezone(userId: string, timezone: string) {
    const index = this.users.findIndex((item) => item.id === userId);
    if (index === -1) throw new Error(`User ${userId} not found`);
    const updated = { ...this.users[index], timezone, updatedAt: new Date() };
    this.users[index] = updated;
    return updated;
  }

  async createSession(data: CreateTokenData) {
    this.sessions.push({ id: Bun.randomUUIDv7(), createdAt: new Date(), ...data });
  }

  async findActiveSession(tokenHash: string) {
    const session = this.sessions.find(
      (item) => item.tokenHash === tokenHash && item.expiresAt > new Date(),
    );
    const user = this.users.find((item) => item.id === session?.userId);
    return session && user ? { session, user } : undefined;
  }

  async deleteSession(sessionId: string) {
    this.sessions = this.sessions.filter((item) => item.id !== sessionId);
  }

  async deleteSessionByTokenHash(tokenHash: string) {
    this.sessions = this.sessions.filter((item) => item.tokenHash !== tokenHash);
  }

  async replaceResetToken(data: CreateTokenData) {
    const now = new Date();
    for (const token of this.resetTokens) {
      if (token.userId === data.userId && !token.usedAt) token.usedAt = now;
    }
    this.resetTokens.push({
      id: Bun.randomUUIDv7(),
      usedAt: null,
      createdAt: now,
      ...data,
    });
  }

  async findValidResetToken(tokenHash: string) {
    const resetToken = this.resetTokens.find(
      (item) => item.tokenHash === tokenHash && !item.usedAt && item.expiresAt > new Date(),
    );
    const user = this.users.find((item) => item.id === resetToken?.userId);
    return resetToken && user ? { resetToken, user } : undefined;
  }

  async resetPassword({ resetTokenId, userId, email, passwordHash }: ResetPasswordData) {
    const resetToken = this.resetTokens.find((item) => item.id === resetTokenId);
    if (!resetToken || resetToken.usedAt) return false;

    resetToken.usedAt = new Date();

    const account = this.accounts.find(
      (item) => item.userId === userId && item.provider === "password",
    );

    if (account) {
      account.passwordHash = passwordHash;
    } else {
      this.accounts.push({
        id: Bun.randomUUIDv7(),
        userId,
        provider: "password",
        providerAccountId: email,
        passwordHash,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    this.sessions = this.sessions.filter((item) => item.userId !== userId);
    return true;
  }
}
