import './dashboard.css';
import { useState, useEffect } from 'react';
import { events } from '../../app/eventBus';

// Компоненты
import GoalsSection from '../../features/goals/UI/GoalsSection';
import { AchievementsSection } from '../../features/achievements/UI/AchievementSection/AchievementSection';
import { SpheresSection } from '../../features/spheres/UI/SpheresSection';
import { AchievementsModal } from '../../features/achievements/UI/AchievementModal';
import { useGetUserAchievementsQuery } from '../../features/achievements/achievementApi';

// Новые компоненты (создадим дальше)
// import { WelcomeBanner } from '../../widgets/WelcomeBanner/WelcomeBanner';
// import { BalanceWidget } from '../../widgets/BalanceWidget/BalanceWidget';
// import { ActivityCalendar } from '../../widgets/ActivityCalendar/ActivityCalendar';
// import { RecommendationsPlaceholder } from '../../widgets/RecommendationsPlaceholder/RecommendationsPlaceholder';

// Типы
import type { UserAchievement } from '../../entities/achievements/types';
import type { Sphere } from '../../entities/spheres/types';
import { WelcomeBanner } from '../../widgets/WelcomeBanner/WelcomeBanner';
import { BalanceWidget } from '../../widgets/BalanceWidget/BalanceWidget';

export default function DashboardPage() {
  const { data: userAchievements = [] } = useGetUserAchievementsQuery();
  const [newAchievementsQueue, setNewAchievementsQueue] = useState<UserAchievement[]>([]);
  const [activeSphere, setActiveSphere] = useState<Sphere | null>(null);

  const handleCloseAchievement = () => {
    setNewAchievementsQueue(q => q.slice(1));
  };

  // Отправляем событие open_dashboard
  useEffect(() => {
    const sessionKey = 'dashboard_opened_session';
    if (!sessionStorage.getItem(sessionKey)) {
      events.track({ eventType: 'open_dashboard' });
      sessionStorage.setItem(sessionKey, 'true');
    }
  }, []);

  return (
    <div className="dashboard dark">
      <main className="dashboard__main">
        {/* Приветствие */}
        <section className="dashboard__block dashboard__welcome">
          <WelcomeBanner />
        </section>

        {/* Баланс сфер */}
        <section className="dashboard__block dashboard__balance">
          <h3 className="dashboard__block-title">📊 Баланс сфер</h3>
          <BalanceWidget />
        </section>

        {/* Календарь активности */}
        <section className="dashboard__block dashboard__calendar">
          <h3 className="dashboard__block-title">📅 Активность</h3>
          {/* <ActivityCalendar /> */}
        </section>

        {/* Сферы */}
        <section className="dashboard__block dashboard__spheres">
          <h3 className="dashboard__block-title">🎯 Сферы</h3>
          <SpheresSection activeSphere={activeSphere} onSetSphere={setActiveSphere} />
        </section>

        {/* Цели */}
        <section className="dashboard__block dashboard__goals">
          <h3 className="dashboard__block-title">Мои цели</h3>
          <GoalsSection activeSphere={activeSphere} />
        </section>

        {/* Достижения */}
        <section className="dashboard__block dashboard__achievements">
          <h3 className="dashboard__block-title">🏆 Достижения</h3>
          <AchievementsSection />
        </section>

        {/* Рекомендации (заглушка) */}
        <section className="dashboard__block dashboard__recommendations">
          <h3 className="dashboard__block-title">💡 Рекомендации</h3>
          {/* <RecommendationsPlaceholder /> */}
        </section>

        {/* Модалка достижений */}
        <AchievementsModal 
          achievement={newAchievementsQueue[0] ?? null} 
          onClose={handleCloseAchievement} 
        />
      </main>
    </div>
  );
}
