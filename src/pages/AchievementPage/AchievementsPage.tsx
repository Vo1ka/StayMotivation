import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import type { AchievementDef, UserAchievement } from "../../entities/achievements/types";

export default function AchievementsPage() {
  const token = useSelector((state: RootState) => state.auth.accessToken);

  const [allAchievements, setAllAchievements] = useState<AchievementDef[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAchievements() {
      if (!token) {
        setError("Для просмотра достижений необходим вход");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError(null);

        const [allResponse, userResponse] = await Promise.all([
          fetch("http://localhost:3000/achievements/all", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("http://localhost:3000/achievements", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (!allResponse.ok) throw new Error("Ошибка загрузки каталога достижений");
        if (!userResponse.ok) throw new Error("Ошибка загрузки пользовательских достижений");

        const allData: AchievementDef[] = await allResponse.json();
        const userData: UserAchievement[] = await userResponse.json();

        setAllAchievements(allData);
        setUserAchievements(userData);
      } catch (err: any) {
        setError(err.message || "Ошибка загрузки достижений");
        setAllAchievements([]);
        setUserAchievements([]);
      } finally {
        setLoading(false);
      }
    }

    fetchAchievements();
  }, [token]);

  if (loading) return <div className="achievements__loading">Загрузка достижений...</div>;
  if (error) return <div className="achievements__error">Ошибка: {error}</div>;

  return (
    <section className="dashboard__section dashboard__achievements">
      <h2 className="dashboard__section-title">Достижения</h2>
      <ul className="dashboard__achievements-list">
        {allAchievements.map((ach) => {
          const isReceived = userAchievements.some((ua) => ua.achievementId === ach.id);
          return (
            <li
              key={ach.id}
              className={`dashboard__achievements-item achievement-card${
                isReceived ? " achievement-card--achieved" : " achievement-card--locked"
              }`}
            >
              <span className="achievement-card__icon">{isReceived ? ach.iconUrl : "🔒"}</span>
              <span className="achievement-card__name">{ach.title}</span>
              <span className="achievement-card__desc">{ach.description}</span>
              {isReceived ? (
                <span className="achievement-card__status">Получено!</span>
              ) : (
                <span className="achievement-card__locked">Недоступно</span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
