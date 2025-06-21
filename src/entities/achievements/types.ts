import type { ProgressType } from "../goal/types";

export type AchievementCondition =
  | { type: 'completed_goals_count'; amount: number }
  | { type: 'streak'; days: number }
  | { type: 'progress_type_completed'; progressType: ProgressType; amount: number };

// Например, “За streak”, “N целей подряд”, “3 цели progressType=days”


export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: AchievementCondition;
}

export interface UserAchievement {
  achievementId: string;
  achievedAt: string;
}
