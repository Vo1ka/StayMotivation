import { Link } from "react-router-dom";
import { useGetUserAchievementsQuery } from "../achievementApi";

export function AchievementsSection() {
  const { data: userAchievements = [], isLoading, error } = useGetUserAchievementsQuery();

  if (isLoading) {
    return (
      <section className="dashboard__section dashboard__achievements">
        <h2 className="dashboard__section-title">Достижения</h2>
        <div>Загрузка достижений...</div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="dashboard__section dashboard__achievements">
        <h2 className="dashboard__section-title">Достижения</h2>
        <div style={{ color: 'red' }}>Ошибка загрузки достижений</div>
      </section>
    );
  }

  if (userAchievements.length === 0) {
    return (
      <section className="dashboard__section dashboard__achievements">
        <h2 className="dashboard__section-title">Достижения</h2>
        <ul className="dashboard__achievements-list">
          <li className="dashboard__achievements-item achievement-card">
            <span>Пока у вас нет достижений.</span>{" "}
            <Link to="/goals">Поставьте цель</Link> и начинайте путь!
          </li>
        </ul>
      </section>
    );
  }

  return (
    <section className="dashboard__section dashboard__achievements">
      <h2 className="dashboard__section-title">Достижения</h2>
      <ul className="dashboard__achievements-list">
        {userAchievements.map((ach) => (
          <li
            key={ach.id}
            className="dashboard__achievements-item achievement-card achievement-card--achieved"
          >
            <span className="achievement-card__icon">
              {ach.iconUrl || "🏆"}
            </span>
            <span className="achievement-card__name">
              {ach.title || ach.id}
            </span>
            <span className="achievement-card__desc">{ach.description}</span>
            <span className="achievement-card__status">Получено!</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
