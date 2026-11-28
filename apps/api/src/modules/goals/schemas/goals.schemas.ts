import { z } from "zod";

export const goalParamsSchema = z.object({ goalId: z.uuid() });

export const completionParamsSchema = z.object({
  goalId: z.uuid(),
  completionId: z.uuid(),
});
