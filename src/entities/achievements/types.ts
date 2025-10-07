export interface Achievement {
  id: number;
  code: string;
  title: string;
  description: string;
  iconUrl?: string | null;
  type: string;
  requirement?: any;
}

// Достижение пользователя (связь User ↔ Achievement)
export interface UserAchievement {
  id: number;
  userId: number;
  achievementId: number;
  achievedAt: string;
  progress?: number | null;
  achievement: Achievement;
}

// Для отображения (унифицированный тип)
export interface AchievementDisplay {
  id: number;
  code: string;
  title: string;
  description: string;
  iconUrl?: string | null;
  status: 'locked' | 'unlocked' | 'new';
  achievedAt?: string; // ISO date для unlocked
  progress?: number; // 0-100
  requirement?: string; // текст требования для locked
  isNew?: boolean; // достигнуто недавно
}

// Для модального окна
export interface AchievementDef {
  code: string;
  title: string;
  description: string;
  iconUrl?: string | null;
}

// Ответ от API со всеми достижениями
export interface AllAchievementsResponse {
  unlocked: UserAchievement[];
  locked: Achievement[];
}
