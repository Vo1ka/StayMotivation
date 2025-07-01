import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import "../widget.css";
import { IconUserCircle } from "@tabler/icons-react";
import { ActivityCardWidget } from "./ActivityCardFeed";

interface WidgetBaseProps<T = any> {
  data: T[];
  openSettings: (widgetKey: string) => void;
}

const WidgetActivityFeed: React.FC<WidgetBaseProps> = ({ data, openSettings }) => (
  <motion.div
    className="widget widget-activity"
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 16 }}
    layout
  >
    <header className="widget-header">
      <h3>Активность</h3>
      <button className="widget-header__settings" onClick={() => openSettings("activity")}>⚙️</button>
    </header>
    <div className="widget-content">
      <AnimatePresence>
        {data?.length ? (
          <ul className="widget-activity__list">
            <AnimatePresence>
              {data.map(event => (
                <ActivityCardWidget
                  key={event.id}
                  event={event}
                  userName={event.user?.name || `Пользователь #${event.userId}`}
                />
              ))}
            </AnimatePresence>

          </ul>
        ) : (
          <p>Нет активности</p>
        )}
      </AnimatePresence>
    </div>
  </motion.div>
);

export default WidgetActivityFeed;
