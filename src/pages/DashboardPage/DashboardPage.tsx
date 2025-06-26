import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../features/auth/model/authSlice';
import type { RootState } from '../../app/store';
import './dashboard.css';
import useGoals from '../../features/goals/hooks/useGoals';
import GoalsSection from '../../features/goals/UI/GoalsSection';
import { AchievementsSection } from '../../features/achievements/UI/AchievementSection';
import { useState, useEffect } from 'react';
import type { UserAchievement } from '../../entities/achievements/types';
import { FeedSection } from '../../features/feed/UI/FeedSection';
import { FriendsSection } from '../../features/friends/UI/FriendSection';
import { SpheresSection } from '../../features/spheres/UI/SpheresSection';
import type { Sphere } from '../../entities/spheres/types';
import { AchievementsModal } from '../../features/achievements/UI/AchievementModal';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const token = useSelector((state: RootState) => state.auth.accessToken);

  const goals = useGoals();

  const [newAchievementsQueue, setNewAchievementsQueue] = useState<UserAchievement[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([]);
  const [activeSphere, setActiveSphere] = useState<Sphere | null>(null);

  // Запрос списка ачивок пользователя с бэка
  useEffect(() => {
    async function fetchUserAchievements() {
      if (!token) {
        setUserAchievements([]);
        return;
      }
      try {
        const res = await fetch('http://localhost:3000/achievements', {
          headers: {
            Authorization: `Bearer ${token}`,
          }
        });
        if (!res.ok) throw new Error('Ошибка загрузки достижений');
        const data: UserAchievement[] = await res.json();
        setUserAchievements(data);
      } catch (error) {
        setUserAchievements([]);
        // Ошибка по желанию может отображаться или логгироваться
      }
    }
    fetchUserAchievements();
  }, [token, goals]); // можно убрать goals, если ачивки стабильны без постоянного обновления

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
    <div className="dashboard">
      <header className="dashboard__header">
        <div className="dashboard__user">
          <img className="dashboard__user-avatar" src={user?.avatarUrl} alt="avatar" />
          <span className="dashboard__user-name">Привет, {user?.name}!</span>
        </div>
        <button className="dashboard__logout" onClick={() => dispatch(logout())}>Выйти</button>
      </header>

      <main className="dashboard__main">
        <SpheresSection activeSphere={activeSphere} onSetSphere={setActiveSphere} />
        <GoalsSection activeSphere={activeSphere} />
        <AchievementsModal achievement={newAchievementsQueue[0] || null} onClose={handleCloseAchievement} />
        <AchievementsSection userAchievements={userAchievements} />
        <FeedSection />
        <FriendsSection />
      </main>
    </div>
  );
}
