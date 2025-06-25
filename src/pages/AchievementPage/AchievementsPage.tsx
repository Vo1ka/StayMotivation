import type { UserAchievement } from "../../entities/achievements/types";
import { ACHIEVEMENTS } from "../../features/achievements/ListAchievements";



export function AchievementsPage({ userAchievements }: { userAchievements: UserAchievement[] }) {
  return (
    <section className="dashboard__section dashboard__achievements">
      <h2 className="dashboard__section-title">Достижения</h2>
      <ul className="dashboard__achievements-list">
        {ACHIEVEMENTS.map(ach => {
          const userAch = userAchievements.find(ua => ua.achievementId === ach.id);
          return (
            <li
              key={ach.id}
              className={
                `dashboard__achievements-item achievement-card`
                + (userAch ? ' achievement-card--achieved' : ' achievement-card--locked')
              }
            >
              <span className="achievement-card__icon">
                {userAch ? ach.icon : "🔒"}
              </span>
              <span className="achievement-card__name">{ach.name}</span>
              <span className="achievement-card__desc">{ach.description}</span>
              {userAch
                ? <span className="achievement-card__status">Получено!</span>
                : <span className="achievement-card__locked">Недоступно</span>
              }
            </li>
          );
        })}
      </ul>
    </section>
  );
}
