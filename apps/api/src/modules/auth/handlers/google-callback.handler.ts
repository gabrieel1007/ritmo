import { AppError } from "../../shared/errors/app-error";
import { DEFAULT_TIMEZONE } from "../../shared/helpers/calendar";
import { presentUser } from "../../users/helpers/user-presenter";
import type { GoogleCallbackCommand } from "../commands/google-callback.command";
import type {
  GoogleProfile,
  IAuthRepository,
  IGoogleOAuthClient,
} from "../interfaces/auth.interface";
import type { AuthSharedService } from "../services/auth-shared.service";

export class GoogleCallbackHandler {
  constructor(
    private readonly authRepository: IAuthRepository,
    private readonly authSharedService: AuthSharedService,
    private readonly googleClient: IGoogleOAuthClient,
  ) {}

  async execute(command: GoogleCallbackCommand) {
    try {
      return await this.signIn(command);
    } catch (error) {
      console.error("[google] sign-in failed", error);
      throw error;
    }
  }

  private async signIn(command: GoogleCallbackCommand) {
    if (command.state !== command.expectedState) {
      throw new AppError("GOOGLE_SIGN_IN_FAILED", 400, "Google state does not match");
    }

    const profile = await this.googleClient.exchangeCode({
      code: command.code,
      codeVerifier: command.codeVerifier,
      nonce: command.nonce,
    });

    if (!profile.emailVerified) {
      throw new AppError("GOOGLE_SIGN_IN_FAILED", 403, "Google email is not verified");
    }

    const user = await this.findOrCreateUser(profile, command.timezone);
    const signedInUser = await this.authSharedService.syncTimezone(user, command.timezone);
    const session = await this.authSharedService.createSession(user.id);

    return { user: presentUser(signedInUser), session };
  }

  private async findOrCreateUser(profile: GoogleProfile, timezone: string | undefined) {
    const linkedUser = await this.authRepository.findUserByGoogleId(profile.googleId);
    if (linkedUser) return linkedUser;

    const email = this.authSharedService.normalizeEmail(profile.email);
    const existing = await this.authRepository.findUserByEmail(email);

    if (existing) {
      const { accounts: _accounts, ...user } = existing;
      await this.authRepository.linkGoogleAccount(user.id, profile.googleId);
      return user;
    }

    return this.authRepository.createUserWithGoogle({
      name: profile.name,
      email,
      timezone: timezone ?? DEFAULT_TIMEZONE,
      googleId: profile.googleId,
    });
  }
}
