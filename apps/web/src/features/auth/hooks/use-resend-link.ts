import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { ApiError } from "../../../api/client";
import { forgotPassword } from "../api/auth";
import { readResendAvailableAt } from "../lib/confirm-email-state";
import { useCountdown } from "./use-countdown";

export const useResendLink = (email: string, initialResendAvailableAt?: string) => {
  const [resendAvailableAt, setResendAvailableAt] = useState(initialResendAvailableAt);
  const secondsLeft = useCountdown(resendAvailableAt);

  const resendMutation = useMutation({
    mutationFn: () => forgotPassword({ email }),
    onSuccess: (payload) => setResendAvailableAt(payload.resendAvailableAt),
    onError: (error) => {
      if (!(error instanceof ApiError)) return;
      if (error.code === "RESEND_COOLDOWN") {
        setResendAvailableAt(readResendAvailableAt(error.details.resendAvailableAt));
      }
    },
  });

  const apiError = resendMutation.error instanceof ApiError ? resendMutation.error : null;

  return {
    resend: () => resendMutation.mutate(),
    isPending: resendMutation.isPending,
    secondsLeft,
    resendError: apiError && apiError.code !== "RESEND_COOLDOWN" ? apiError : null,
  };
};
