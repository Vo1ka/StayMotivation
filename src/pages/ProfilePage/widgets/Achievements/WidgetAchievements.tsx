import React from 'react';
import './../widget.css'
interface WidgetBaseProps<T = any> {
  data: T[];
  openSettings: (widgetKey: string) => void;
}
import { motion, AnimatePresence } from "framer-motion";
import { IconTrophy } from "@tabler/icons-react";
import { getFullUrl } from '../../../../shared/utils/getFullUrl';

const WidgetAchievements = ({ data, openSettings }:WidgetBaseProps) => (
  <motion.div
    className="widget widget-achievements"
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 16 }}
    layout
  >
    <header className="widget-header">
      <h3>Достижения</h3>
      <button className="widget-header__settings" onClick={() => openSettings("achievements")}>⚙️</button>
    </header>
    <div className="widget-content">
      <AnimatePresence>
        {data?.length ? (
          <ul className="widget-achievements__list">
            {data.map(ach => (
              <motion.li
                key={ach.id}
                className="achievement-card-widget"
                initial={{ opacity: 0, x: 25 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -25 }}
                layout
              >
                <span className="achievement-card-widget__icon">
                  {ach.achievement.iconUrl
                    ? <img src={getFullUrl(ach.achievement.iconUrl)} alt="" width={34} height={34} />
                    : <IconTrophy size={28} />
                  }
                </span>
                <span>
                  <b>{ach.achievement.title}</b>
                  <div className="achievement-card-widget__desc">{ach.achievement.description}</div>
                </span>
              </motion.li>
            ))}
          </ul>
        ) : (
          <p>Нет достижений</p>
        )}
      </AnimatePresence>
    </div>
  </motion.div>
);

export default WidgetAchievements;

