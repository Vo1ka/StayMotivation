// src/features/achievements/lib/checkAchievements.ts

import type { UserAchievement } from "../../entities/achievements/types";
import type { Goal } from "../../entities/goal/types";
import { ACHIEVEMENTS } from "./ListAchievements";


// storedAchievementIds -- id ачивок уже полученных пользователем (или [])
export function checkAchievements(
  goals: Goal[],
  storedAchievementIds: string[]
): UserAchievement[] {
  const completedGoalsCount = goals.filter(g => g.progress >= 100).length;
  
  const result: UserAchievement[] = [];

  for (const ach of ACHIEVEMENTS) {
    let achieved = false;

    // Только пример условия. Можно добавить больше типов и условий по мере роста проекта.
    if (
      ach.condition.type === 'completed_goals_count' &&
      completedGoalsCount >= ach.condition.amount
    ) {
      achieved = true;
    }

    // Можно сюда добавить обработку других condition.type, например streaks/habits и т.д.

    const alreadyHave = storedAchievementIds.includes(ach.id);

    // Если уже был — пропускаем, если только что добился — кладём!
    if (!alreadyHave && achieved) {
      result.push({
        achievementId: ach.id,
        achievedAt: new Date().toISOString(),
      });
    }
    // Если уже был — тоже он должен быть в списке:
    if (alreadyHave) {
      result.push({
        achievementId: ach.id,
        achievedAt: "from-profile/local", // можно дату из профиля, для моков — любое значение
      });
    }
  }

  return result;
}
