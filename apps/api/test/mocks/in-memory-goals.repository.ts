import type { CreateGoalDto, UpdateGoalDto } from "../../src/modules/goals/schemas/goals.schemas";
import type { GoalsRepositoryInterface } from "../../src/modules/goals/interfaces/goals.interface";
import type { Goal, GoalCompletion } from "../../src/modules/shared/database/schema";
import { isWithinWeek } from "../../src/modules/shared/helpers/calendar";
import type { CalendarWeek } from "../../src/modules/shared/interfaces/calendar.interface";

export class InMemoryGoalsRepository implements GoalsRepositoryInterface {
  goals: Goal[] = [];
  completions: GoalCompletion[] = [];

  seedGoal(userId: string, title: string, weeklyFrequency = 3) {
    const now = new Date();
    const goal: Goal = {
      id: Bun.randomUUIDv7(),
      userId,
      title,
      weeklyFrequency,
      createdAt: now,
      updatedAt: now,
    };

    this.goals.push(goal);
    return goal;
  }

  seedCompletion(goal: Goal, completedOn: string) {
    const completion: GoalCompletion = {
      id: Bun.randomUUIDv7(),
      goalId: goal.id,
      userId: goal.userId,
      completedOn,
      completedAt: new Date(`${completedOn}T12:00:00Z`),
    };

    this.completions.push(completion);
    return completion;
  }

  async findOwned(userId: string, goalId: string) {
    return this.goals.find((goal) => goal.id === goalId && goal.userId === userId);
  }

  async findByTitle(userId: string, title: string, ignoreGoalId?: string) {
    return this.goals.find(
      (goal) =>
        goal.userId === userId &&
        goal.title.toLowerCase() === title.toLowerCase() &&
        goal.id !== ignoreGoalId,
    );
  }

  async create(userId: string, data: CreateGoalDto) {
    return this.seedGoal(userId, data.title, data.weeklyFrequency);
  }

  async update(userId: string, goalId: string, data: UpdateGoalDto) {
    const goal = await this.findOwned(userId, goalId);
    if (!goal) return;
    if (data.title !== undefined) goal.title = data.title;
    if (data.weeklyFrequency !== undefined) goal.weeklyFrequency = data.weeklyFrequency;
    goal.updatedAt = new Date();
  }

  async delete(userId: string, goalId: string) {
    const goal = await this.findOwned(userId, goalId);
    if (!goal) return false;

    this.goals = this.goals.filter((item) => item.id !== goalId);
    this.completions = this.completions.filter((item) => item.goalId !== goalId);
    return true;
  }

  async findProgress(userId: string, week: CalendarWeek) {
    return this.goals
      .filter((goal) => goal.userId === userId)
      .map((goal) => {
        const inWeek = this.completions.filter(
          (completion) =>
            completion.goalId === goal.id && isWithinWeek(completion.completedOn, week),
        );

        return {
          id: goal.id,
          title: goal.title,
          weeklyFrequency: goal.weeklyFrequency,
          completedCount: inWeek.length,
          doneToday: inWeek.some((completion) => completion.completedOn === week.today),
          isCompleted: inWeek.length >= goal.weeklyFrequency,
        };
      });
  }

  async countCompletionsInWeek(goalId: string, week: CalendarWeek) {
    return this.completions.filter(
      (completion) =>
        completion.goalId === goalId && isWithinWeek(completion.completedOn, week),
    ).length;
  }

  async createCompletion(userId: string, goalId: string, completedOn: string) {
    const exists = this.completions.some(
      (completion) =>
        completion.goalId === goalId && completion.completedOn === completedOn,
    );
    if (exists) return undefined;

    const completion: GoalCompletion = {
      id: Bun.randomUUIDv7(),
      goalId,
      userId,
      completedOn,
      completedAt: new Date(),
    };

    this.completions.push(completion);
    const { userId: _, ...response } = completion;
    return response;
  }

  async findCompletion(userId: string, goalId: string, completionId: string) {
    return this.completions.find(
      (completion) =>
        completion.id === completionId &&
        completion.goalId === goalId &&
        completion.userId === userId,
    );
  }

  async deleteCompletion(completionId: string) {
    this.completions = this.completions.filter((item) => item.id !== completionId);
  }
}
