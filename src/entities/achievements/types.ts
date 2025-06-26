export type AchievementType = string;

export interface AchievementCondition {
  type: 'completed_goals_count' | 'streak' | 'progress_type_completed' | string;
  amount?: number;
  days?: number;
  progressType?: string;
  [key: string]: any;
}

export interface AchievementDef {
  id: number;
  code: string;
  title: string;
  description: string;
  iconUrl?: string | null;
  type: AchievementType;
  requirement?: AchievementCondition | null;
}

export interface UserAchievement extends AchievementDef{
  id: number;
  userId: number;
  achievementId: number;
  achievedAt: string; // ISO
  progress?: number | null;
  achievement?: AchievementDef;
}
