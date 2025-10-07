import { api } from '../../shared/api/baseApi';
import type {
  UserAchievement,
  Achievement,
  AllAchievementsResponse,
  AchievementDisplay,
} from '../../entities/achievements/types';

export const achievementsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getUserAchievements: builder.query<UserAchievement[], void>({
      query: () => '/achievements',
      providesTags: [{ type: 'Achievements', id: 'USER' }],
    }),

    getAllAchievements: builder.query<AllAchievementsResponse, void>({
      query: () => '/achievements/all',
      providesTags: [{ type: 'Achievements', id: 'ALL' }],
    }),

    getAchievementsByUserId: builder.query<UserAchievement[], number>({
      query: (userId) => `/achievements/user/${userId}`,
      providesTags: (_result, _error, userId) => [
        { type: 'Achievements', id: userId },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetUserAchievementsQuery,
  useGetAllAchievementsQuery,
  useGetAchievementsByUserIdQuery,
} = achievementsApi;

// ==========================================
// ХЕЛПЕРЫ ДЛЯ ПРЕОБРАЗОВАНИЯ
// ==========================================

/**
 * Преобразует UserAchievement в AchievementDisplay (unlocked)
 */
export function mapUserAchievementToDisplay(
  userAchievement: UserAchievement
): AchievementDisplay {
  const isNew = isRecentlyAchieved(userAchievement.achievedAt);

  return {
    id: userAchievement.achievement.id,
    code: userAchievement.achievement.code,
    title: userAchievement.achievement.title,
    description: userAchievement.achievement.description,
    iconUrl: userAchievement.achievement.iconUrl,
    status: isNew ? 'new' : 'unlocked',
    achievedAt: userAchievement.achievedAt,
    progress: 100,
    isNew,
  };
}

/**
 * Преобразует Achievement в AchievementDisplay (locked)
 */
export function mapAchievementToDisplay(
  achievement: Achievement,
  progress: number = 0
): AchievementDisplay {
  return {
    id: achievement.id,
    code: achievement.code,
    title: achievement.title,
    description: achievement.description,
    iconUrl: achievement.iconUrl,
    status: 'locked',
    achievedAt: undefined, // locked достижения не имеют даты
    progress,
    requirement: getRequirementText(achievement),
    isNew: false,
  };
}

/**
 * Основная функция для преобразования списка достижений
 */
export function mapToAchievementDisplay(
  userAchievements: UserAchievement[],
  allAchievements?: Achievement[]
): AchievementDisplay[] {
  // Преобразуем полученные достижения
  const unlocked: AchievementDisplay[] = userAchievements.map(
    mapUserAchievementToDisplay
  );

  // Если есть список всех достижений, добавляем заблокированные
  if (allAchievements) {
    const unlockedCodes = new Set(
      userAchievements.map((ua) => ua.achievement.code)
    );

    const locked: AchievementDisplay[] = allAchievements
      .filter((a) => !unlockedCodes.has(a.code))
      .map((a) => mapAchievementToDisplay(a));

    return [...unlocked, ...locked];
  }

  return unlocked;
}

/**
 * Проверка "новизны" достижения (за последние 24 часа)
 */
function isRecentlyAchieved(achievedAt: string): boolean {
  const achievedDate = new Date(achievedAt);
  const now = new Date();
  const diff = now.getTime() - achievedDate.getTime();
  const hours = diff / (1000 * 60 * 60);
  return hours < 24;
}

/**
 * Генерация текста требования для достижения
 */
function getRequirementText(achievement: Achievement): string {
  if (!achievement.requirement) return achievement.description;

  const req = achievement.requirement;

  // Примеры условий
  if (achievement.type === 'goal_count') {
    return `Создайте ${req.count} ${pluralize(req.count, 'цель', 'цели', 'целей')}`;
  }
  if (achievement.type === 'streak') {
    return `Достигните стрика ${req.days} ${pluralize(req.days, 'день', 'дня', 'дней')}`;
  }
  if (achievement.type === 'completion') {
    return `Завершите ${req.count} ${pluralize(req.count, 'цель', 'цели', 'целей')}`;
  }
  if (achievement.type === 'sphere_completion') {
    const sphereNames: Record<string, string> = {
      sport: 'спорте',
      education: 'образовании',
      hobby: 'хобби',
      work: 'работе',
      finance: 'финансах',
      health: 'здоровье',
      relationships: 'отношениях',
    };
    const sphereName = sphereNames[req.sphere] || req.sphere;
    return `Завершите ${req.count} ${pluralize(req.count, 'цель', 'цели', 'целей')} в ${sphereName}`;
  }
  if (achievement.type === 'leaderboard') {
    return `Попадите в топ-${req.position} лидерборда`;
  }
  if (achievement.type === 'special') {
    if (req.time === 'before_6am') return 'Добавьте шаг до 6:00 утра';
    if (req.time === 'after_11pm') return 'Добавьте шаг после 23:00';
    if (req.weekend) return 'Завершите цель в выходные';
  }

  return achievement.description;
}

/**
 * Плюрализация для русского языка
 */
function pluralize(count: number, one: string, few: string, many: string): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}
