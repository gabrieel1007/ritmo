import type { SignOutCommand } from "../commands/sign-out.command";
import type { IAuthRepository } from "../interfaces/auth.interface";

export class SignOutHandler {
  constructor(private readonly authRepository: IAuthRepository) {}

  execute(command: SignOutCommand) {
    return this.authRepository.deleteSession(command.sessionId);
  }
}
