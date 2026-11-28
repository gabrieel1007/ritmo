const toBase64Url = (bytes: Uint8Array) => Buffer.from(bytes).toString("base64url");

export const createRandomValue = () => toBase64Url(crypto.getRandomValues(new Uint8Array(32)));

export const createCodeChallenge = (codeVerifier: string) =>
  toBase64Url(new Bun.CryptoHasher("sha256").update(codeVerifier).digest());
