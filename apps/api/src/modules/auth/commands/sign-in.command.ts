export class SignInCommand {
  constructor(
    readonly email: string,
    readonly password: string,
    readonly timezone: string | undefined,
    readonly clientIp: string,
  ) {}
}
