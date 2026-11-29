import { describe, expect, it } from "bun:test";
import {
  withMarkedGoal,
  withRemovedCompletion,
} from "../../../../src/features/week/lib/optimistic-week";
import { buildGoal, buildHistoryItem, buildWeek } from "../../../setup/week-fixture";

describe("withMarkedGoal", () => {
  it("should add one completion and mark the goal as done today", () => {
    const goal = buildGoal();
    const week = buildWeek({ goals: [goal] });

    const result = withMarkedGoal(week, goal, "optimistic-goal-meditate");

    expect(result.goals[0]).toMatchObject({
      completedCount: 4,
      doneToday: true,
      isCompleted: false,
    });
  });

  it("should add a temporary item for today at the top of the history", () => {
    const goal = buildGoal();
    const week = buildWeek({ goals: [goal] });

    const result = withMarkedGoal(week, goal, "optimistic-goal-meditate");

    expect(result.history).toHaveLength(2);
    expect(result.history[0]).toMatchObject({
      id: "optimistic-goal-meditate",
      goalId: "goal-meditate",
      goalTitle: "Meditar",
      completedOn: "2026-11-26",
    });
  });

  it("should complete the goal when it reaches the frequency", () => {
    const goal = buildGoal({ completedCount: 4 });
    const week = buildWeek({ goals: [goal] });

    const result = withMarkedGoal(week, goal, "optimistic-goal-meditate");

    expect(result.goals[0]).toMatchObject({ completedCount: 5, isCompleted: true });
    expect(result.summary).toMatchObject({ completed: 5, total: 5, isClosed: true });
  });

  it("should recalculate the summary and keep the other goals", () => {
    const goal = buildGoal();
    const other = buildGoal({ id: "goal-swim", title: "Nadar", weeklyFrequency: 2 });
    const week = buildWeek({ goals: [goal, other] });

    const result = withMarkedGoal(week, goal, "optimistic-goal-meditate");

    expect(result.goals[1]).toEqual(other);
    expect(result.summary).toMatchObject({ completed: 6, total: 7, percentage: 86 });
  });
});

describe("withRemovedCompletion", () => {
  it("should remove the completion and subtract one", () => {
    const week = buildWeek();

    const result = withRemovedCompletion(week, "goal-meditate", "completion-1");

    expect(result.history).toEqual([]);
    expect(result.goals[0]?.completedCount).toBe(2);
    expect(result.summary).toMatchObject({ completed: 2, percentage: 40 });
  });

  it("should free the goal for today when the removed completion is from today", () => {
    const week = buildWeek({
      goals: [buildGoal({ doneToday: true })],
      history: [buildHistoryItem({ completedOn: "2026-11-26" })],
    });

    const result = withRemovedCompletion(week, "goal-meditate", "completion-1");

    expect(result.goals[0]?.doneToday).toBe(false);
  });

  it("should keep the goal done today when the removed completion is from another day", () => {
    const week = buildWeek({
      goals: [buildGoal({ doneToday: true })],
      history: [buildHistoryItem({ completedOn: "2026-11-25" })],
    });

    const result = withRemovedCompletion(week, "goal-meditate", "completion-1");

    expect(result.goals[0]?.doneToday).toBe(true);
  });

  it("should reopen a completed goal", () => {
    const week = buildWeek({ goals: [buildGoal({ completedCount: 5, isCompleted: true })] });

    const result = withRemovedCompletion(week, "goal-meditate", "completion-1");

    expect(result.goals[0]).toMatchObject({ completedCount: 4, isCompleted: false });
  });

  it("should never go below zero", () => {
    const week = buildWeek({ goals: [buildGoal({ completedCount: 0 })] });

    const result = withRemovedCompletion(week, "goal-meditate", "completion-1");

    expect(result.goals[0]?.completedCount).toBe(0);
  });
});
