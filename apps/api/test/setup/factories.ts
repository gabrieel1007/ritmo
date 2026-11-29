import { db } from "../../src/modules/shared/database";
import {
  type Goal,
  goalCompletions,
  goals,
  type NewGoal,
  type NewUser,
  users,
} from "../../src/modules/shared/database/schema";

const uniqueSuffix = () => Bun.randomUUIDv7().slice(-12);

export const createUser = async (overrides: Partial<NewUser> = {}) => {
  const [user] = await db
    .insert(users)
    .values({
      name: "Mariana Albuquerque",
      email: `user-${uniqueSuffix()}@ritmo.dev`,
      timezone: "America/Sao_Paulo",
      ...overrides,
    })
    .returning();

  return user;
};

export const createGoal = async (
  userId: string,
  overrides: Partial<Omit<NewGoal, "userId">> = {},
) => {
  const [goal] = await db
    .insert(goals)
    .values({
      userId,
      title: `Goal ${uniqueSuffix()}`,
      weeklyFrequency: 3,
      ...overrides,
    })
    .returning();

  return goal;
};

export const createCompletion = async (
  goal: Goal,
  completedOn: string,
  completedAt = new Date(`${completedOn}T12:00:00Z`),
) => {
  const [completion] = await db
    .insert(goalCompletions)
    .values({ goalId: goal.id, userId: goal.userId, completedOn, completedAt })
    .returning();

  return completion;
};
