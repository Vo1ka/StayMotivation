import type { UserAchievement } from "../../../entities/achievements/types";
import { ACHIEVEMENTS } from "../ListAchievements";


export function AchievementsSection({ userAchievements }: { userAchievements: UserAchievement[] }) {
  return (
    <section className="dashboard__section dashboard__achievements">
      <h2 className="dashboard__section-title">Достижения</h2>
      <ul className="dashboard__achievements-list">
        {ACHIEVEMENTS.map(ach => {
          const isAchieved = !!userAchievements.find(ua => ua.achievementId === ach.id);
          return (
            <li
              key={ach.id}
              className={`dashboard__achievements-item achievement-card${isAchieved ? ' achievement-card--achieved' : ''}`}
            >
              <span className="achievement-card__icon">{ach.icon}</span>
              <span className="achievement-card__name">{ach.name}</span>
              <span className="achievement-card__desc">{ach.description}</span>
              {isAchieved && <span className="achievement-card__status">Получено!</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
