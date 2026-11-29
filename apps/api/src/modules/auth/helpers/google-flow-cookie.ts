import { isProduction } from "../../../env";

export const GOOGLE_FLOW_COOKIE = "ritmo_google_oauth";

const FLOW_TTL_SECONDS = 10 * 60;

export type GoogleFlow = {
  state: string;
  codeVerifier: string;
  nonce: string;
  timezone?: string;
};

export const googleFlowCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax" as const,
  path: "/api/auth/google",
  maxAge: FLOW_TTL_SECONDS,
});

export const encodeGoogleFlow = (flow: GoogleFlow) =>
  Buffer.from(JSON.stringify(flow)).toString("base64url");

export const decodeGoogleFlow = (value: unknown): GoogleFlow | undefined => {
  if (typeof value !== "string" || value.length === 0) return undefined;

  try {
    const flow = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    const isValid =
      typeof flow.state === "string" &&
      typeof flow.codeVerifier === "string" &&
      typeof flow.nonce === "string";
    return isValid ? flow : undefined;
  } catch {
    return undefined;
  }
};
