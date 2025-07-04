import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import { getFullUrl } from "../../shared/utils/getFullUrl";
import {
  useGetAllAchievementsQuery,
  useGetUserAchievementsQuery,
} from "../../features/achievements/achievementApi";
import './../../pages/DashboardPage/dashboard.css'


export default function AchievementsPage() {
  const token = useSelector((state: RootState) => state.auth.accessToken);

  // Получить каталог всех достижений
  const {
    data: allAchievements = [],
    isLoading: isLoadingAll,
    error: errorAll,
  } = useGetAllAchievementsQuery(undefined, {
    skip: !token,
  });

  // Получить ачивки текущего пользователя
  const {
    data: userAchievements = [],
    isLoading: isLoadingUser,
    error: errorUser,
  } = useGetUserAchievementsQuery(undefined, {
    skip: !token,
  });

  if (isLoadingAll || isLoadingUser) {
    return <div className="achievements__loading">Загрузка достижений...</div>;
  }

  if (errorAll || errorUser) {
    return (
      <div className="achievements__error">
        Ошибка: {(errorAll || errorUser)?.toString() || "Неизвестная ошибка"}
      </div>
    );
  }
  const sortedAchievements = [...allAchievements].sort((a, b) => {
    const aReceived = userAchievements.some(ua => ua.achievementId === a.id) ? 0 : 1;
    const bReceived = userAchievements.some(ua => ua.achievementId === b.id) ? 0 : 1;
    return aReceived - bReceived;
  });
  return (
    <section className="dashboard__section dashboard__achievements">
      <h2 className="dashboard__section-title">Достижения</h2>
      <ul className="dashboard__achievements-list" role="list">
        {allAchievements.length === 0 ? (
          <li className="dashboard__achievements-item achievement-card">
            Достижения ещё не добавлены.
          </li>
        ) : (
          sortedAchievements.map(ach => {
            const isReceived = userAchievements.some(ua => ua.achievementId === ach.id);
            return (
              <li
                key={ach.id}
                className={`dashboard__achievements-item achievement-card${isReceived ? " achievement-card--achieved" : " achievement-card--locked"}`}
                aria-disabled={!isReceived}
                tabIndex={0}
              >
                <span className="achievement-card__icon" aria-label={ach.title}>
                  {ach.iconUrl ? (
                    <img src={getFullUrl(ach.iconUrl)} alt={ach.title} />
                  ) : (
                    "🏆"
                  )}
                </span>
                <div className="achievement-card__text">
                  <span className="achievement-card__name">{ach.title}</span>
                  <p className="achievement-card__desc">{ach.description}</p>
                  {isReceived ? (
                    <span className="achievement-card__status" aria-live="polite">Получено!</span>
                  ) : (
                    <span className="achievement-card__locked">Недоступно</span>
                  )}
                </div>
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
}
