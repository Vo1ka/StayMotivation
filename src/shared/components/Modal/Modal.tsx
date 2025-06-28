import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import "./Modal.css";

interface ModalProps {
  open?: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  width?: number | string;
}

export function Modal({ open = true, onClose, children, title, width = 420 }: ModalProps) {
  // Закрытие по ESC
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // Портал на body для перекрытия всего UI
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal__backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="modal__content"
            style={{ width }}
            initial={{ scale: 0.96, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 30 }}
            transition={{ type: "spring", stiffness: 180, damping: 15 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={title || "Модальное окно"}
          >
            {title && <div className="modal__header"><h3>{title}</h3></div>}
            <div className="modal__body">{children}</div>
            <button className="modal__close-btn" onClick={onClose} aria-label="Закрыть окно">
              ×
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
