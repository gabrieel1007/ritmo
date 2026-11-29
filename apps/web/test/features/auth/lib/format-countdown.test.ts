import { describe, expect, it } from "bun:test";
import { formatCountdown } from "../../../../src/features/auth/lib/format-countdown";

describe("formatCountdown", () => {
  it("should pad the seconds with a zero", () => {
    expect(formatCountdown(5)).toBe("0:05");
  });

  it("should show seconds under a minute", () => {
    expect(formatCountdown(45)).toBe("0:45");
  });

  it("should turn 60 seconds into one minute", () => {
    expect(formatCountdown(60)).toBe("1:00");
  });

  it("should show zero", () => {
    expect(formatCountdown(0)).toBe("0:00");
  });
});
