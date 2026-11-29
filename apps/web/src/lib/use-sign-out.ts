import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { signOut } from "../api/session";

export const useSignOut = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const signOutMutation = useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      queryClient.clear();
      navigate("/entrar", { replace: true });
    },
  });

  return { signOut: () => signOutMutation.mutate(), isSigningOut: signOutMutation.isPending };
};
