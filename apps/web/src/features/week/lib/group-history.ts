import type { HistoryItemResponse } from "@ritmo/schemas";

export const groupHistory = (history: HistoryItemResponse[]) => {
  const byDay = new Map<string, HistoryItemResponse[]>();
  for (const item of history) {
    const items = byDay.get(item.completedOn);
    if (items) items.push(item);
    else byDay.set(item.completedOn, [item]);
  }
  return [...byDay.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([day, items]) => ({
      day,
      items: [...items].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
      ),
    }));
};
