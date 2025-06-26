

export type AchievementType = string;
export interface AchievementCondition {
  // Типы условий могут быть в JSON — универсальные структуры
  [key: string]: any;
  // Для примера можно задать структуры:
  type: 'completed_goals_count' | 'streak' | 'progress_type_completed' | string;
  amount?: number;
  days?: number;
  progressType?: string; // совпадает с ProgressType, но хранится строкой
}

export interface AchievementDef {
  id: number;              // соответствует id в DB
  code: string;            // уникальный код в БД (code)
  title: string;           // title
  description: string;
  iconUrl?: string | null; // iconUrl nullable
  type: AchievementType;   // type из БД
  requirement?: AchievementCondition | null; // requirement JSON | может быть null
}

export interface UserAchievement extends AchievementDef{
  achievementId: number;   // FK к Achievement.id
  achievedAt: string;      // ISO строка даты из DB (DateTime)
  progress?: number | null;      // прогресс если есть (например, 30%)
  achievement?: AchievementDef;  // опционально: вложенный объект ачивки для удобства
}
