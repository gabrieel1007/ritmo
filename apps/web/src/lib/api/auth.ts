import type {
  ForgotPasswordDto,
  ForgotPasswordResponse,
  SignInDto,
  SignUpDto,
  UserPayload,
} from "@ritmo/schemas";
import { apiRequest } from "./client";

export const signIn = (input: SignInDto) =>
  apiRequest<UserPayload>("/auth/sign-in", { method: "POST", body: input });

export const signUp = (input: SignUpDto) =>
  apiRequest<UserPayload>("/auth/sign-up", { method: "POST", body: input });

export const forgotPassword = (input: ForgotPasswordDto) =>
  apiRequest<ForgotPasswordResponse>("/auth/password/forgot", { method: "POST", body: input });

export const signOut = () => apiRequest<void>("/auth/sign-out", { method: "POST" });
