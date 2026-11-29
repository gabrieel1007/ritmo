import { env } from "../../../env";

type ClientIpSource = {
  forwardedFor: string | null | undefined;
  connectionIp: string | undefined;
  trustProxy?: boolean;
};

const UNKNOWN_IP = "unknown";

const lastForwardedIp = (forwardedFor: string | null | undefined) =>
  forwardedFor
    ?.split(",")
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0)
    .at(-1);

export const resolveClientIp = ({
  forwardedFor,
  connectionIp,
  trustProxy = env.TRUST_PROXY,
}: ClientIpSource) => {
  const forwardedIp = trustProxy ? lastForwardedIp(forwardedFor) : undefined;
  return forwardedIp ?? connectionIp ?? UNKNOWN_IP;
};
