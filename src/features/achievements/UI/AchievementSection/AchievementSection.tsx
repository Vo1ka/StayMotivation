import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useGetUserAchievementsQuery } from '../../achievementApi';
import { AchievementCard } from '../AchievementCard/AchievementCard';
import { mapUserAchievementToDisplay } from '../../achievementApi';
import dayjs from 'dayjs';
import './achievementSection.css';

const MAX_PREVIEW = 3;

export function AchievementsSection() {
  const { data: userAchievements = [], isLoading, error } = useGetUserAchievementsQuery();

  // Преобразуем в AchievementDisplay
  const achievements = useMemo(
    () => userAchievements.map(mapUserAchievementToDisplay),
    [userAchievements]
  );

  // Preview achievements
  const previewAchievements = useMemo(
    () => achievements.slice(0, MAX_PREVIEW),
    [achievements]
  );

  const hasMore = achievements.length > MAX_PREVIEW;
  const totalCount = achievements.length;

  // Loading state
  if (isLoading) {
    return (
      <section className="achievements-section">
        <div className="achievements-section__header">
          <h3 className="achievements-section__title">🏆 Достижения</h3>
        </div>
        <div className="achievements-section__loading">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton skeleton--achievement" />
          ))}
        </div>
      </section>
    );
  }

  // Error state
  if (error) {
    return (
      <section className="achievements-section">
        <div className="achievements-section__header">
          <h3 className="achievements-section__title">🏆 Достижения</h3>
        </div>
        <div className="achievements-section__error">
          <span className="achievements-section__error-icon">⚠️</span>
          <p>Не удалось загрузить достижения</p>
        </div>
      </section>
    );
  }

  // Empty state
  if (totalCount === 0) {
    return (
      <section className="achievements-section">
        <div className="achievements-section__header">
          <h3 className="achievements-section__title">🏆 Достижения</h3>
        </div>
        <div className="achievements-section__empty">
          <span className="achievements-section__empty-icon">🏅</span>
          <p className="achievements-section__empty-text">Пока нет достижений</p>
          <p className="achievements-section__empty-hint">
            <Link to="/goals" className="achievements-section__empty-link">
              Поставьте цель
            </Link>
            {' '}и начинайте путь к первому достижению!
          </p>
        </div>
      </section>
    );
  }

  // Success state
  return (
    <section className="achievements-section">
      <div className="achievements-section__header">
        <h3 className="achievements-section__title">
          🏆 Достижения
          {totalCount > 0 && (
            <span className="achievements-section__count">{totalCount}</span>
          )}
        </h3>
        {hasMore && (
          <Link to="/achievements" className="achievements-section__view-all">
            Все →
          </Link>
        )}
      </div>

      <AnimatePresence mode="popLayout">
        <ul className="achievements-section__list">
          {previewAchievements.map((achievement) => (
            <motion.li
              key={achievement.id}
              className="achievements-section__item"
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
            </motion.li>
          ))}
        </ul>
      </AnimatePresence>

      {hasMore && (
        <div className="achievements-section__footer">
          <Link to="/achievements" className="achievements-section__more-btn">
            Смотреть все достижения ({totalCount})
          </Link>
        </div>
      )}
    </section>
  );
}
