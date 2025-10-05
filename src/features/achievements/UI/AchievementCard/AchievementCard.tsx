import { motion } from "framer-motion";
import { IconTrophy, IconSparkles } from "@tabler/icons-react";
import { getFullUrl } from "../../../../shared/utils/getFullUrl";
import './achievementCard.css';

interface AchievementCardProps {
  iconUrl?: string | null;
  title: string;
  description?: string;
  date?: string;
  status?: 'locked' | 'unlocked' | 'new';
  isNew?: boolean;
  progress?: number; // 0-100 для прогресса до разблокировки
  requirement?: string; // "Создай 5 целей"
  onClick?: () => void;
}

export const AchievementCard: React.FC<AchievementCardProps> = ({
  iconUrl,
  title,
  description,
  date,
  status = 'unlocked',
  isNew = false,
  progress,
  requirement,
  onClick
}) => {
  const isLocked = status === 'locked';
  const showProgress = isLocked && progress !== undefined;

  return (
    <motion.div
      className={`achievement-card ${isNew ? 'achievement-card--new' : ''} ${isLocked ? 'achievement-card--locked' : ''}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      layout
    >
      {/* New badge */}
      {isNew && (
        <motion.div
          className="achievement-card__badge"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
        >
          <IconSparkles size={14} stroke={2.5} />
          <span>Новое</span>
        </motion.div>
      )}

      {/* Icon */}
      <div className={`achievement-card__icon-wrapper ${isLocked ? 'achievement-card__icon-wrapper--locked' : ''}`}>
        {iconUrl ? (
          <img 
            src={getFullUrl(iconUrl)} 
            alt={title}
            className="achievement-card__icon-img"
          />
        ) : (
          <IconTrophy 
            size={36} 
            stroke={1.8} 
            className="achievement-card__icon-svg"
          />
        )}
        
        {/* Lock overlay */}
        {isLocked && (
          <div className="achievement-card__lock-overlay">
            🔒
          </div>
        )}
      </div>

      {/* Content */}
      <div className="achievement-card__content">
        <h3 className="achievement-card__title">{title}</h3>
        
        {description && (
          <p className="achievement-card__description">{description}</p>
        )}

        {requirement && isLocked && (
          <p className="achievement-card__requirement">{requirement}</p>
        )}

        {/* Progress bar for locked achievements */}
        {showProgress && (
          <div className="achievement-card__progress">
            <div className="achievement-card__progress-bar">
              <motion.div
                className="achievement-card__progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
            <span className="achievement-card__progress-text">{progress}%</span>
          </div>
        )}

        {/* Date */}
        {date && !isLocked && (
          <div className="achievement-card__date">
            🎉 {date}
          </div>
        )}
      </div>
    </motion.div>
  );
};
