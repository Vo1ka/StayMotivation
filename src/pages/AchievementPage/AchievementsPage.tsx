// pages/AchievementsPage.tsx

import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGetAllAchievementsQuery, useGetUserAchievementsQuery } from '../../features/achievements/achievementApi';
import { mapToAchievementDisplay } from '../../features/achievements/achievementApi';
import dayjs from 'dayjs';
import './AchievementsPage.css';
import { AchievementCard } from '../../features/achievements/UI/AchievementCard/AchievementCard';

export default function AchievementsPage() {
  const { data: allAchievementsData, isLoading: isLoadingAll, error: errorAll } = useGetAllAchievementsQuery();
  const { data: userAchievements = [], isLoading: isLoadingUser, error: errorUser } = useGetUserAchievementsQuery();

  // Преобразуем данные
  const achievements = useMemo(() => {
    if (!allAchievementsData) return [];

    // Проверяем структуру ответа
    const allAchievements = Array.isArray(allAchievementsData)
      ? allAchievementsData
      : allAchievementsData.locked || [];

    return mapToAchievementDisplay(userAchievements, allAchievements);
  }, [allAchievementsData, userAchievements]);

  // Группируем по статусу
  const { unlocked, locked } = useMemo(() => {
    return {
      unlocked: achievements.filter(a => a.status === 'unlocked' || a.status === 'new'),
      locked: achievements.filter(a => a.status === 'locked'),
    };
  }, [achievements]);

  const isLoading = isLoadingAll || isLoadingUser;
  const error = errorAll || errorUser;

  // Loading state
  if (isLoading) {
    return (
      <div className="achievements-page">
        <header className="achievements-page__header">
          <h1 className="achievements-page__title">🏆 Достижения</h1>
        </header>
        <div className="achievements-page__loading">
          <div className="achievements-grid">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="skeleton skeleton--achievement-card" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="achievements-page">
        <header className="achievements-page__header">
          <h1 className="achievements-page__title">🏆 Достижения</h1>
        </header>
        <div className="achievements-page__error">
          <span className="achievements-page__error-icon">⚠️</span>
          <p>Не удалось загрузить достижения</p>
          <p className="achievements-page__error-detail">
            {error.toString()}
          </p>
        </div>
      </div>
    );
  }

  // Empty state
  if (achievements.length === 0) {
    return (
      <div className="achievements-page">
        <header className="achievements-page__header">
          <h1 className="achievements-page__title">🏆 Достижения</h1>
        </header>
        <div className="achievements-page__empty">
          <span className="achievements-page__empty-icon">🏅</span>
          <p className="achievements-page__empty-text">
            Достижения ещё не добавлены
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="achievements-page">
      <header className="achievements-page__header">
        <h1 className="achievements-page__title">
          🏆 Достижения
          <span className="achievements-page__count">
            {unlocked.length} / {achievements.length}
          </span>
        </h1>
        <p className="achievements-page__subtitle">
          Отслеживайте свой прогресс и открывайте новые награды
        </p>
      </header>

      {/* Unlocked achievements */}
      {unlocked.length > 0 && (
        <section className="achievements-page__section">
          <h2 className="achievements-page__section-title">
            ✅ Получено ({unlocked.length})
          </h2>
          <AnimatePresence mode="popLayout">
            <div className="achievements-grid">
              {unlocked.map((achievement) => (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  layout
                >
                  <AchievementCard
                    iconUrl={achievement.iconUrl}
                    title={achievement.title}
                    description={achievement.description}
                    date={
                      achievement.achievedAt
                        ? dayjs(achievement.achievedAt).format('DD.MM.YY')
                        : undefined
                    }
                    status={achievement.status}
                    isNew={achievement.isNew}
                  />
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        </section>
      )}

      {/* Locked achievements */}
      {locked.length > 0 && (
        <section className="achievements-page__section">
          <h2 className="achievements-page__section-title">
            🔒 Недоступные ({locked.length})
          </h2>
          <div className="achievements-grid">
            {locked.map((achievement) => (
              <AchievementCard
                key={achievement.id}
                iconUrl={achievement.iconUrl}
                title={achievement.title}
                description={achievement.description}
                status={achievement.status}
                progress={achievement.progress}
                requirement={achievement.requirement}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
