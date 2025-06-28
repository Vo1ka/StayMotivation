import dayjs from "dayjs";
import type { ActivityEvent } from "../../../entities/feed/types";
import { useGetFeedQuery } from "../feedApi";

const MAX_FEED_EVENTS = 5;

export function FeedSection() {
  const { data: feed = [], isLoading, error } = useGetFeedQuery();

  if (isLoading) {
    return <div className="feed-loading">Загрузка ленты активности...</div>;
  }

  if (error) {
    return (
      <div className="feed-error">
        {"status" in error ? `Ошибка: ${error.status}` : "Ошибка загрузки ленты"}
      </div>
    );
  }

  if (feed.length === 0) {
    return <div className="feed-empty">Лента активности пока пуста</div>;
  }

  const recentFeed = feed.slice(0, MAX_FEED_EVENTS);

  return (
    <section className="dashboard__section dashboard__feed">
      <h2 className="dashboard__section-title">Недавняя активность</h2>
      <ul className="dashboard__feed-list">
        {recentFeed.map((event: ActivityEvent) => (
          <li key={event.id} className={`dashboard__feed-item feed-card feed-card--${event.type}`}>
            {event.user?.avatarUrl && (
              <img
                className="feed-card__avatar"
                src={event.user.avatarUrl}
                alt={event.user?.name || `User #${event.userId}`}
              />
            )}
            <div className="feed-card__content">{renderFeedEvent(event)}</div>
            <span className="feed-card__date">
              {dayjs(event.createdAt).format("DD.MM.YY HH:mm")}
            </span>
          </li>
        ))}
      </ul>

    </section>
  );
}

function renderFeedEvent(event: ActivityEvent) {
  const userName = event.user?.name || `Пользователь #${event.userId}`;
  switch (event.type) {
    case "goal_completed":
      return (
        <span>
          <b>{userName}</b> завершил(а) цель <i>«{event.data?.goalTitle || event.data?.title || event.data?.id}»</i>
        </span>
      );
    case "achievement_unlocked":
      return (
        <span>
          <b>{userName}</b> получил(а) достижение{" "}
          <span className="feed-card__achievement-icon">{event.data?.achievementIcon || "🏆"}</span>
          <i>{event.data?.achievementName || "достижение"}</i>
        </span>
      );
    case "friend_added":
      return (
        <span>
          <b>{userName}</b> добавил(а) друга
        </span>
      );
    case "progress_added":
      return (
        <span>
          <b>{userName}</b> добавил(а) прогресс: +{event.data?.value} {event.data?.unit}
        </span>
      );
    default:
      return (
        <span>
          <b>{userName}</b> выполнил(а) действие
        </span>
      );
  }
}


