import dayjs from 'dayjs';
import { useState } from 'react';
import { useGetUserAchievementsQuery } from '../../achievementApi';
import { AchievementCard } from '../AchievementCard/AchievementCard';
import './achievementSection.css'
const MAX_ACHIEVEMENTS_PREVIEW = 3;

export function AchievementsSection() {
  const { data: userAchievements = [], isLoading, error } = useGetUserAchievementsQuery();

  // Для будущей навигации на страницу всех достижений
  // const navigate = useNavigate(); // если используешь react-router
  // const goToAll = () => navigate("/achievements");

  const achievementsToShow = userAchievements.slice(0, MAX_ACHIEVEMENTS_PREVIEW);
  const hasMore = userAchievements.length > MAX_ACHIEVEMENTS_PREVIEW;

  return (
    <section className="dashboard__section dashboard__achievements">
      <h2 className="dashboard__section-title">Мои достижения</h2>

      {isLoading && <div>Загрузка достижений...</div>}
      {error && <div className="dashboard__achievements-error">Ошибка загрузки достижений</div>}

      {!isLoading && !error && (
        <>
          <ul className="dashboard__achievements-list">
           {userAchievements.map((ach) =>
            ach.achievement ? (
              <li key={ach.id}>
                <AchievementCard
                  iconUrl={ach.achievement.iconUrl}
                  title={ach.achievement.title}
                  description={ach.achievement.description}
                  date={ach.achievedAt ? dayjs(ach.achievedAt).format("DD.MM.YY") : undefined}
                  status="Получено!"
                />
                </li>
              ) : null
            )}

          </ul>
          {hasMore && (
            <div className="dashboard__achievements-more">
              <a
                href="/achievements"
                // onClick={(e) => {e.preventDefault(); goToAll();}}
                className="dashboard__achievements-more-btn"
              >
                Смотреть все достижения →
              </a>
            </div>
          )}
        </>
      )}
    </section>
  );
}
