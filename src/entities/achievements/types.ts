export type AchievementCondition =
  | { type: 'completed_goals_count'; amount: number }
  | { type: 'daily_streak'; amount: number };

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
