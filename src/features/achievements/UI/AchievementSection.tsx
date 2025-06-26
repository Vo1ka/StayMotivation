import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { UserAchievement } from "../../../entities/achievements/types";
interface AchievementsSectionProps {
  userAchievements: UserAchievement[];
}

export function AchievementsSection({ userAchievements }: AchievementsSectionProps) {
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
            key={ach.achievementId}
            className="dashboard__achievements-item achievement-card achievement-card--achieved"
          >
            <span className="achievement-card__icon">
              {ach.iconUrl || "🏆"}
            </span>
            <span className="achievement-card__name">
              {ach.title || ach.achievementId}
            </span>
            <span className="achievement-card__desc">{ach.description}</span>
            <span className="achievement-card__status">Получено!</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
