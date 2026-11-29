import { describe, expect, it } from "bun:test";
import { resolveClientIp } from "../../../src/modules/auth/helpers/client-ip";

describe("resolveClientIp", () => {
  it("should use the connection IP when the proxy is not trusted", () => {
    const ip = resolveClientIp({
      forwardedFor: "203.0.113.7",
      connectionIp: "172.18.0.3",
      trustProxy: false,
    });

    expect(ip).toBe("172.18.0.3");
  });

  it("should use the forwarded IP when the proxy is trusted", () => {
    const ip = resolveClientIp({
      forwardedFor: "203.0.113.7",
      connectionIp: "172.18.0.3",
      trustProxy: true,
    });

    expect(ip).toBe("203.0.113.7");
  });

  it("should use the last forwarded IP, added by the nearest proxy", () => {
    const ip = resolveClientIp({
      forwardedFor: "198.51.100.1, 203.0.113.7",
      connectionIp: "172.18.0.3",
      trustProxy: true,
    });

    expect(ip).toBe("203.0.113.7");
  });

  it("should fall back to the connection IP when the forwarded header is empty", () => {
    const ip = resolveClientIp({
      forwardedFor: " , ",
      connectionIp: "172.18.0.3",
      trustProxy: true,
    });

    expect(ip).toBe("172.18.0.3");
  });

  it("should return unknown when no IP is available", () => {
    const ip = resolveClientIp({
      forwardedFor: null,
      connectionIp: undefined,
      trustProxy: true,
    });

    expect(ip).toBe("unknown");
  });
});
