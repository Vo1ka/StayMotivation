import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Confetti from "react-confetti";
import './AchievementModal.css';
import type { AchievementDef } from "../../../entities/achievements/types";

interface AchievementsModalProps {
  achievement: AchievementDef | null;
  onClose: () => void;
  autoCloseMs?: number;
}

export function AchievementsModal({
  achievement,
  onClose,
  autoCloseMs = 3000
}: AchievementsModalProps) {
  useEffect(() => {
    if (!achievement) return;
    const timeout = setTimeout(onClose, autoCloseMs);
    return () => clearTimeout(timeout);
  }, [achievement, onClose, autoCloseMs]);

  if (!achievement) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="achievements-modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <Confetti
          numberOfPieces={200}
          recycle={false}
          gravity={0.3}
        />
        
        <motion.div
          className="achievements-modal"
          initial={{ scale: 0.8, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.8, y: 50 }}
          transition={{ type: "spring", damping: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="achievements-modal__icon">
            {achievement.iconUrl}
          </div>
          
          <div className="achievements-modal__title">
            Достижение разблокировано!
          </div>
          
          <div className="achievements-modal__name">
            {achievement.title}
          </div>
          
          <div className="achievements-modal__desc">
            {achievement.description}
          </div>
          
          <button
            className="achievements-modal__close-btn"
            onClick={onClose}
          >
            Ура! 🎉
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
