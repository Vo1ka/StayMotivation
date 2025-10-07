import './dashboard.css';
import { useState } from 'react';
import { WelcomeBanner } from '../../widgets/WelcomeBanner/WelcomeBanner';
import { BalanceWidget } from '../../widgets/BalanceWidget/BalanceWidget';
import { ActivityCalendar } from '../../widgets/ActivityCalendar/ActivityCalendar';
import { Sidebar } from '../../widgets/Sidebar/Sidebar';
import GoalsSection from '../../features/goals/UI/GoalsSection';
import type { Sphere } from '../../entities/spheres/types';
import { AchievementsSection } from '../../features/achievements/UI/AchievementSection/AchievementSection';
import { AIInsightsHero } from '../../widgets/AIAssistant/AIInsightsHero';

export default function DashboardPage() {
  const [activeSphere, setActiveSphere] = useState<Sphere | null>(null);

  return (
    <div className="dashboard dark">
    <main className="dashboard__main">
      {/* Sidebar */}
      <aside className="dashboard__sidebar">
        <Sidebar activeSphere={activeSphere} onSetSphere={setActiveSphere} />
      </aside>

      {/* Content */}
      <div className="dashboard__content">
        {/* Welcome Banner */}
        <section className="dashboard__welcome">
          <WelcomeBanner />
          <AIInsightsHero />
        </section>

        {/* Analytics Grid */}
        <div className="dashboard__analytics">
          {/* Balance */}
          <section className="dashboard__block dashboard__balance">
            <h3 className="dashboard__block-title">📊 Баланс сфер</h3>
            <BalanceWidget />
          </section>

          {/* Calendar */}
          <section className="dashboard__block dashboard__calendar">
            <h3 className="dashboard__block-title">📅 Активность</h3>
            <ActivityCalendar />
          </section>

          {/* Achievement Mini */}
          <section className="dashboard__block dashboard__achievement-mini">
            <AchievementsSection />
          </section>
        </div>

        {/* Goals */}
        <section className="dashboard__goals">
          <GoalsSection activeSphere={activeSphere} />
        </section>
      </div>
    </main>
  </div>

  );
}
