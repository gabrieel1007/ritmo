import { beforeEach, describe, expect, it } from "bun:test";
import { WeekSharedService } from "../../../src/modules/week/services/week-shared.service";
import { testWeek } from "../../setup/calendar-fixture";
import { InMemoryWeekRepository } from "../../mocks/in-memory-week.repository";

describe("WeekSharedService", () => {
  let weekRepository: InMemoryWeekRepository;
  let weekSharedService: WeekSharedService;

  beforeEach(() => {
    weekRepository = new InMemoryWeekRepository();
    weekSharedService = new WeekSharedService(weekRepository);
  });

  it("should load goals and history for the given week with the summary", async () => {
    weekRepository.goalsProgress = [
      {
        id: "goal-id",
        title: "Meditar",
        weeklyFrequency: 5,
        completedCount: 3,
        doneToday: true,
        isCompleted: false,
      },
    ];
    weekRepository.history = [
      {
        id: "completion-id",
        goalId: "goal-id",
        goalTitle: "Meditar",
        completedOn: testWeek.today,
        completedAt: new Date(),
      },
    ];

    const result = await weekSharedService.loadWeek("user-id", testWeek);

    expect(result.summary).toEqual({ completed: 3, total: 5, percentage: 60, isClosed: false });
    expect(result.goals).toEqual(weekRepository.goalsProgress);
    expect(result.history).toEqual(weekRepository.history);
    expect(weekRepository.requestedWeeks).toEqual([testWeek, testWeek]);
  });

  it("should return an empty week", async () => {
    const result = await weekSharedService.loadWeek("user-id", testWeek);

    expect(result).toEqual({
      summary: { completed: 0, total: 0, percentage: 0, isClosed: false },
      goals: [],
      history: [],
    });
  });
});
