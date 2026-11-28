export const queryKeys = {
  me: ["me"] as const,
  week: ["week"] as const,
  goals: ["goals"] as const,
  resetToken: (token: string) => ["reset-token", token] as const,
};
