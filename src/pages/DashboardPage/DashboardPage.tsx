import './dashboard.css';
import GoalsSection from '../../features/goals/UI/GoalsSection';
import { AchievementsSection } from '../../features/achievements/UI/AchievementSection/AchievementSection';
import { useState, useEffect } from 'react';
import type { UserAchievement } from '../../entities/achievements/types';
import { FeedSection } from '../../features/feed/UI/FeedSection';
import { FriendsSection } from '../../features/friends/UI/FriendSection/FriendSection';
import { SpheresSection } from '../../features/spheres/UI/SpheresSection';
import type { Sphere } from '../../entities/spheres/types';
import { AchievementsModal } from '../../features/achievements/UI/AchievementModal';
import { useGetUserAchievementsQuery } from '../../features/achievements/achievementApi';


export default function DashboardPage() {
  const { data: userAchievements = [] } = useGetUserAchievementsQuery();
  const [newAchievementsQueue, setNewAchievementsQueue] = useState<UserAchievement[]>([]);
  const [activeSphere, setActiveSphere] = useState<Sphere | null>(null);
  // Управление очередью для модалки (например, show popup при добавлении новой ачивки)
  const handleCloseAchievement = () => {
    setNewAchievementsQueue(q => q.slice(1));
  };
  // Пример как ты можешь обновлять очередь новых достижений при изменении userAchievements
  useEffect(() => {
    if (userAchievements.length === 0) return;
    // Можно добавить логику «сравнить с предыдущим состоянием» и пушить в очередь модалки новые ачивки
    // Например, здесь просто добавляем первую из очереди, если модалка закрыта, реализация зависит от UX
  }, [userAchievements]);

  return (
    <div className="dashboard dark">
      <main className="dashboard__main">
        <SpheresSection activeSphere={activeSphere} onSetSphere={setActiveSphere} />
        <GoalsSection activeSphere={activeSphere} />
        <AchievementsModal achievement={newAchievementsQueue[0] ?? null} onClose={handleCloseAchievement} />
        <AchievementsSection />
        <FeedSection />
        <FriendsSection />
      </main>
    </div>
  );
}
