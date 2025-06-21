import { Link } from "react-router-dom";
import type { UserAchievement } from "../../../entities/achievements/types";
import { ACHIEVEMENTS } from "../ListAchievements";


export function AchievementsSection({ userAchievements }: { userAchievements: UserAchievement[] }) {
  // отображаем только те, что реально получены
  const achieved = ACHIEVEMENTS.filter(ach =>
    userAchievements.find(ua => ua.achievementId === ach.id)
  );

  return (
    <section className="dashboard__section dashboard__achievements">
      <h2 className="dashboard__section-title">Достижения</h2>
      <ul className="dashboard__achievements-list">
        {achieved.length === 0 && (
          <li className="dashboard__achievements-item achievement-card">
            <span>Достижения будут появляться здесь по мере ваших успехов!</span>
            <Link to={'/achievements'}>Показать все</Link>
          </li>
        )}
        {achieved.map(ach => (
          <li key={ach.id} className="dashboard__achievements-item achievement-card achievement-card--achieved">
            <span className="achievement-card__icon">{ach.icon}</span>
            <span className="achievement-card__name">{ach.name}</span>
            <span className="achievement-card__desc">{ach.description}</span>
            <span className="achievement-card__status">Получено!</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

