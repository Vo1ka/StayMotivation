// features/feed/components/FeedSection.tsx
import dayjs from 'dayjs';
import { MOCK_FEED } from '../mockFeed';

export function FeedSection() {
  // В будущем принесём из хука или бекенда/feed API
  const feed = MOCK_FEED;

  return (
    <section className="dashboard__section dashboard__feed">
      <h2 className="dashboard__section-title">Лента активности</h2>
      <ul className="dashboard__feed-list">
        {feed.map(event => (
          <li key={event.id} className={`dashboard__feed-item feed-card feed-card--${event.type}`}>
            <img className="feed-card__avatar" src={event.user.avatarUrl} alt={event.user.name} />
            <div className="feed-card__content">
              {/* UI‑фрагмент для каждого типа события */}
              {event.type === "goal_completed" && (
                <span>
                  <b>{event.user.name}</b> завершил(а) цель&nbsp;
                  <i>«{event.details.goalTitle}»</i>
                </span>
              )}
              {event.type === "achievement" && (
                <span>
                  <b>{event.user.name}</b> получил(а) достижение&nbsp;
                  <span className="feed-card__achievement-icon">{event.details.achievementIcon}</span>
                  <i>{event.details.achievementName}</i>
                </span>
              )}
              {/* Добавь блоки для других типов: 'friend_added', 'progress_added' ... */}
            </div>
            <span className="feed-card__date">{dayjs(event.date).format('DD.MM.YY HH:mm')}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
