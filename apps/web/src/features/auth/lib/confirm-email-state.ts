export type ConfirmEmailState = {
  email: string;
  resendAvailableAt?: string;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export const readResendAvailableAt = (value: unknown) =>
  typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : undefined;

export const parseConfirmEmailState = (state: unknown): ConfirmEmailState | null => {
  if (!isRecord(state) || typeof state.email !== "string" || state.email === "") return null;
  return { email: state.email, resendAvailableAt: readResendAvailableAt(state.resendAvailableAt) };
};
