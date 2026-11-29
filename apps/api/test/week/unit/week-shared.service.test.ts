import { beforeEach, describe, expect, it } from "bun:test";
import { WeekSharedService } from "../../../src/modules/week/services/week-shared.service";
import { InMemoryGoalsRepository } from "../../mocks/in-memory-goals.repository";
import { InMemoryWeekRepository } from "../../mocks/in-memory-week.repository";
import { testWeek, yesterday } from "../../setup/calendar-fixture";

describe("WeekSharedService", () => {
  let weekRepository: InMemoryWeekRepository;
  let goalsRepository: InMemoryGoalsRepository;
  let weekSharedService: WeekSharedService;

  beforeEach(() => {
    weekRepository = new InMemoryWeekRepository();
    goalsRepository = new InMemoryGoalsRepository();
    weekSharedService = new WeekSharedService(weekRepository, goalsRepository);
  });

  it("should load goals and history for the given week with the summary", async () => {
    const meditate = goalsRepository.seedGoal("user-id", "Meditar", 5);
    goalsRepository.seedCompletion(meditate, "2026-11-23");
    goalsRepository.seedCompletion(meditate, yesterday);
    goalsRepository.seedCompletion(meditate, testWeek.today);
    weekRepository.history = [
      {
        id: "completion-id",
        goalId: meditate.id,
        goalTitle: "Meditar",
        completedOn: testWeek.today,
        completedAt: new Date(),
      },
    ];

    const result = await weekSharedService.loadWeek("user-id", testWeek);

    expect(result.summary).toEqual({ completed: 3, total: 5, percentage: 60, isClosed: false });
    expect(result.goals).toEqual([
      {
        id: meditate.id,
        title: "Meditar",
        weeklyFrequency: 5,
        completedCount: 3,
        doneToday: true,
        isCompleted: false,
      },
    ]);
    expect(result.history).toEqual(weekRepository.history);
    expect(weekRepository.requestedWeeks).toEqual([testWeek]);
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
