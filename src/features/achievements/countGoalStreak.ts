import dayjs from "dayjs";
import type { Goal } from "../../entities/goal/types";
export function countGoalStreak(goal: Goal): number {
  // Например, считаем сколько дней подряд были добавлены шаги (упростим: хотя бы 1 шаг в день)
  const uniqueDays = Array.from(new Set(goal.steps.map(step => dayjs(step.date).format("YYYY-MM-DD")))).sort();
  let streak = 1, maxStreak = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    if (dayjs(uniqueDays[i]).diff(dayjs(uniqueDays[i - 1]), "day") === 1) {
      streak++;
      if (streak > maxStreak) maxStreak = streak;
    } else {
      streak = 1;
    }
  }
  return maxStreak;
}