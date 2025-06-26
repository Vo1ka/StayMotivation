import dayjs from "dayjs";
import type { ActivityEvent } from "../../../entities/feed/types";
import { useGetFeedQuery } from "../feedApi";

export function FeedSection() {
  const { data: feed = [], isLoading, error } = useGetFeedQuery();

  if (isLoading) {
    return <div className="feed-loading">Загрузка ленты активности...</div>;
  }

  if (error) {
    return <div className="feed-error">
      {"status" in error ? `Ошибка: ${error.status}` : "Ошибка загрузки ленты"}
    </div>;
  }

  if (feed.length === 0) {
    return <div className="feed-empty">Лента активности пока пуста</div>;
  }

  return (
    <section className="dashboard__section dashboard__feed">
      <h2 className="dashboard__section-title">Лента активности</h2>
      <ul className="dashboard__feed-list">
        {feed.map((event: ActivityEvent) => (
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
              {event.type === "goal_completed" && (
                <span>
                  <b>{event.user.name}</b> завершил(а) цель&nbsp;
                  <i>«{event.details.goalTitle}»</i>
                </span>
              )}
              {event.type === "achievement" && (
                <span>
                  <b>{event.user.name}</b> получил(а) достижение&nbsp;
                  <span className="feed-card__achievement-icon">
                    {event.details.achievementIcon}
                  </span>
                  <i>{event.details.achievementName}</i>
                </span>
              )}
              {event.type === "friend_added" && (
                <span>
                  <b>{event.user.name}</b> добавил(а) друга
                </span>
              )}
              {event.type === "progress_added" && (
                <span>
                  <b>{event.user.name}</b> добавил(а) прогресс: +{event.details.value}{" "}
                  {event.details.unit}
                </span>
              )}
              {/* Добавь сюда любые другие события */}
            </div>
            <span className="feed-card__date">
              {dayjs(event.createdAt).format("DD.MM.YY HH:mm")}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
