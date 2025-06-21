import type { Goal } from "../../../entities/goal/types";

export async function createGoal(data: Omit<Goal, 'id' | 'steps' | 'progress' | 'createdAt'>) {
  const resp = await fetch("/api/goals", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!resp.ok) throw new Error("Ошибка при создании цели");
  return await resp.json() as Goal;
}
