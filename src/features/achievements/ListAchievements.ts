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
    id: 'streak_7',
    name: '7 дней подряд',
    description: 'Добавляй прогресс 7 дней без пропусков',
    icon: '🔥',
    condition: { type: 'streak', days: 7 },
  },
  {
    id: 'progress_type_days_count',
    name: '3 цели с трекингом дней',
    description: 'Заверши 3 цели с типом “дни подряд”',
    icon: '📅',
    condition: { type: 'progress_type_completed', progressType: 'days', amount: 3 }
  }
  // Ещё можно добавить streaks ...
]
