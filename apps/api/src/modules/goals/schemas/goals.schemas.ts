import { z } from "zod";

const title = z.string().trim().min(1).max(100);

const weeklyFrequency = z.number().int().min(1).max(7);

export const createGoalSchema = z.object({ title, weeklyFrequency });

export const updateGoalSchema = z
  .object({
    title: title.optional(),
    weeklyFrequency: weeklyFrequency.optional(),
  })
  .refine(
    (input) => input.title !== undefined || input.weeklyFrequency !== undefined,
    { message: "Provide title or weeklyFrequency" },
  );

export const goalParamsSchema = z.object({ goalId: z.uuid() });

export const completionParamsSchema = z.object({
  goalId: z.uuid(),
  completionId: z.uuid(),
});

export type CreateGoalDto = z.infer<typeof createGoalSchema>;
export type UpdateGoalDto = z.infer<typeof updateGoalSchema>;
