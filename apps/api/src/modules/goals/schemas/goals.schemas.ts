import { z } from "zod";

export { createGoalSchema, updateGoalSchema } from "@ritmo/schemas";
export type { CreateGoalDto, UpdateGoalDto } from "@ritmo/schemas";

export const goalParamsSchema = z.object({ goalId: z.uuid() });

export const completionParamsSchema = z.object({
  goalId: z.uuid(),
  completionId: z.uuid(),
});
