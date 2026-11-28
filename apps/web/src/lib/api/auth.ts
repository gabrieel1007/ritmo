import type { SignInDto, SignUpDto, UserPayload } from "@ritmo/schemas";
import { apiRequest } from "./client";

export const signIn = (input: SignInDto) =>
  apiRequest<UserPayload>("/auth/sign-in", { method: "POST", body: input });

export const signUp = (input: SignUpDto) =>
  apiRequest<UserPayload>("/auth/sign-up", { method: "POST", body: input });
