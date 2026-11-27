import { AppError } from "../../shared/errors/app-error";
import type { SignInCommand } from "../commands/sign-in.command";
import type { AuthRepositoryInterface } from "../interfaces/auth.interface";
import type { AuthSharedService } from "../services/auth-shared.service";

const invalidCredentials = () =>
  new AppError("INVALID_CREDENTIALS", 401, "Invalid email or password");

export class SignInHandler {
  constructor(
    private readonly authRepository: AuthRepositoryInterface,
    private readonly authSharedService: AuthSharedService,
  ) {}

  async execute(command: SignInCommand) {
    const email = this.authSharedService.normalizeEmail(command.email);
    const found = await this.authRepository.findUserByEmail(email);

    if (!found) {
      await this.authSharedService.verifyPassword(command.password, undefined);
      throw invalidCredentials();
    }

    const { accounts, ...user } = found;
    const passwordAccount = accounts.find(
      (account) => account.provider === "password",
    );

    if (!passwordAccount?.passwordHash) {
      throw new AppError(
        "GOOGLE_ONLY_ACCOUNT",
        409,
        "This account was created with Google",
      );
    }

    const isValid = await this.authSharedService.verifyPassword(
      command.password,
      passwordAccount.passwordHash,
    );

    if (!isValid) throw invalidCredentials();

    const signedInUser = await this.authSharedService.syncTimezone(
      user,
      command.timezone,
    );
    const session = await this.authSharedService.createSession(user.id);

    return { user: signedInUser, session };
  }
}
