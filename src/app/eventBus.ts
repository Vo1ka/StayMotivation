/**
 * Event Bus — singleton для управления Event Tracker
 */

import { EventTracker, type EventPayload } from '../lib/eventTracker';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://trackerbackend-so26.onrender.com/api';

// Создаём singleton трекера
const eventTracker = new EventTracker({
  apiUrl: API_BASE_URL,
  getToken: () => localStorage.getItem('motivate_jwt'),
  batchSize: 10,
  batchInterval: 5000, // 5 секунд
  maxRetries: 3,
  enabled: true,
  offlinePersist: true,
});

// Экспортируем объект с методами
export const events = {
  /**
   * Трекинг события
   */
  track: (event: EventPayload) => {
    eventTracker.track(event);
  },

  /**
   * Отправить все события немедленно
   */
  flush: () => {
    eventTracker.flush();
  },

  /**
   * Включить/выключить трекинг
   */
  setEnabled: (enabled: boolean) => {
    eventTracker.setEnabled(enabled);
  },

  /**
   * Очистить очередь
   */
  clear: () => {
    eventTracker.clear();
  },
};

// Для дебага в консоли
if (typeof window !== 'undefined') {
  (window as any).events = events;
}
