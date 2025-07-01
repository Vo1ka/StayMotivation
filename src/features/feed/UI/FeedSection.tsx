import dayjs from "dayjs";
import type { ActivityEvent } from "../../../entities/feed/types";
import { useGetFeedQuery } from "../feedApi";
import FeedCard from "./FeedCard/FeedCard";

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
          <FeedCard
            key={event.id}
            event={event}
            userName={event.user?.name || `Пользователь #${event.userId}`}
          />
        ))}
      </ul>

    </section>
  );
}

