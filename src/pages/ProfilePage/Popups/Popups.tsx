import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Popups = ({ active, close }) => {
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
            {/* Рендерите содержимое нужного попапа в зависимости от `active` */}
            {/* Например, форма редактирования, подтверждение и т.п. */}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Popups;
