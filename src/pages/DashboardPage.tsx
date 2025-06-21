import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../features/auth/model/authSlice';
import type { RootState } from '../app/store';
import './dashboard.css'
import useGoals from '../features/goals/hooks/useGoals';
import GoalsSection from '../features/goals/UI/GoalsSection';
import { AchievementsSection } from '../features/achievements/UI/AchievementSection';
import { checkAchievements } from '../features/achievements/checkAchievements';
import { useState, useEffect } from 'react';
import type { AchievementDef, UserAchievement } from '../entities/achievements/types';
import { FeedSection } from '../features/feed/UI/FeedSection';
import { FriendsSection } from '../features/friends/UI/FriendSection';
import { SpheresSection } from '../features/spheres/UI/SpheresSection';
import type { Sphere } from '../entities/spheres/types';
import { AchievementsModal } from '../features/achievements/UI/AchievementModal';


export default function DashboardPage() {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const goals = useGoals();
  const [newAchievementsQueue, setNewAchievementsQueue] = useState<AchievementDef[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([]);
  const [activeSphere, setActiveSphere] = useState<Sphere | null>(null);
  useEffect(() => {
   // ... Goals обновились
   const alreadyGotIds = userAchievements.map(a => a.achievementId);
   const newUserAchievements = checkAchievements(goals, alreadyGotIds);
   const newIds = newUserAchievements
      .filter(ua => !userAchievements.some(prev => prev.achievementId === ua.achievementId));
   if (newIds.length)
      setUserAchievements(newUserAchievements);
  }, [goals]);
  useEffect(() => {
    // (если ты ведёшь localStorage или бек — вместо [] подставишь ids уже полученных ачивок)
    const newAchievements = checkAchievements(goals, []); // предположим, что с бекенда их пока нет, все считаем на лету
    setUserAchievements(newAchievements);
  }, [goals]);
  function handleNewAchievement(achievement: AchievementDef) {
    setNewAchievementsQueue(q => [...q, achievement]);
  }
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
       <GoalsSection activeSphere={activeSphere}/>
        <AchievementsModal achievement={newAchievementsQueue[0] || null} onClose={() => handleNewAchievement}/>
       <AchievementsSection userAchievements={userAchievements} />
       <FeedSection />
       <FriendsSection />

       
      </main>
    </div>


  )
}
