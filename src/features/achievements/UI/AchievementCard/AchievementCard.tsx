import { motion } from "framer-motion";
import { IconTrophy } from "@tabler/icons-react";
import './achievementCard.css'

interface AchievementCardProps {
  iconUrl?: string | null;
  title: string;
  description: string;
  date?: string;
  status?: string; // например: "Получено!", "В процессе"
  isNew?: boolean;
}

export function AchievementCard({ title }: AchievementCardProps) {
  return (
    <motion.div
      className="achievement-card"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      layout
      style={{
        background: "#232a2f",
        borderRadius: 16,
        boxShadow: "0 2px 12px #0005",
        padding: "18px 22px",
        display: "flex",
        alignItems: "center",
        gap: 16,
        color: "#fff",
      }}
    >
      <span className="achievement-card__icon" aria-hidden="true" style={{ fontSize: 32 }}>
        <IconTrophy size={36} stroke={1.8} />
      </span>
      <span className="achievement-card__name" style={{ fontWeight: 700, fontSize: 17 }}>
        {title}
      </span>
    </motion.div>
  );
}

