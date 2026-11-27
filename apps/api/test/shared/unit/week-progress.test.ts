import { describe, expect, it } from "bun:test";
import { summarizeWeek } from "../../../src/modules/shared/helpers/week-progress";
import type { GoalProgressResponse } from "../../../src/modules/shared/interfaces/responses.interface";

const goal = (
  weeklyFrequency: number,
  completedCount: number,
): GoalProgressResponse => ({
  id: Bun.randomUUIDv7(),
  title: "Goal",
  weeklyFrequency,
  completedCount,
  doneToday: false,
  isCompleted: completedCount >= weeklyFrequency,
});

describe("summarizeWeek", () => {
  it("should return zero when there are no goals", () => {
    expect(summarizeWeek([])).toEqual({
      completed: 0,
      total: 0,
      percentage: 0,
      isClosed: false,
    });
  });

  it("should sum the frequencies and round the percentage", () => {
    const summary = summarizeWeek([goal(5, 3), goal(4, 2), goal(7, 4), goal(16, 10)]);

    expect(summary).toEqual({ completed: 19, total: 32, percentage: 59, isClosed: false });
  });

  it("should not count more completions than the weekly frequency", () => {
    const summary = summarizeWeek([goal(2, 3), goal(4, 0)]);

    expect(summary.completed).toBe(2);
    expect(summary.percentage).toBe(33);
  });

  it("should close the week when every goal is completed", () => {
    const summary = summarizeWeek([goal(5, 5), goal(1, 1)]);

    expect(summary).toEqual({ completed: 6, total: 6, percentage: 100, isClosed: true });
  });
});
