import type { CalendarWeek, CompletionResponse, CreateGoalDto, GoalProgressResponse, UpdateGoalDto } from "@ritmo/schemas";
import type { Goal, GoalCompletion } from "../../shared/database/schema";

export interface GoalsRepositoryInterface {
  findOwned(userId: string, goalId: string): Promise<Goal | undefined>;
  findByTitle(
    userId: string,
    title: string,
    ignoreGoalId?: string,
  ): Promise<Goal | undefined>;
  create(userId: string, data: CreateGoalDto): Promise<Goal>;
  update(userId: string, goalId: string, data: UpdateGoalDto): Promise<void>;
  delete(userId: string, goalId: string): Promise<boolean>;
  findProgress(userId: string, week: CalendarWeek): Promise<GoalProgressResponse[]>;
  countCompletionsInWeek(goalId: string, week: CalendarWeek): Promise<number>;
  createCompletion(
    userId: string,
    goalId: string,
    completedOn: string,
  ): Promise<CompletionResponse | undefined>;
  findCompletion(
    userId: string,
    goalId: string,
    completionId: string,
  ): Promise<GoalCompletion | undefined>;
  deleteCompletion(completionId: string): Promise<void>;
}
