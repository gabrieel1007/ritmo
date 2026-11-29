import { describe, expect, it } from "bun:test";
import {
  parseConfirmEmailState,
  readResendAvailableAt,
} from "../../../../src/features/auth/lib/confirm-email-state";

describe("parseConfirmEmailState", () => {
  it("should read the email and the resend date", () => {
    const state = { email: "steve@email.com", resendAvailableAt: "2026-11-26T12:01:00.000Z" };

    expect(parseConfirmEmailState(state)).toEqual(state);
  });

  it("should drop an invalid resend date", () => {
    const state = { email: "steve@email.com", resendAvailableAt: "not a date" };

    expect(parseConfirmEmailState(state)).toEqual({
      email: "steve@email.com",
      resendAvailableAt: undefined,
    });
  });

  it("should return null without an email", () => {
    expect(parseConfirmEmailState({ email: "" })).toBeNull();
    expect(parseConfirmEmailState({ resendAvailableAt: "2026-11-26T12:01:00.000Z" })).toBeNull();
  });

  it("should return null for a state that is not an object", () => {
    expect(parseConfirmEmailState(null)).toBeNull();
    expect(parseConfirmEmailState("steve@email.com")).toBeNull();
  });
});

describe("readResendAvailableAt", () => {
  it("should accept only date strings", () => {
    expect(readResendAvailableAt("2026-11-26T12:01:00.000Z")).toBe("2026-11-26T12:01:00.000Z");
    expect(readResendAvailableAt(1_764_158_460_000)).toBeUndefined();
    expect(readResendAvailableAt("tomorrow")).toBeUndefined();
  });
});
