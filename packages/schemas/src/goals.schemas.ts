import { z } from "zod";

export const MIN_WEEKLY_FREQUENCY = 1;
export const MAX_WEEKLY_FREQUENCY = 7;
export const DEFAULT_WEEKLY_FREQUENCY = 3;
export const MAX_GOAL_TITLE_LENGTH = 100;

const title = z
  .string({ error: "Dê um nome para a meta." })
  .trim()
  .min(1, { error: "Dê um nome para a meta." })
  .max(MAX_GOAL_TITLE_LENGTH, { error: "Use no máximo 100 caracteres." });

const weeklyFrequency = z
  .number({ error: "Escolha de 1 a 7 vezes." })
  .int({ error: "Escolha de 1 a 7 vezes." })
  .min(MIN_WEEKLY_FREQUENCY, { error: "Escolha de 1 a 7 vezes." })
  .max(MAX_WEEKLY_FREQUENCY, { error: "Escolha de 1 a 7 vezes." });

export const createGoalSchema = z.object({ title, weeklyFrequency });

export const updateGoalSchema = z
  .object({
    title: title.optional(),
    weeklyFrequency: weeklyFrequency.optional(),
  })
  .refine(
    (input) => input.title !== undefined || input.weeklyFrequency !== undefined,
    { error: "Mude o nome ou quantas vezes por semana." },
  );

export type CreateGoalDto = z.infer<typeof createGoalSchema>;
export type UpdateGoalDto = z.infer<typeof updateGoalSchema>;
