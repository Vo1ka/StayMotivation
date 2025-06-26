import dayjs from 'dayjs';
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../app/store';

export interface ActivityEvent {
  id: string;
  type: string; // goal_completed, achievement, friend_added, progress_added и т.д.
  user: {
    id: string;
    name: string;
    avatarUrl?: string;
  };
  date: string;
  details: Record<string, any>;
}

export function FeedSection() {
  const [feed, setFeed] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const token = useSelector((state: RootState) => state.auth.accessToken);

  useEffect(() => {
    if (!token) {
      setFeed([]);
      setLoading(false);
      setError('Необходима авторизация');
      return;
    }

    async function fetchFeed() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch('http://localhost:3000/feed', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Ошибка загрузки ленты');
        }

        const data: ActivityEvent[] = await response.json();
        setFeed(data);
      } catch (err: any) {
        setError(err.message || 'Ошибка загрузки ленты активности');
        setFeed([]);
      } finally {
        setLoading(false);
      }
    }

    fetchFeed();
  }, [token]);

  if (loading) {
    return <div className="feed-loading">Загрузка ленты активности...</div>;
  }

  if (error) {
    return <div className="feed-error">{error}</div>;
  }

  if (feed.length === 0) {
    return <div className="feed-empty">Лента активности пока пуста</div>;
  }

  return (
    <section className="dashboard__section dashboard__feed">
      <h2 className="dashboard__section-title">Лента активности</h2>
      <ul className="dashboard__feed-list">
        {feed.map((event) => (
          <li
            key={event.id}
            className={`dashboard__feed-item feed-card feed-card--${event.type}`}
          >
            {event.user?.avatarUrl && (
              <img
                className="feed-card__avatar"
                src={event.user.avatarUrl}
                alt={event.user.name || "User avatar"}
              />
            )}
            <div className="feed-card__content">
              {event.type === 'goal_completed' && (
                <span>
                  <b>{event.user.name}</b> завершил(а) цель&nbsp;
                  <i>«{event.details.goalTitle}»</i>
                </span>
              )}
              {event.type === 'achievement' && (
                <span>
                  <b>{event.user.name}</b> получил(а) достижение&nbsp;
                  <span className="feed-card__achievement-icon">
                    {event.details.achievementIcon}
                  </span>
                  <i>{event.details.achievementName}</i>
                </span>
              )}
              {/* Добавляй сюда остальные типы событий */}
              {event.type === 'friend_added' && (
                <span>
                  <b>{event.user.name}</b> добавил(а) друга
                </span>
              )}
              {event.type === 'progress_added' && (
                <span>
                  <b>{event.user.name}</b> добавил(а) прогресс: +{event.details.value}{' '}
                  {event.details.unit}
                </span>
              )}
            </div>
            <span className="feed-card__date">
              {dayjs(event.date).format('DD.MM.YY HH:mm')}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
