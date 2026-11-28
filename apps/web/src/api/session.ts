import { apiRequest } from "./client";

export const signOut = () => apiRequest<void>("/auth/sign-out", { method: "POST" });
