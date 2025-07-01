import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import "../widget.css";
import { IconTarget } from "@tabler/icons-react";

interface WidgetBaseProps<T = any> {
  data: T[];
  openSettings: (widgetKey: string) => void;
}

const WidgetGoals: React.FC<WidgetBaseProps> = ({ data, openSettings }) => (
  <motion.div
    className="widget widget-goals"
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 16 }}
    layout
  >
    <header className="widget-header">
      <h3>Цели</h3>
      <button className="widget-header__settings" onClick={() => openSettings("goals")}>⚙️</button>
    </header>
    <div className="widget-content">
      <AnimatePresence>
        {data?.length ? (
          <ul className="widget-goals__list">
            {data.map(goal => (
              <motion.li
                key={goal.id}
                className="goal-card-widget"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                layout
              >
                <span className="goal-card-widget__icon">
                  <IconTarget size={22} />
                </span>
                <span><b>{goal.title}</b></span>
              </motion.li>
            ))}
          </ul>
        ) : (
          <p>Нет целей</p>
        )}
      </AnimatePresence>
    </div>
  </motion.div>
);

export default WidgetGoals;
