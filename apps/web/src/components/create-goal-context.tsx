import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { CreateGoalDrawer } from "./create-goal-drawer";

type CreateGoalContextValue = {
  open: () => void;
};

const CreateGoalContext = createContext<CreateGoalContextValue | null>(null);

export const useCreateGoal = () => {
  const context = useContext(CreateGoalContext);
  if (!context) throw new Error("useCreateGoal must be used inside CreateGoalProvider");
  return context;
};

export function CreateGoalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const value = useMemo(() => ({ open: () => setIsOpen(true) }), []);

  return (
    <CreateGoalContext.Provider value={value}>
      {children}
      <CreateGoalDrawer open={isOpen} onOpenChange={setIsOpen} />
    </CreateGoalContext.Provider>
  );
}
