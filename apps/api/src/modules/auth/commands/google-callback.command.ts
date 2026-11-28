export class GoogleCallbackCommand {
  constructor(
    readonly code: string,
    readonly codeVerifier: string,
    readonly nonce: string,
    readonly timezone: string | undefined,
  ) {}
}
