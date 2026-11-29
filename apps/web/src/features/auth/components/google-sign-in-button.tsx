import { useEffect, useState } from "react";
import { Button } from "../../../ui/button";
import { googleSignInUrl } from "../api/auth";
import { GoogleIcon } from "./google-icon";

export function GoogleSignInButton() {
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    const resetWhenRestored = (event: PageTransitionEvent) => {
      if (event.persisted) setIsRedirecting(false);
    };
    window.addEventListener("pageshow", resetWhenRestored);
    return () => window.removeEventListener("pageshow", resetWhenRestored);
  }, []);

  return (
    <Button
      type="button"
      variant="outline"
      icon={<GoogleIcon />}
      fullWidth
      isLoading={isRedirecting}
      loadingText="Abrindo o Google…"
      onClick={() => {
        setIsRedirecting(true);
        window.location.assign(googleSignInUrl());
      }}
    >
      Continuar com Google
    </Button>
  );
}
