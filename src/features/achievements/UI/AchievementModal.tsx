import { useEffect } from "react";
import Confetti from "react-confetti"; // npm install react-confetti
import './AchievementModal.css'
import type { AchievementDef } from "../../../entities/achievements/types";


interface AchievementsModalProps {
  achievement: AchievementDef | null;
  onClose: () => void;
  autoCloseMs?: number;
}

export function AchievementsModal({ achievement, onClose, autoCloseMs = 3000 }: AchievementsModalProps) {
  useEffect(() => {
    if (!achievement) return;
    const timeout = setTimeout(onClose, autoCloseMs);
    return () => clearTimeout(timeout);
  }, [achievement, onClose, autoCloseMs]);

  if (!achievement) return null;

  return (
    <div className="achievements-modal-overlay">
      <div className="achievements-modal">
        <Confetti numberOfPieces={160} recycle={false} />
        <div className="achievements-modal__icon" style={{ fontSize: 48 }}>{achievement.iconUrl}</div>
        <div className="achievements-modal__title">Достижение!</div>
        <div className="achievements-modal__name">{achievement.title}</div>
        <div className="achievements-modal__desc">{achievement.description}</div>
        <button className="achievements-modal__close-btn" onClick={onClose}>
          Ура!
        </button>
      </div>
    </div>
  );
}
