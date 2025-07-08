import { motion } from "framer-motion";
import { IconTrophy } from "@tabler/icons-react";
import './achievementCard.css';
import { getFullUrl } from "../../../../shared/utils/getFullUrl";

interface AchievementCardProps {
  iconUrl?: string | null;
  title: string;
  description?: string;
  date?: string;
  status?: string;
  isNew?: boolean;
}

export const AchievementCard: React.FC<AchievementCardProps> = ({
  iconUrl,
  title,
  description,
  date,
  status,
  isNew
}) => (
  <motion.div
    className={`achievement-card-widget${isNew ? " achievement-card-widget--new" : ""}`}
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 10 }}
    layout
  >
    <span className="achievement-card__icon" aria-hidden="true" style={{ fontSize: 32 }}>
      {iconUrl ? (
        <img src={getFullUrl(iconUrl)} alt="" width={34} height={34} style={{ borderRadius: 7, background: "#242c2b" }} />
      ) : (
        <IconTrophy size={36} stroke={1.8} />
      )}
    </span>
    <span className="achievement-card__name">
      <b>{title}</b>
      {description && <div className="achievement-card__desc">{description}</div>}
      {date && <div className="achievement-card__date">{date}</div>}
      {status && <div className="achievement-card__status">{status}</div>}
    </span>
  </motion.div>
);
