export const queryKeys = {
  me: ["me"] as const,
  resetToken: (token: string) => ["reset-token", token] as const,
};
