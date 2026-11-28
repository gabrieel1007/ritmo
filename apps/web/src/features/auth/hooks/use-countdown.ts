import { useEffect, useState } from "react";

const secondsUntil = (targetIso?: string) => {
  if (!targetIso) return 0;
  const difference = Date.parse(targetIso) - Date.now();
  return Number.isNaN(difference) ? 0 : Math.max(0, Math.ceil(difference / 1000));
};

export const useCountdown = (targetIso?: string) => {
  const [secondsLeft, setSecondsLeft] = useState(() => secondsUntil(targetIso));

  useEffect(() => {
    const initial = secondsUntil(targetIso);
    setSecondsLeft(initial);
    if (initial <= 0) return;

    const interval = setInterval(() => {
      const remaining = secondsUntil(targetIso);
      setSecondsLeft(remaining);
      if (remaining <= 0) clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }, [targetIso]);

  return secondsLeft;
};
