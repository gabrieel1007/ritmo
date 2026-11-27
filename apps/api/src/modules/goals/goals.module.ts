import { Elysia } from "elysia";
import { authGuard } from "../auth/auth.module";
import { db } from "../shared/database";
import { completeGoalController } from "./controllers/complete-goal.controller";
import { createGoalController } from "./controllers/create-goal.controller";
import { deleteGoalController } from "./controllers/delete-goal.controller";
import { listGoalsController } from "./controllers/list-goals.controller";
import { undoCompletionController } from "./controllers/undo-completion.controller";
import { updateGoalController } from "./controllers/update-goal.controller";
import { CompleteGoalHandler } from "./handlers/complete-goal.handler";
import { CreateGoalHandler } from "./handlers/create-goal.handler";
import { DeleteGoalHandler } from "./handlers/delete-goal.handler";
import { ListGoalsHandler } from "./handlers/list-goals.handler";
import { UndoCompletionHandler } from "./handlers/undo-completion.handler";
import { UpdateGoalHandler } from "./handlers/update-goal.handler";
import { GoalsRepository } from "./repositories/goals.repository";
import { GoalsSharedService } from "./services/goals-shared.service";

const goalsRepository = new GoalsRepository(db);
const goalsSharedService = new GoalsSharedService(goalsRepository);

export const goalsModule = new Elysia({ name: "goals", prefix: "/goals" })
  .use(listGoalsController(new ListGoalsHandler(goalsRepository), authGuard))
  .use(
    createGoalController(
      new CreateGoalHandler(goalsRepository, goalsSharedService),
      authGuard,
    ),
  )
  .use(
    updateGoalController(
      new UpdateGoalHandler(goalsRepository, goalsSharedService),
      authGuard,
    ),
  )
  .use(deleteGoalController(new DeleteGoalHandler(goalsRepository), authGuard))
  .use(
    completeGoalController(
      new CompleteGoalHandler(goalsRepository, goalsSharedService),
      authGuard,
    ),
  )
  .use(
    undoCompletionController(
      new UndoCompletionHandler(goalsRepository, goalsSharedService),
      authGuard,
    ),
  );
