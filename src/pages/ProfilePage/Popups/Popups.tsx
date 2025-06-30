import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PopupsProps {
  active: string | null; // или enum типа "settings" | "delete" | ...
  close: () => void;
}

const Popups = ({ active, close }:PopupsProps) => {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="popup-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            className="popup-content"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={e => e.stopPropagation()}
          >
            {active === "settings" && (
              <div>
                <h3>Настройки профиля</h3>
                {/* ...твоя форма */}
              </div>
            )}
            {active === "delete" && (
              <div>
                <h3>Удалить?</h3>
                <button onClick={()=>console.log('')}>Да</button>
                <button onClick={close}>Нет</button>
              </div>
            )}
            {/* Добавляй другие кейсы по мере необходимости */}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Popups;
