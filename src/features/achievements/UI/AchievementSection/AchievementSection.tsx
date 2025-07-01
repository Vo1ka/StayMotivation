
import dayjs from "dayjs";
import { useGetUserAchievementsQuery } from "../../achievementApi";
import { AchievementCard } from "../AchievementCard/AchievementCard";


const MAX_ACHIEVEMENTS_PREVIEW = 3;

export function AchievementsSection() {
  const { data: userAchievements = [], isLoading, error } = useGetUserAchievementsQuery();

  const achievementsToShow = userAchievements.slice(0, MAX_ACHIEVEMENTS_PREVIEW);
  const hasMore = userAchievements.length > MAX_ACHIEVEMENTS_PREVIEW;

  return (
    <section className="dashboard__block dashboard__achievements">
      {isLoading && <div>Загрузка достижений...</div>}
      {error && <div className="dashboard__achievements-error">Ошибка загрузки достижений</div>}

      {!isLoading && !error && (
        <>
          <ul className="dashboard__achievements-list">
            {userAchievements.length === 0 ? (
              <li className="dashboard__achievements-empty">
                <span>Пока у вас нет достижений.</span>
                <a href="/goals" className="dashboard__achievements-empty-link">Поставьте цель</a> и начинайте путь!
              </li>
            ) : (
              achievementsToShow.map((ach) =>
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
              )
            )}
          </ul>
          {hasMore && (
            <div className="dashboard__achievements-more">
              <a href="/achievements" className="dashboard__achievements-more-btn">
                Смотреть все достижения →
              </a>
            </div>
          )}
        </>
      )}
    </section>
  );
}
