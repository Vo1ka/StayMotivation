import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './popup.css'
import ProfileSettingsPanel from '../ProfileSettingsPanel/ProfileSettingsPanel';
import type { PrivacyType, User } from '../../../entities/user/types';
import type { ProfileFormData } from '../ProfilePage';


interface PopupsProps {
  active: string | null; // или enum типа "settings" | "delete" | ...
  user: User;
  onSave: (data: ProfileFormData) => void | Promise<void>;
  close: () => void;
}

const Popups = ({ active, close, user, onSave }:PopupsProps) => {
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
            {active === "settings" && user && (
              
               
                <ProfileSettingsPanel
                  user={user}
                  close={close}
                  onSave={onSave}
                />
              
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
