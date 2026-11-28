import { and, eq, gt, isNull } from "drizzle-orm";
import type { Database } from "../../shared/database";
import { accounts, passwordResetTokens, sessions, users } from "../../shared/database/schema";
import type {
  CreateGoogleUserData,
  CreatePasswordUserData,
  CreateTokenData,
  IAuthRepository,
  ResetPasswordData,
} from "../interfaces/auth.interface";

export class AuthRepository implements IAuthRepository {
  constructor(private readonly database: Database) {}

  findUserByEmail(email: string) {
    return this.database.query.users.findFirst({
      where: eq(users.email, email),
      with: { accounts: true },
    });
  }

  async findUserByGoogleId(googleId: string) {
    const account = await this.database.query.accounts.findFirst({
      where: and(eq(accounts.provider, "google"), eq(accounts.providerAccountId, googleId)),
      with: { user: true },
    });
    return account?.user;
  }

  createUserWithGoogle({ googleId, ...user }: CreateGoogleUserData) {
    return this.database.transaction(async (tx) => {
      const [created] = await tx.insert(users).values(user).returning();

      await tx.insert(accounts).values({
        userId: created.id,
        provider: "google",
        providerAccountId: googleId,
      });

      return created;
    });
  }

  async linkGoogleAccount(userId: string, googleId: string) {
    await this.database
      .insert(accounts)
      .values({ userId, provider: "google", providerAccountId: googleId })
      .onConflictDoNothing();
  }

  createPasswordUser({ passwordHash, ...user }: CreatePasswordUserData) {
    return this.database.transaction(async (tx) => {
      const [created] = await tx.insert(users).values(user).returning();

      await tx.insert(accounts).values({
        userId: created.id,
        provider: "password",
        providerAccountId: created.email,
        passwordHash,
      });

      return created;
    });
  }

  async updateUserTimezone(userId: string, timezone: string) {
    const [updated] = await this.database
      .update(users)
      .set({ timezone })
      .where(eq(users.id, userId))
      .returning();

    return updated;
  }

  async createSession(data: CreateTokenData) {
    await this.database.insert(sessions).values(data);
  }

  async findActiveSession(tokenHash: string) {
    const [result] = await this.database
      .select({ session: sessions, user: users })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, new Date())))
      .limit(1);

    return result;
  }

  async deleteSession(sessionId: string) {
    await this.database.delete(sessions).where(eq(sessions.id, sessionId));
  }

  async deleteSessionByTokenHash(tokenHash: string) {
    await this.database.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
  }

  async replaceResetToken(data: CreateTokenData) {
    await this.database.transaction(async (tx) => {
      await tx
        .update(passwordResetTokens)
        .set({ usedAt: new Date() })
        .where(
          and(eq(passwordResetTokens.userId, data.userId), isNull(passwordResetTokens.usedAt)),
        );

      await tx.insert(passwordResetTokens).values(data);
    });
  }

  async findValidResetToken(tokenHash: string) {
    const [result] = await this.database
      .select({ resetToken: passwordResetTokens, user: users })
      .from(passwordResetTokens)
      .innerJoin(users, eq(users.id, passwordResetTokens.userId))
      .where(
        and(
          eq(passwordResetTokens.tokenHash, tokenHash),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, new Date()),
        ),
      )
      .limit(1);

    return result;
  }

  resetPassword({ resetTokenId, userId, email, passwordHash }: ResetPasswordData) {
    return this.database.transaction(async (tx) => {
      const [consumed] = await tx
        .update(passwordResetTokens)
        .set({ usedAt: new Date() })
        .where(and(eq(passwordResetTokens.id, resetTokenId), isNull(passwordResetTokens.usedAt)))
        .returning({ id: passwordResetTokens.id });

      if (!consumed) return false;

      await tx
        .insert(accounts)
        .values({
          userId,
          provider: "password",
          providerAccountId: email,
          passwordHash,
        })
        .onConflictDoUpdate({
          target: [accounts.userId, accounts.provider],
          set: { passwordHash },
        });

      await tx.delete(sessions).where(eq(sessions.userId, userId));

      return true;
    });
  }
}
