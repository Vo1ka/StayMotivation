import { IconCheck, IconTrophy, IconUserPlus, IconTarget } from "@tabler/icons-react";

import "./Feedcard.css"; // стили для карточки
import type { ActivityEvent } from "../../../../entities/feed/types";

interface FeedCardProps {
  event: ActivityEvent;
  userName: string; // передавай уже вычисленное имя (или event.user?.name, или свой)
}

const FeedCard: React.FC<FeedCardProps> = ({ event, userName }) => {
  let content: React.ReactNode;

  switch (event.type) {
    case "goal_completed":
      content = (
        <>
          <IconCheck size={20} color="#12ef93" style={{ verticalAlign: 'middle', marginRight: 5 }} />
          <span>
            <b>{userName}</b> завершил(а) цель <i>«{event.data?.goalTitle || event.data?.title || event.data?.id}»</i>
          </span>
        </>
      );
      break;
    case "achievement_unlocked":
      content = (
        <>
          <IconTrophy size={20} color="#fbd308" style={{ verticalAlign: 'middle', marginRight: 5 }} />
          <span>
            <b>{userName}</b> получил(а) достижение{" "}
            <span className="feed-card__achievement-icon" style={{ marginLeft: 2, marginRight: 2 }}>
              {event.data?.achievementIcon || "🏆"}
            </span>
            <i>{event.data?.achievementName || "достижение"}</i>
          </span>
        </>
      );
      break;
    case "friend_added":
      content = (
        <>
          <IconUserPlus size={20} color="#2d7af0" style={{ verticalAlign: 'middle', marginRight: 5 }} />
          <span>
            <b>{userName}</b> добавил(а) друга
          </span>
        </>
      );
      break;
    case "progress_added":
      content = (
        <>
          <IconTarget size={20} color="#12ef93" style={{ verticalAlign: 'middle', marginRight: 5 }} />
          <span>
            <b>{userName}</b> добавил(а) прогресс: 
            <span style={{ color: "#12ef93", fontWeight: 700 }}>
              +{event.data?.value} {event.data?.unit}
            </span>
            {event.data?.goalTitle && <> в <i>«{event.data.goalTitle}»</i></>}
          </span>
        </>
      );
      break;
    default:
      content = (
        <span>
          <b>{userName}</b> выполнил(а) действие
        </span>
      );
  }

  return (
    <div className={`feed-card feed-card--${event.type}`}>
      {event.user?.avatarUrl && (
        <img
          className="feed-card__avatar"
          src={event.user.avatarUrl}
          alt={userName}
        />
      )}
      <div className="feed-card__content">{content}</div>
      <span className="feed-card__date">
        {new Date(event.createdAt).toLocaleString()}
      </span>
    </div>
  );
};

export default FeedCard;
