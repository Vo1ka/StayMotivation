import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useGetUserAchievementsQuery } from '../../achievementApi';
import { AchievementCard } from '../AchievementCard/AchievementCard';
import dayjs from 'dayjs';
import './achievementSection.css';

const MAX_PREVIEW = 3;

export function AchievementsSection() {
  const { data: userAchievements = [], isLoading, error } = useGetUserAchievementsQuery();

  // Preview achievements
  const previewAchievements = useMemo(
    () => userAchievements.slice(0, MAX_PREVIEW),
    [userAchievements]
  );

  const hasMore = userAchievements.length > MAX_PREVIEW;
  const totalCount = userAchievements.length;

  // Loading state
  if (isLoading) {
    return (
      <section className="achievements-section">
        <div className="achievements-section__header">
          <h3 className="achievements-section__title">🏆 Достижения</h3>
        </div>
        <div className="achievements-section__loading">
          <div className="skeleton skeleton--achievement"></div>
          <div className="skeleton skeleton--achievement"></div>
          <div className="skeleton skeleton--achievement"></div>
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
          <p className="achievements-section__empty-text">
            Пока нет достижений
          </p>
          <p className="achievements-section__empty-hint">
            <Link to="/goals" className="achievements-section__empty-link">
              Поставьте цель
            </Link>
            {' '}и начинайте путь!
          </p>
        </div>
      </section>
    );
  }

  // Success state with achievements
  return (
    <section className="achievements-section">
      <div className="achievements-section__header">
        <h3 className="achievements-section__title">
          🏆 Достижения
          <span className="achievements-section__count">{totalCount}</span>
        </h3>
        {hasMore && (
          <Link to="/achievements" className="achievements-section__view-all">
            Все →
          </Link>
        )}
      </div>

      <ul className="achievements-section__list">
        {previewAchievements.map((userAch) => {
          if (!userAch.achievement) return null;

          return (
            <li key={userAch.id} className="achievements-section__item">
              <AchievementCard
                iconUrl={userAch.achievement.iconUrl}
                title={userAch.achievement.title}
                description={userAch.achievement.description}
                date={
                  userAch.achievedAt
                    ? dayjs(userAch.achievedAt).format('DD.MM.YY')
                    : undefined
                }
                status="Получено!"
              />
            </li>
          );
        })}
      </ul>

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
