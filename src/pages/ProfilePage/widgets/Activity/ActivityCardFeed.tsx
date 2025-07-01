import { motion } from "framer-motion";
import { IconUserCircle, IconCheck, IconTrophy, IconUserPlus, IconTarget } from "@tabler/icons-react";
import type { ActivityEvent } from "../../../../entities/feed/types";


interface ActivityCardWidgetProps {
  event: ActivityEvent;
  userName: string;
}

export const ActivityCardWidget: React.FC<ActivityCardWidgetProps> = ({ event, userName }) => {
  let content: React.ReactNode;

  switch (event.type) {
    case "goal_completed":
      content = (
        <>
          <IconCheck size={20} color="#12ef93" style={{ marginRight: 6 }} />
          <span>
            <b>{userName}</b> завершил(а) цель <i>«{event.data?.goalTitle || event.data?.title || event.data?.id}»</i>
          </span>
        </>
      );
      break;
    case "achievement_unlocked":
      content = (
        <>
          <IconTrophy size={20} color="#fbd308" style={{ marginRight: 6 }} />
          <span>
            <b>{userName}</b> получил(а) достижение{" "}
            <span className="feed-card__achievement-icon">{event.data?.achievementIcon || "🏆"}</span>
            <i>{event.data?.achievementName || "достижение"}</i>
          </span>
        </>
      );
      break;
    case "friend_added":
      content = (
        <>
          <IconUserPlus size={20} color="#2d7af0" style={{ marginRight: 6 }} />
          <span>
            <b>{userName}</b> добавил(а) друга
          </span>
        </>
      );
      break;
    case "progress_added":
      content = (
        <>
          <IconTarget size={20} color="#12ef93" style={{ marginRight: 6 }} />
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
        <>
          <IconUserCircle size={20} style={{ marginRight: 6 }} />
          <span>
            <b>{userName}</b> выполнил(а) действие
          </span>
        </>
      );
  }

  return (
    <motion.li
      className="activity-card-widget"
      initial={{ opacity: 0, x: 22 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -22 }}
      layout
    >
      <span className="activity-card-widget__icon">
        {event.user?.avatarUrl ? (
          <img
            src={event.user.avatarUrl}
            alt={userName}
            width={26}
            height={26}
            style={{ borderRadius: "50%", marginRight: 6, objectFit: "cover", background: "#232a2f" }}
          />
        ) : (
          <IconUserCircle size={24} />
        )}
      </span>
      <span style={{ flex: 1 }}>{content}</span>
      <span className="activity-card-widget__date">
        {event.createdAt ? new Date(event.createdAt).toLocaleDateString() : ""}
      </span>
    </motion.li>
  );
};
