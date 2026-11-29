const goalId = "0193a5b2-7c4e-7d21-9f3a-2b1c4d5e6f70";

export const exampleUser = {
  id: "0193a5b2-1a2b-7c3d-8e4f-5a6b7c8d9e0f",
  name: "Steve Rogers",
  email: "steve@email.com",
  initials: "SR",
  timezone: "America/Sao_Paulo",
};

export const exampleGoal = {
  id: goalId,
  title: "Meditar",
  weeklyFrequency: 5,
  completedCount: 3,
  doneToday: true,
  isCompleted: false,
};

export const exampleSummary = {
  completed: 19,
  total: 32,
  percentage: 59,
  isClosed: false,
};

export const exampleCompletion = {
  id: "0193a5b3-4d5e-7f60-8a1b-2c3d4e5f6a7b",
  goalId,
  completedOn: "2026-11-26",
  completedAt: "2026-11-26T22:05:00.000Z",
};

export const exampleWeek = {
  today: "2026-11-26",
  weekStart: "2026-11-22",
  weekEnd: "2026-11-28",
  nextWeekStart: "2026-11-29",
  summary: exampleSummary,
  goals: [exampleGoal],
  history: [{ ...exampleCompletion, goalTitle: "Meditar" }],
};

export const exampleRetryAt = "2026-11-26T22:20:00.000Z";
