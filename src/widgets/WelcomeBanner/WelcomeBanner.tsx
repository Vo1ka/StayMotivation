import { useSelector } from 'react-redux';
import type { RootState } from '../../app/store';
import './WelcomeBanner.css';

export function WelcomeBanner() {
  const user = useSelector((state: RootState) => state.auth.user);
  
  // Приветствие в зависимости от времени суток
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 6) return 'Доброй ночи';
    if (hour < 12) return 'Доброе утро';
    if (hour < 18) return 'Добрый день';
    return 'Добрый вечер';
  };

  return (
    <div className="welcome-banner">
      <div className="welcome-banner__content">
        <h1 className="welcome-banner__title">
          {getGreeting()}, {user?.name || 'друг'}! 👋
        </h1>
        <p className="welcome-banner__subtitle">
          Ты на пути к своим целям. Продолжай в том же духе! 🚀
        </p>
      </div>
      <div className="welcome-banner__stats">
        <div className="welcome-banner__stat">
          <span className="welcome-banner__stat-value">🎯</span>
          <span className="welcome-banner__stat-label">Цели</span>
        </div>
        <div className="welcome-banner__stat">
          <span className="welcome-banner__stat-value">🔥</span>
          <span className="welcome-banner__stat-label">Streak</span>
        </div>
        <div className="welcome-banner__stat">
          <span className="welcome-banner__stat-value">📊</span>
          <span className="welcome-banner__stat-label">Баланс</span>
        </div>
      </div>
    </div>
  );
}
