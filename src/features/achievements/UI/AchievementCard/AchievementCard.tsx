// features/achievements/UI/AchievementCard/AchievementCard.tsx

import { motion } from "framer-motion";
import { IconTrophy, IconSparkles, IconLock } from "@tabler/icons-react";
import './achievementCard.css';
import { getFullUrl } from "../../../../shared/utils/getFullUrl";

interface AchievementCardProps {
  iconUrl?: string | null;
  title: string;
  description?: string;
  date?: string;
  status?: 'locked' | 'unlocked' | 'new';
  isNew?: boolean;
  progress?: number;
  requirement?: string;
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
  const isNewAchievement = status === 'new' || isNew;

  // ✅ Проверяем тип иконки
  const isPngIcon = iconUrl?.startsWith('/uploads/') || iconUrl?.startsWith('http');

  return (
    <motion.div
      className={`achievement-card ${isNewAchievement ? 'achievement-card--new' : ''} ${isLocked ? 'achievement-card--locked' : ''}`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={!isLocked ? { y: -4 } : { y: -2 }}
      transition={{ duration: 0.3, type: "spring", stiffness: 300 }}
      onClick={onClick}
      layout
    >
      {/* New badge */}
      {isNewAchievement && !isLocked && (
        <motion.div
          className="achievement-card__badge"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        >
          <IconSparkles size={14} stroke={2.5} />
          <span>Новое</span>
        </motion.div>
      )}

      {/* Icon */}
      <div className={`achievement-card__icon-wrapper ${isLocked ? 'achievement-card__icon-wrapper--locked' : ''}`}>
        <div className="achievement-card__icon-container">
          {isPngIcon && iconUrl ? (
            // ✅ PNG файл — используем <img>
            <img
              src={getFullUrl(iconUrl)}
              alt={title}
              className="achievement-card__icon-img"
            />
          ) : iconUrl ? (
            // ✅ Эмодзи — используем <span>
            <span className="achievement-card__icon-emoji" role="img" aria-label={title}>
              {iconUrl}
            </span>
          ) : (
            // ✅ Fallback — иконка трофея
            <IconTrophy 
              size={48} 
              stroke={1.8} 
              className="achievement-card__icon-svg"
            />
          )}
        </div>
        
        {/* Lock overlay */}
        {isLocked && (
          <motion.div
            className="achievement-card__lock-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <IconLock size={24} stroke={2.5} />
          </motion.div>
        )}
      </div>

      {/* Content */}
      <div className="achievement-card__content">
        <h3 className="achievement-card__title">{title}</h3>
        
        {description && (
          <p className="achievement-card__description">{description}</p>
        )}

        {requirement && isLocked && (
          <p className="achievement-card__requirement">
            <span className="achievement-card__requirement-icon">🎯</span>
            {requirement}
          </p>
        )}

        {/* Progress bar for locked achievements */}
        {showProgress && (
          <div className="achievement-card__progress">
            <div className="achievement-card__progress-bar">
              <motion.div
                className="achievement-card__progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
              />
            </div>
            <span className="achievement-card__progress-text">{progress}%</span>
          </div>
        )}

        {/* Date */}
        {date && !isLocked && (
          <motion.div
            className="achievement-card__date"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <span className="achievement-card__date-icon">🎉</span>
            {date}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};
