import type { SignInDto, UserPayload } from "@ritmo/schemas";
import { apiRequest } from "./client";

export const signIn = (input: SignInDto) =>
  apiRequest<UserPayload>("/auth/sign-in", { method: "POST", body: input });
