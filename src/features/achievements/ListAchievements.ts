import type { AchievementDef } from "../../entities/achievements/types";

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_goal',
    name: 'Первая цель!',
    description: 'Выполни первую цель',
    icon: '🏆',
    condition: { type: 'completed_goals_count', amount: 1 },
  },
  {
    id: 'ten_goals',
    name: '10 закрытых целей',
    description: 'Закрой 10 целей',
    icon: '🏅',
    condition: { type: 'completed_goals_count', amount: 10 },
  },
  {
    id: 'hundred_goals',
    name: '100 закрытых целей',
    description: 'Закрой 100 целей',
    icon: '🥇',
    condition: { type: 'completed_goals_count', amount: 100 },
  },
  // Ещё можно добавить streaks ...
]
