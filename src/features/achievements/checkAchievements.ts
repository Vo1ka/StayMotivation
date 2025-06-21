import type { UserAchievement } from "../../entities/achievements/types";
import type { Goal, ProgressType } from "../../entities/goal/types";
import { countGoalStreak } from "./countGoalStreak";
import { ACHIEVEMENTS } from "./ListAchievements";

export function checkAchievements(
  goals: Goal[],
  alreadyGot: string[]
): UserAchievement[] {
  const completedGoals = goals.filter(g => g.steps.reduce((sum, s) => sum + s.progressValue, 0) >= g.targetValue);
  const completedGoalsCount = completedGoals.length;

  // считаем streak для каждого progressType
  const streaks: Record<ProgressType, number> = {
    quantity: 0, days: 0, subtasks: 0, duration: 0
  };
  for (const g of goals) {
    if (g.progressType === "days") {
      streaks.days = Math.max(streaks.days, countGoalStreak(g));
    }
  }

  const completedByType = (progressType: ProgressType) =>
    completedGoals.filter(g => g.progressType === progressType).length;

  const result: UserAchievement[] = [];
  for (const ach of ACHIEVEMENTS) {
    if (alreadyGot.includes(ach.id)) {
      result.push({ achievementId: ach.id, achievedAt: "before_now" });
      continue;
    }

    const cond = ach.condition;
    let achieved = false;
    if (cond.type === "completed_goals_count" && completedGoalsCount >= cond.amount) achieved = true;
    if (cond.type === "streak" && streaks.days >= cond.days) achieved = true;
    if (cond.type === "progress_type_completed"
      && completedByType(cond.progressType) >= cond.amount) achieved = true;

    if (achieved) {
      result.push({
        achievementId: ach.id,
        achievedAt: new Date().toISOString()
      });
    }
  }
  return result;
}
